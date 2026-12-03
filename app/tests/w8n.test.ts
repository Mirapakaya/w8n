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
import {
  issuePowChallenge,
  verifyPowSolution,
  computeAdaptiveDifficulty,
} from '../server/middleware/pow.js';
import { validateEnv } from '../server/config/env.js';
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
  solveProofOfWork,
  verifyProofOfWorkHash,
} from '@w8n/core';

describe('w8n Production Verification Suite (Phireox Technologies Pvt Ltd)', () => {
  test('1. Clean Baseline: zero bot tokens, zero Math.random(), deleted legacy & duplicate files', () => {
    const tokenRegex = /[0-9]{8,10}:[A-Za-z0-9_-]{35}/;

    const deletedPaths = [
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
      'app/server/middleware/turnstile.ts',
      'app/server/store/memoryStore.ts',
      'app/server/store/postgresAdapter.ts',
      'app/server/db/migrations/001_initial_schema.sql',
      'app/src/lib/crypto.ts',
      'web/src/lib/crypto.ts',
      'web/src/lib/api/api.ts',
      'web/src/lib/api/api-url.ts',
      'bun.lock',
      'w8n.zip',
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
            `Hardcoded bot token pattern detected in ${fullPath}`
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
    scanDir(path.resolve('packages'));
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

  test('3. Security Middleware: Single strict CSP (no dl. host, nonced script/style, exact wss host), route-aware Permissions-Policy, and RFC 5987 Content-Disposition', () => {
    const nonce = 'testNonce123==';
    const csp = buildCspHeader(nonce, 'w8n.pw');
    assert.ok(csp.includes("default-src 'none'"));
    assert.ok(csp.includes(`script-src 'self' 'nonce-${nonce}' 'wasm-unsafe-eval'`));
    assert.ok(csp.includes(`style-src 'self' 'nonce-${nonce}'`));
    assert.ok(csp.includes("font-src 'self'"));
    assert.ok(csp.includes("img-src 'self' data: blob:"));
    assert.ok(csp.includes("media-src 'self' blob:"));
    assert.ok(csp.includes("wss://w8n.pw"));
    assert.equal(csp.includes('dl.w8n.pw'), false, 'CSP must not reference unprovisioned dl. host');
    assert.ok(csp.includes("frame-ancestors 'none'"));
    assert.ok(csp.includes("base-uri 'none'"));
    assert.ok(csp.includes("object-src 'none'"));

    const svelteConfig = fs.readFileSync(path.resolve('web/svelte.config.js'), 'utf8');
    assert.equal(
      svelteConfig.includes('csp:'),
      false,
      'web/svelte.config.js must not emit a duplicate CSP header/meta'
    );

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

  test('4. In-House Proof-of-Work Captcha: valid solution, replay rejection, expiry rejection, wrong difficulty rejection, adaptive load scaling', async () => {
    const secret = 'unit-test-pow-secret-key-at-least-32-characters';
    const now = 1_700_000_000_000;
    const replayMap = new Map<string, number>();

    const challenge = issuePowChallenge({
      now,
      difficulty: 8,
      ttlMs: 60_000,
      secret,
    });
    assert.equal(challenge.difficulty, 8);

    const solution = await solveProofOfWork(challenge.token, challenge.difficulty);
    assert.equal(
      await verifyProofOfWorkHash(challenge.token, solution, challenge.difficulty),
      true
    );

    const validRes = verifyPowSolution({
      token: challenge.token,
      solution,
      now: now + 1000,
      secret,
      replayStore: replayMap,
    });
    assert.equal(validRes.valid, true);

    const replayRes = verifyPowSolution({
      token: challenge.token,
      solution,
      now: now + 2000,
      secret,
      replayStore: replayMap,
    });
    assert.equal(replayRes.valid, false);
    assert.equal(replayRes.reason, 'replayed_token');

    const expiredChallenge = issuePowChallenge({
      now,
      difficulty: 8,
      ttlMs: 5_000,
      secret,
    });
    const expSolution = await solveProofOfWork(
      expiredChallenge.token,
      expiredChallenge.difficulty
    );
    const expiredRes = verifyPowSolution({
      token: expiredChallenge.token,
      solution: expSolution,
      now: now + 10_000,
      secret,
      replayStore: new Map(),
    });
    assert.equal(expiredRes.valid, false);
    assert.equal(expiredRes.reason, 'expired_token');

    const wrongDiffRes = verifyPowSolution({
      token: expiredChallenge.token,
      solution: expSolution,
      now: now + 1000,
      secret,
      minDifficulty: 12,
      replayStore: new Map(),
    });
    assert.equal(wrongDiffRes.valid, false);
    assert.equal(wrongDiffRes.reason, 'insufficient_difficulty');

    assert.equal(computeAdaptiveDifficulty(5, 10), 10);
    assert.equal(computeAdaptiveDifficulty(45, 10), 11);
    assert.equal(computeAdaptiveDifficulty(90, 10), 12);
    assert.equal(computeAdaptiveDifficulty(150, 10), 13);
    assert.equal(computeAdaptiveDifficulty(300, 10), 14);
  });

  test('5. @w8n/core WebCrypto Client-Side AES-256-GCM & PBKDF2-SHA256 round-trip and tamper rejection', async () => {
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

  test('6. SqliteStore (WAL) & FilesystemBlobStore persistence, blob routing, and TTL sweep', () => {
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

  test('7. Zod Boot Config Validation refuses production boot without secrets and configures PoW', () => {
    assert.throws(() => {
      validateEnv({
        NODE_ENV: 'production',
        HMAC_RATE_LIMIT_SECRET: 'too-short',
      });
    }, /HMAC_RATE_LIMIT_SECRET/);

    const validProd = validateEnv({
      NODE_ENV: 'production',
      HMAC_RATE_LIMIT_SECRET: '0123456789abcdef0123456789abcdef0123456789abcdef',
    });
    assert.equal(validProd.NODE_ENV, 'production');
    assert.equal(validProd.POW_BASE_DIFFICULTY, 10);
    assert.equal(validProd.MAX_STORAGE_BYTES, 10 * 1024 * 1024 * 1024);
    assert.equal(validProd.MAX_UPLOAD_BYTES, 25 * 1024 * 1024);
  });

  test('8. Zero-IP-Persistence HMAC Rate Limiter & Client-Encryption Payload Guard', () => {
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

  test('9. Client-Side Pre-Encryption Gzip Compression & Self-Healing Eviction Governor', async () => {
    const key = await generateAesGcmKey();
    const largeSecret = JSON.stringify(
      Array.from({ length: 120 }, (_, i) => ({
        id: i,
        service: 'w8n-encrypted-vault',
        policy: 'burn-after-read-96h-retention',
      }))
    );

    const enc = await encryptTextAesGcm(largeSecret, key);
    assert.equal(enc.compressed, true, 'Compressible plaintext must be Gzip-compressed before encryption');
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

  test('10. Multi-Stage linux/amd64 Dockerfile & Zero-Build Production Deployment Artifacts', () => {
    const dockerfile = fs.readFileSync(path.resolve('deploy/oci/Dockerfile'), 'utf8');
    assert.ok(dockerfile.includes('--platform=linux/amd64 node:24-alpine'));
    assert.ok(dockerfile.includes('--max-old-space-size=384'));
    assert.ok(dockerfile.includes('/sbin/tini'));
    assert.ok(dockerfile.includes('app/server/index.ts'));
    assert.equal(dockerfile.includes('ambient.d.ts'), false);

    assert.equal(fs.existsSync(path.resolve('.github/workflows/image.yml')), true);
    assert.equal(fs.existsSync(path.resolve('deploy/oci/compose.prod.yaml')), true);
    assert.equal(fs.existsSync(path.resolve('deploy/oci/w8n-deploy')), true);
  });

  test('11. Honest Messaging Guard (zero "zero-knowledge" claims, zero Sparkles icons, zero external brand references, Phireox attribution)', () => {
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
    scanUiAndRoutes(path.resolve('web/src'));

    const aboutGeneral = fs.readFileSync(
      path.resolve('web/i18n/en/about/general.md'),
      'utf8'
    );
    assert.ok(
      /phireox technologies pvt ltd/i.test(aboutGeneral),
      'About page must attribute Phireox Technologies Pvt Ltd'
    );
  });

  test('12. SvelteKit web/ Frontend & Static Build Alignment: app.html, Sidebar, Mascot, and credits attribution', () => {
    const appHtml = fs.readFileSync(path.resolve('web/src/app.html'), 'utf8');
    assert.ok(
      appHtml.includes('viewport'),
      'web/src/app.html must include viewport meta'
    );

    assert.equal(
      fs.existsSync(path.resolve('web/src/components/sidebar/Sidebar.svelte')),
      true,
      'Sidebar.svelte component must exist'
    );

    assert.equal(
      fs.existsSync(path.resolve('web/src/components/misc/Mascot.svelte')),
      true,
      'Mascot.svelte component must exist'
    );

    const creditsMd = fs.readFileSync(
      path.resolve('web/i18n/en/about/credits.md'),
      'utf8'
    );
    assert.ok(
      creditsMd.includes('CC-BY-NC-SA-4.0'),
      'credits.md must include CC-BY-NC-SA-4.0 attribution'
    );
  });
});
