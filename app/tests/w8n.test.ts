import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  isPrivateOrReservedIp,
  isSafeUrlSyntax,
  buildContentDisposition,
  sanitizeFilename,
  randomId,
  randomCode,
} from '../server/utils/http.js';
import {
  buildCspHeader,
  buildPermissionsPolicy,
} from '../server/middleware/security.js';
import { validateEnv } from '../server/config/env.js';
import { InMemoryStore } from '../server/store/memoryStore.js';
import { SqliteStore } from '../server/store/sqliteStore.js';
import { FilesystemBlobStore } from '../server/store/blobStore.js';
import { EphemeralHmacRateLimiter } from '../server/middleware/rateLimit.js';
import { hasZeroKnowledgeViolation } from '../server/routes/ghost-note.js';
import {
  generateAesGcmKey,
  encryptTextAesGcm,
  decryptTextAesGcm,
  encryptBytesAesGcm,
  decryptBytesAesGcm,
  encryptWithPassphrase,
  decryptWithPassphrase,
  packCompressedEnvelope,
  unpackCompressedEnvelope,
  sha256Hex,
} from '../src/lib/crypto.js';

describe('w8n Phase 1, Phase 2 & Phase 3 Verification Suite', () => {
  test('1. Clean Baseline: zero Telegram bot tokens, zero Math.random(), deleted legacy files', () => {
    const tokenRegex = /[0-9]{8,10}:[A-Za-z0-9_-]{35}/;

    const deletedPaths = [
      'app/server/config/telegram.js',
      'app/server/core/tgBot.js',
      'app/server/core/tgIndex.js',
      'app/server/core/tgScrubber.js',
      'app/server/core/tgUpload.js',
      'app/server/utils/forensics.js',
      'app/components/ForensicTracker.tsx',
      'app/pages/Portfolio.tsx',
      'app/components/tools/SocialDownloader.tsx',
      'app/server/routes/portfolio.js',
      'app/server/routes/social.js',
      'app/server/routes/converter.js',
      'w8n.zip',
      'render.yaml',
    ];

    for (const rel of deletedPaths) {
      assert.equal(
        fs.existsSync(path.resolve(rel)),
        false,
        `${rel} must be deleted in Phase 1`
      );
    }

    const scanDir = (dir: string): void => {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          if (entry.name !== 'node_modules' && entry.name !== 'dist') {
            scanDir(fullPath);
          }
        } else if (/\.(js|ts|tsx|json|md|yml|yaml)$/.test(entry.name)) {
          const content = fs.readFileSync(fullPath, 'utf8');
          assert.equal(
            tokenRegex.test(content),
            false,
            `Hardcoded Telegram bot token pattern detected in ${fullPath}`
          );
          if (
            /\.(ts|tsx)$/.test(entry.name) &&
            !fullPath.endsWith('w8n.test.ts')
          ) {
            assert.equal(
              content.includes('Math.random('),
              false,
              `Insecure Math.random() detected in ${fullPath}`
            );
          }
        }
      }
    };

    scanDir(path.resolve('app'));
  });

  test('2. SSRF Guard blocks IPv4/IPv6 loopback, RFC1918, link-local, and cloud metadata IPs', () => {
    assert.equal(isPrivateOrReservedIp('127.0.0.1'), true);
    assert.equal(isPrivateOrReservedIp('10.0.0.42'), true);
    assert.equal(isPrivateOrReservedIp('172.16.0.1'), true);
    assert.equal(isPrivateOrReservedIp('172.31.255.255'), true);
    assert.equal(isPrivateOrReservedIp('192.168.1.100'), true);
    assert.equal(isPrivateOrReservedIp('169.254.169.254'), true);
    assert.equal(isPrivateOrReservedIp('100.64.0.1'), true);
    assert.equal(isPrivateOrReservedIp('0.0.0.0'), true);
    assert.equal(isPrivateOrReservedIp('::1'), true);
    assert.equal(isPrivateOrReservedIp('fe80::1'), true);
    assert.equal(isPrivateOrReservedIp('fc00::1'), true);
    assert.equal(isPrivateOrReservedIp('::ffff:127.0.0.1'), true);
    assert.equal(isPrivateOrReservedIp('::ffff:169.254.169.254'), true);

    assert.equal(isPrivateOrReservedIp('93.184.216.34'), false);
    assert.equal(isPrivateOrReservedIp('1.1.1.1'), false);

    assert.equal(isSafeUrlSyntax('http://127.0.0.1:3000/api'), false);
    assert.equal(isSafeUrlSyntax('http://localhost/admin'), false);
    assert.equal(isSafeUrlSyntax('http://169.254.169.254/latest/meta-data/'), false);
    assert.equal(
      isSafeUrlSyntax('http://metadata.google.internal/computeMetadata/v1/'),
      false
    );
    assert.equal(isSafeUrlSyntax('file:///etc/passwd'), false);
    assert.equal(isSafeUrlSyntax('javascript:alert(1)'), false);
    assert.equal(isSafeUrlSyntax('https://example.com/public/guide'), true);
  });

  test('3. Security Middleware: Per-request CSP nonce, route-aware Permissions-Policy, and RFC 5987 Content-Disposition', () => {
    const nonce = 'testNonce123==';
    const csp = buildCspHeader(nonce, 'w8n.io');
    assert.ok(csp.includes("default-src 'none'"));
    assert.ok(csp.includes(`'nonce-${nonce}'`));
    assert.ok(csp.includes("frame-ancestors 'none'"));
    assert.ok(csp.includes("base-uri 'none'"));
    assert.ok(csp.includes("object-src 'none'"));

    const defaultPerm = buildPermissionsPolicy('/notes');
    assert.ok(defaultPerm.includes('camera=()'));
    assert.ok(defaultPerm.includes('microphone=()'));
    assert.ok(defaultPerm.includes('display-capture=()'));
    assert.equal(/[A-Z]/.test(defaultPerm), false, 'RFC 8941 keys must be lowercase');

    const meetPerm = buildPermissionsPolicy('/meet/room-1');
    assert.ok(meetPerm.includes('camera=(self)'));
    assert.ok(meetPerm.includes('microphone=(self)'));
    assert.ok(meetPerm.includes('display-capture=(self)'));

    const cd = buildContentDisposition('../../report (2026).pdf', 'attachment');
    assert.equal(cd.includes('..'), false);
    assert.ok(cd.includes("filename*=UTF-8''report%20%282026%29.pdf"));

    const safe = sanitizeFilename('../../etc/passwd');
    assert.equal(safe, 'passwd');

    assert.equal(randomId(16).length >= 20, true);
    assert.equal(randomCode(8).length, 8);
  });

  test('4. InMemoryStore implements get / put / delete / list / sweep with TTL expiry', () => {
    const mem = new InMemoryStore();
    mem.put('ghost_note', 'LIVE1', { text: 'cipher' }, 60_000);
    mem.put('ghost_note', 'EXP1', { text: 'old' }, 1_000);

    assert.deepEqual(mem.get('ghost_note', 'LIVE1'), { text: 'cipher' });
    const listBefore = mem.list('ghost_note');
    assert.equal(listBefore.length, 2);

    const purged = mem.sweep(Date.now() + 5_000);
    assert.equal(purged, 1);
    assert.equal(mem.get('ghost_note', 'EXP1'), null);

    assert.equal(mem.delete('ghost_note', 'LIVE1'), true);
    assert.equal(mem.get('ghost_note', 'LIVE1'), null);
  });

  test('5. WebCrypto Client-Side AES-256-GCM & PBKDF2-SHA256 E2EE round-trip and tamper rejection', async () => {
    const key = await generateAesGcmKey();
    assert.ok(key.length >= 40);

    const secretMessage = 'w8n zero-knowledge #fragment test payload';
    const { ciphertextB64, ivB64 } = await encryptTextAesGcm(secretMessage, key);
    assert.notEqual(ciphertextB64, secretMessage);

    const decrypted = await decryptTextAesGcm(ciphertextB64, ivB64, key);
    assert.equal(decrypted, secretMessage);

    const wrongKey = await generateAesGcmKey();
    await assert.rejects(async () => {
      await decryptTextAesGcm(ciphertextB64, ivB64, wrongKey);
    });

    const rawBytes = new Uint8Array([10, 20, 30, 40, 50, 60]);
    const digest = await sha256Hex(rawBytes);
    assert.equal(digest.length, 64);

    const encBytes = await encryptBytesAesGcm(rawBytes, key);
    const decBytes = await decryptBytesAesGcm(
      encBytes.ciphertextBytes,
      encBytes.ivB64,
      key
    );
    assert.deepEqual(Array.from(decBytes), Array.from(rawBytes));

    const roomMsg = 'Confidential room coordinate';
    const roomEnc = await encryptWithPassphrase(
      roomMsg,
      'correct-horse-battery-staple',
      'room-42'
    );
    const roomDec = await decryptWithPassphrase(
      roomEnc.ciphertextB64,
      roomEnc.ivB64,
      'correct-horse-battery-staple',
      'room-42'
    );
    assert.equal(roomDec, roomMsg);
  });

  test('6. Phase 2: SqliteStore (WAL) & FilesystemBlobStore persistence, blob routing, and TTL sweep', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'w8n-test-'));
    try {
      const blobs = new FilesystemBlobStore(path.join(tmpDir, 'blobs'), 10 * 1024 * 1024);
      const sqlite = new SqliteStore(path.join(tmpDir, 'test.sqlite'), blobs);

      sqlite.put('ghost_note', 'NOTE1', { ciphertext: 'abc', iv: '123' }, 60_000);
      assert.deepEqual(sqlite.get('ghost_note', 'NOTE1'), {
        ciphertext: 'abc',
        iv: '123',
      });

      const payload = Buffer.from('encrypted-warp-binary-payload');
      sqlite.put('warp_blob', 'WARP1_0', payload, 60_000);
      const loadedBuf = sqlite.get<Buffer>('warp_blob', 'WARP1_0');
      assert.ok(loadedBuf);
      assert.equal(loadedBuf.toString('utf8'), 'encrypted-warp-binary-payload');

      assert.throws(() => {
        blobs.put('../evil', Buffer.from('x'), 1000);
      });

      sqlite.put('ghost_note', 'EXPIRED_NOTE', { ciphertext: 'old' }, 10);
      const purgedCount = sqlite.sweep(Date.now() + 5_000);
      assert.equal(purgedCount >= 1, true);
      assert.equal(sqlite.get('ghost_note', 'EXPIRED_NOTE'), null);

      sqlite.close();
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  test('7. Phase 2: Zod Boot Config Validation refuses production boot without secrets', () => {
    assert.throws(() => {
      validateEnv({
        NODE_ENV: 'production',
        HMAC_RATE_LIMIT_SECRET: 'too-short',
      });
    }, /HMAC_RATE_LIMIT_SECRET/);

    assert.throws(() => {
      validateEnv({
        NODE_ENV: 'development',
        TURNSTILE_ENABLED: 'true',
        TURNSTILE_SITE_KEY: '',
        TURNSTILE_SECRET_KEY: '',
      });
    }, /TURNSTILE_ENABLED=true requires both/);

    const validProd = validateEnv({
      NODE_ENV: 'production',
      HMAC_RATE_LIMIT_SECRET: '0123456789abcdef0123456789abcdef0123456789abcdef',
      TURNSTILE_ENABLED: 'false',
    });
    assert.equal(validProd.NODE_ENV, 'production');
    assert.equal(validProd.TURNSTILE_ENABLED, false);
    // Verify 5-10% OCI Free-Tier defaults (10 GB max storage, 25 MB max upload)
    assert.equal(validProd.MAX_STORAGE_BYTES, 10 * 1024 * 1024 * 1024);
    assert.equal(validProd.MAX_UPLOAD_BYTES, 25 * 1024 * 1024);
  });

  test('8. Phase 2: Zero-IP-Persistence HMAC Rate Limiter & Zero-Knowledge Payload Guard', () => {
    const limiter = new EphemeralHmacRateLimiter({
      scope: 'test_create',
      windowMs: 60_000,
      maxRequests: 2,
      secret: 'unit-test-hmac-secret-key-at-least-32-bytes',
    });

    const now = 1_700_000_000_000;
    const rawIp = '203.0.113.42';
    const r1 = limiter.consume(rawIp, now);
    assert.equal(r1.allowed, true);
    assert.equal(r1.remaining, 1);
    assert.equal(r1.bucketId.includes(rawIp), false, 'Bucket ID must never contain raw IP');

    const r2 = limiter.consume(rawIp, now + 100);
    assert.equal(r2.allowed, true);
    assert.equal(r2.remaining, 0);

    const r3 = limiter.consume(rawIp, now + 200);
    assert.equal(r3.allowed, false);
    assert.ok(r3.retryAfterSec > 0);

    assert.equal(
      hasZeroKnowledgeViolation({ ciphertext: 'abc', iv: '123' }),
      null
    );
    assert.equal(
      hasZeroKnowledgeViolation({ ciphertext: 'abc', iv: '123', key: 'leaked' }),
      'key'
    );
    assert.equal(
      hasZeroKnowledgeViolation({ ciphertext: 'abc', iv: '123', plaintext: 'hi' }),
      'plaintext'
    );
  });

  test('9. Phase 3: Client-Side Pre-E2EE Gzip Compression & OCI 5-10% Self-Healing Eviction Governor', async () => {
    const key = await generateAesGcmKey();
    // Highly compressible structured JSON/Text payload
    const largeSecret = JSON.stringify(
      Array.from({ length: 120 }, (_, i) => ({
        id: i,
        service: 'w8n-zero-knowledge-vault',
        policy: 'burn-after-read-96h-oci-free-tier',
      }))
    );

    const enc = await encryptTextAesGcm(largeSecret, key);
    assert.equal(enc.compressed, true, 'Compressible plaintext must be Gzip-compressed before AES-256-GCM');
    assert.ok(enc.savedPercent >= 70, `Expected >=70% compression savings, got ${enc.savedPercent}%`);
    assert.ok(enc.payloadBytes < enc.rawBytes * 0.3);

    const roundTrip = await decryptTextAesGcm(enc.ciphertextB64, enc.ivB64, key);
    assert.equal(roundTrip, largeSecret);

    // Verify magic header collision safety ("W8NZ" literal prefix)
    const literalMagic = new TextEncoder().encode('W8NZ_RAW_PAYLOAD');
    const packedMagic = await packCompressedEnvelope(literalMagic);
    const unpackedMagic = await unpackCompressedEnvelope(packedMagic.envelopeBytes);
    assert.equal(new TextDecoder().decode(unpackedMagic), 'W8NZ_RAW_PAYLOAD');

    // Verify 85% High-Water-Mark Self-Healing Eviction Governor in FilesystemBlobStore
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'w8n-evict-'));
    try {
      // 1,000-byte quota
      const tinyQuotaStore = new FilesystemBlobStore(tmpDir, 1000);
      tinyQuotaStore.put('blob_oldest', Buffer.alloc(400, 1), 10_000);
      tinyQuotaStore.put('blob_newer', Buffer.alloc(400, 2), 50_000);
      assert.equal(tinyQuotaStore.totalBytesUsed(), 800);

      // Adding a 300-byte blob crosses 85% (800 + 300 = 1100 > 850) and triggers automatic eviction of blob_oldest
      tinyQuotaStore.put('blob_latest', Buffer.alloc(300, 3), 90_000);
      assert.equal(tinyQuotaStore.get('blob_oldest'), null, 'Oldest blob must be evicted to stay within quota');
      assert.ok(tinyQuotaStore.get('blob_latest'), 'Newest blob must be stored');
      assert.ok(tinyQuotaStore.totalBytesUsed() <= 1000);

      // Phase 4: Verify voice_memo_blob and screen_rec_blob route directly to FilesystemBlobStore
      const mediaSqlite = new SqliteStore(path.join(tmpDir, 'media.sqlite'), tinyQuotaStore);
      const voiceBytes = Buffer.from('webm-opus-encrypted-audio');
      mediaSqlite.put('voice_memo_blob', 'voice_TEST1', voiceBytes, 60_000);
      const loadedVoice = mediaSqlite.get<Buffer>('voice_memo_blob', 'voice_TEST1');
      assert.ok(loadedVoice);
      assert.equal(loadedVoice.toString('utf8'), 'webm-opus-encrypted-audio');
      mediaSqlite.close();
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  test('10. Phase 6: OCI 5-10% Always Free Docker, Caddy zero-log & CI pipeline integrity', () => {
    const dockerfile = fs.readFileSync(path.resolve('deploy/oci/Dockerfile'), 'utf8');
    assert.ok(dockerfile.includes('node:24-alpine'), 'Dockerfile must target Node 24 Alpine');
    assert.ok(dockerfile.includes('--max-old-space-size=384'), 'Dockerfile must enforce 384MB V8 heap cap');
    assert.ok(dockerfile.includes('app/server/index.ts'), 'Dockerfile must run TypeScript server entrypoint');

    const compose = fs.readFileSync(path.resolve('deploy/oci/docker-compose.yml'), 'utf8');
    assert.equal(compose.includes('postgres'), false, 'Postgres container must be removed for 5-10% OCI Free-Tier budget');
    assert.ok(compose.includes('cpus: 0.35'), 'w8n-app must enforce 0.35 OCPU cap');
    assert.ok(compose.includes('mem_limit: 512m'), 'w8n-app must enforce 512MB RAM cap');

    const caddyfile = fs.readFileSync(path.resolve('deploy/oci/Caddyfile'), 'utf8');
    assert.ok(caddyfile.includes('output discard'), 'Caddyfile must discard visitor IP access logs');
    assert.ok(caddyfile.includes('not path /api/v1/share/download/*'), 'Caddyfile must skip re-compressing ciphertext');

    assert.equal(
      fs.existsSync(path.resolve('db/migrations/001_initial_schema.sql')),
      false,
      'Unused PostgreSQL migration file must be removed'
    );
  });
});
