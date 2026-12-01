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
import {
  resolveStorageProfile,
  createSignedObjectDescriptor,
  verifySignedObjectDescriptor,
} from '../server/store/postgresAdapter.js';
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

describe('w8n Phases 0–8 Production Verification Suite (Phireox Technologies Pvt Ltd)', () => {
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
        `${rel} must be deleted`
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
    const csp = buildCspHeader(nonce, 'w8n.pw');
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

    const secretMessage = 'w8n client-side #fragment test payload';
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
    assert.equal(validProd.MAX_STORAGE_BYTES, 10 * 1024 * 1024 * 1024);
    assert.equal(validProd.MAX_UPLOAD_BYTES, 25 * 1024 * 1024);
  });

  test('8. Phase 2: Zero-IP-Persistence HMAC Rate Limiter & Client-Encryption Payload Guard', () => {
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

  test('9. Phase 3: Client-Side Pre-Encryption Gzip Compression & OCI 85% Self-Healing Eviction Governor', async () => {
    const key = await generateAesGcmKey();
    const largeSecret = JSON.stringify(
      Array.from({ length: 120 }, (_, i) => ({
        id: i,
        service: 'w8n-encrypted-vault',
        policy: 'burn-after-read-96h-oci-free-tier',
      }))
    );

    const enc = await encryptTextAesGcm(largeSecret, key);
    assert.equal(enc.compressed, true, 'Compressible plaintext must be Gzip-compressed before AES-256-GCM');
    assert.ok(enc.savedPercent >= 70, `Expected >=70% compression savings, got ${enc.savedPercent}%`);
    assert.ok(enc.payloadBytes < enc.rawBytes * 0.3);

    const roundTrip = await decryptTextAesGcm(enc.ciphertextB64, enc.ivB64, key);
    assert.equal(roundTrip, largeSecret);

    const literalMagic = new TextEncoder().encode('W8NZ_RAW_PAYLOAD');
    const packedMagic = await packCompressedEnvelope(literalMagic);
    const unpackedMagic = await unpackCompressedEnvelope(packedMagic.envelopeBytes);
    assert.equal(new TextDecoder().decode(unpackedMagic), 'W8NZ_RAW_PAYLOAD');

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'w8n-evict-'));
    try {
      const tinyQuotaStore = new FilesystemBlobStore(tmpDir, 1000);
      tinyQuotaStore.put('blob_oldest', Buffer.alloc(400, 1), 10_000);
      tinyQuotaStore.put('blob_newer', Buffer.alloc(400, 2), 50_000);
      assert.equal(tinyQuotaStore.totalBytesUsed(), 800);

      tinyQuotaStore.put('blob_latest', Buffer.alloc(300, 3), 90_000);
      assert.equal(tinyQuotaStore.get('blob_oldest'), null, 'Oldest blob must be evicted to stay within quota');
      assert.ok(tinyQuotaStore.get('blob_latest'), 'Newest blob must be stored');
      assert.ok(tinyQuotaStore.totalBytesUsed() <= 1000);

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

  test('10. Phase 3 & 6: PostgreSQL/OCI Object Storage Adapter, SQL Migration, and Docker/Caddy Artifacts', () => {
    const defaultProfile = resolveStorageProfile({});
    assert.equal(defaultProfile.dbEngine, 'sqlite-wal');
    assert.equal(defaultProfile.objectStore.provider, 'filesystem');

    const cloudProfile = resolveStorageProfile({
      DATABASE_URL: 'postgresql://w8n:secret@db.internal:5432/w8n',
      OCI_NAMESPACE: 'phireox',
      OCI_BUCKET_NAME: 'w8n-ephemeral-blobs',
    });
    assert.equal(cloudProfile.dbEngine, 'postgresql');
    assert.equal(cloudProfile.objectStore.provider, 'oci-object-storage');

    const signed = createSignedObjectDescriptor(
      'warp_A1B2C3',
      'w8n-ephemeral-blobs',
      60_000,
      'test-hmac-signing-key-32-bytes-long'
    );
    assert.equal(
      verifySignedObjectDescriptor(signed, 'test-hmac-signing-key-32-bytes-long'),
      true
    );
    assert.equal(
      verifySignedObjectDescriptor(
        signed,
        'test-hmac-signing-key-32-bytes-long',
        signed.expiresAtMs + 1000
      ),
      false
    );

    const migrationSql = fs.readFileSync(
      path.resolve('app/server/db/migrations/001_initial_schema.sql'),
      'utf8'
    );
    assert.ok(migrationSql.includes('CREATE TABLE IF NOT EXISTS w8n_kv_store'));
    assert.ok(migrationSql.includes('CREATE TABLE IF NOT EXISTS w8n_blob_objects'));

    const dockerfile = fs.readFileSync(path.resolve('deploy/oci/Dockerfile'), 'utf8');
    assert.ok(dockerfile.includes('node:24-alpine'));
    assert.ok(dockerfile.includes('--max-old-space-size=384'));
    assert.ok(dockerfile.includes('app/server/index.ts'));
  });

  test('11. Phase 1 & 7: Honest Messaging Guard (zero "zero-knowledge" claims, zero Sparkles icons, zero external brand references, Phireox attribution)', () => {
    const scanUiAndRoutes = (dir: string): void => {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          if (entry.name !== 'tests' && entry.name !== 'node_modules') {
            scanUiAndRoutes(fullPath);
          }
        } else if (/\.(ts|tsx|html|json|css)$/.test(entry.name)) {
          const text = fs.readFileSync(fullPath, 'utf8');
          assert.equal(
            /zero-knowledge/i.test(text),
            false,
            `Banned phrase "zero-knowledge" found in ${fullPath}`
          );
          assert.equal(
            /blintzy/i.test(text),
            false,
            `External reference brand name found in ${fullPath}`
          );
          if (/\.(tsx)$/.test(entry.name)) {
            assert.equal(
              /\bSparkles\b/.test(text),
              false,
              `AI-themed Sparkles icon found in ${fullPath}`
            );
          }
        }
      }
    };

    scanUiAndRoutes(path.resolve('app'));

    const appTsx = fs.readFileSync(path.resolve('app/App.tsx'), 'utf8');
    assert.ok(
      appTsx.includes('Phireox Technologies Pvt Ltd'),
      'App footer must attribute Phireox Technologies Pvt Ltd'
    );

    const requiredDocs = [
      'LICENSE',
      'THIRD_PARTY_NOTICES.md',
      'sbom.spdx.json',
      'docs/IMPLEMENTATION_STATUS.md',
      'docs/GETTING_STARTED.md',
      'docs/ARCHITECTURE.md',
      'docs/ROUTES_AND_FEATURES.md',
      'docs/API.md',
      'docs/DATABASE.md',
      'docs/DEPLOY_ORACLE_CLOUD.md',
      'docs/CLOUDFLARE.md',
      'docs/ENVIRONMENT_VARIABLES.md',
      'docs/SECURITY.md',
      'docs/PRIVACY_DATA_MAP.md',
      'docs/BACKUP_RESTORE.md',
      'docs/OPERATIONS.md',
      'docs/CONTRIBUTING.md',
      'docs/ROADMAP.md',
    ];
    for (const docPath of requiredDocs) {
      assert.equal(
        fs.existsSync(path.resolve(docPath)),
        true,
        `Required file ${docPath} must exist`
      );
    }
  });

  test('12. Global Zoom Lock & Auto-Screen Adaptation: viewport meta lock, CSS touch-action lock, event zoom blockers, and 6-tier responsive shell', () => {
    const indexHtml = fs.readFileSync(path.resolve('app/index.html'), 'utf8');
    assert.ok(
      indexHtml.includes('user-scalable=no'),
      'index.html viewport meta must include user-scalable=no'
    );
    assert.ok(
      indexHtml.includes('maximum-scale=1.0'),
      'index.html viewport meta must include maximum-scale=1.0'
    );
    assert.ok(
      indexHtml.includes('minimum-scale=1.0'),
      'index.html viewport meta must include minimum-scale=1.0'
    );

    const indexCss = fs.readFileSync(path.resolve('app/index.css'), 'utf8');
    assert.ok(
      indexCss.includes('touch-action: pan-x pan-y'),
      'index.css must lock touch-action to pan-x pan-y to prevent pinch/double-tap zoom'
    );
    assert.ok(
      indexCss.includes('font-size: 16px !important'),
      'index.css must enforce a 16px mobile input floor to prevent iOS/Android focus auto-zoom'
    );

    const screenCtx = fs.readFileSync(
      path.resolve('app/context/ScreenContext.tsx'),
      'utf8'
    );
    for (const tier of [
      'compact-phone',
      'phone',
      'tablet',
      'laptop',
      'desktop',
      'ultrawide',
    ]) {
      assert.ok(
        screenCtx.includes(`'${tier}'`),
        `ScreenContext must classify device tier: ${tier}`
      );
    }
    for (const ev of ['wheel', 'keydown', 'touchstart', 'touchmove', 'touchend', 'gesturestart']) {
      assert.ok(
        screenCtx.includes(`'${ev}'`),
        `ScreenContext must intercept ${ev} zoom events`
      );
    }

    assert.equal(
      fs.existsSync(path.resolve('app/components/layout/AdaptiveSidebar.tsx')),
      true,
      'AdaptiveSidebar component must exist'
    );
  });
});
