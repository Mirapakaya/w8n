import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import net, { type AddressInfo } from 'node:net';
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
import { server, smtpServer, HtmlTemplateCache } from '../server/index.js';
import {
  W8N_ENVELOPE_VERSION,
  W8N_MODE_XWING_SEALED,
  W8N_MODE_STREAM,
  W8N_MODE_MEET_FRAME,
  primitives,
  bytesToHex,
  hexToBytes,
  bytesToBase64Url,
  base64UrlToBytes,
  computePaddingBucket,
  padToBucket,
  unpadFromBucket,
  roundTimestampToMinute,
  deriveSubkey,
  derivePassphraseKeyArgon2id,
  xwingCombineSecrets,
  xwingKeygen,
  xwingEncapsulate,
  xwingDecapsulate,
  encryptEnvelopeV1Bytes,
  decryptEnvelopeV1Bytes,
  sealEnvelopeXWingV1,
  openEnvelopeXWingV1,
  encryptPassphraseEnvelopeV1Bytes,
  decryptPassphraseEnvelopeV1Bytes,
  encryptStreamV1,
  decryptStreamV1,
  decryptBytesStreamV1WithMeta,
  GroupRatchetSession,
  encryptMeetFrameV1,
  decryptMeetFrameV1,
  attachMeetEncodedTransform,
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
  MAX_CONVERTER_FILE_BYTES,
  assertWithinMemoryGuard,
  detectConverterInput,
  stripJpegMetadata,
  stripPngMetadata,
  stripWebpMetadata,
  encodePngRgba,
  decodePngToRgba,
  encodeBmpRgba,
  decodeBmpToRgba,
  encodeGifRgba,
  decodeGifToRgba,
  encodeIcoMultiSize,
  decodeIcoToRgba,
  decodeTiffToRgba,
  encodeAnimatedWebp,
  encodeWavPcm,
  decodeWavPcm,
  textToPdf,
  imagesToPdf,
  extractPdfText,
  transformPdf,
  mergePdfs,
  markdownToHtml,
  htmlToMarkdown,
  docxBytesToMarkdown,
  convertDataFormatText,
  createZipArchive,
  extractZipEntries,
  createTarArchive,
  extractTarEntries,
  createTarGzArchive,
  inspectArchiveBytes,
  convertSubtitlesText,
  computeHashOrEncoding,
  runConverterJobInWorker,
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

  test('5. @w8n/core v1 Envelope (0x01), X-Wing KEM, XChaCha20-Poly1305, HKDF-SHA-256, Argon2id KATs, STREAM Chunked AEAD, Group Ratchet & Wire-Parser Fuzzing', async () => {
    // 5a. Known-Answer Test (KAT): HKDF-SHA-256 (RFC 5869 Test Case 1) + domain separation
    const rfc5869Ikm = new Uint8Array(22).fill(0x0b);
    const rfc5869Salt = hexToBytes('000102030405060708090a0b0c');
    const rfc5869Info = hexToBytes('f0f1f2f3f4f5f6f7f8f9');
    const rfc5869Okm = primitives.hkdf(
      primitives.sha256,
      rfc5869Ikm,
      rfc5869Salt,
      rfc5869Info,
      42
    );
    assert.equal(
      bytesToHex(rfc5869Okm),
      '3cb25f25faacd57a90434f64d0362f2a2d2d0a90cf1a5a4c5db02d56ecc4c5bf34007208d5b887185865'
    );
    assert.throws(() => {
      deriveSubkey(new Uint8Array(32).fill(1), 'invalid/domain');
    }, /must start with "w8n\/v1\/"/);
    const subA = deriveSubkey(new Uint8Array(32).fill(7), 'w8n/v1/purpose-a');
    const subB = deriveSubkey(new Uint8Array(32).fill(7), 'w8n/v1/purpose-b');
    assert.notEqual(bytesToHex(subA), bytesToHex(subB));

    // 5b. Known-Answer Test (KAT): XChaCha20-Poly1305 deterministic vector
    const katKey = hexToBytes(
      '808182838485868788898a8b8c8d8e8f909192939495969798999a9b9c9d9e9f'
    );
    const katNonce = hexToBytes('404142434445464748494a4b4c4d4e4f5051525354555657');
    const katAad = hexToBytes('50515253c0c1c2c3c4c5c6c7');
    const katPlain = new TextEncoder().encode(
      "Ladies and Gentlemen of the class of '99: If I could offer you only one tip for the future, sunscreen would be it."
    );
    const katCipher = primitives.xchacha20poly1305(katKey, katNonce, katAad).encrypt(katPlain);
    assert.equal(
      bytesToHex(katCipher),
      'bd6d179d3e83d43b9576579493c0e939572a1700252bfaccbed2902c21396cbb731c7f1b0b4aa6440bf3a82f4eda7e39ae64c6708c54c216cb96b72e1213b4522f8c9ba40db5d945b11b69b982c1bb9e3f3fac2bc369488f76b2383565d3fff921f9664c97637da9768812f615c68b13b52e' +
        'c0875924c1c7987947deafd8780acf49'
    );
    const katDec = primitives.xchacha20poly1305(katKey, katNonce, katAad).decrypt(katCipher);
    assert.deepEqual(Array.from(katDec), Array.from(katPlain));

    // 5c. Known-Answer Test (KAT): Argon2id (RFC 9106 Section 5.3 vector)
    const argonPass = new Uint8Array(32).fill(0x01);
    const argonSalt = new Uint8Array(16).fill(0x02);
    const argonSecret = new Uint8Array(8).fill(0x03);
    const argonAd = new Uint8Array(12).fill(0x04);
    const argonKat = primitives.argon2id(argonPass, argonSalt, {
      t: 3,
      m: 32,
      p: 4,
      dkLen: 32,
      key: argonSecret,
      personalization: argonAd,
    });
    assert.equal(
      bytesToHex(argonKat),
      '0d640df58d78766c08c037a34a8b53c9d01ef0452d75b65eb52520e96b01e659'
    );
    const derivedFast = derivePassphraseKeyArgon2id('test-passphrase', argonSalt, {
      m: 64,
      t: 1,
      p: 1,
      dkLen: 32,
    });
    assert.equal(derivedFast.byteLength, 32);

    // 5d. Known-Answer Test (KAT): ML-KEM-768 and X-Wing Combiner (draft-connolly-cfrg-xwing-kem)
    const mlkemSeed = new Uint8Array(64);
    for (let i = 0; i < 64; i++) mlkemSeed[i] = i;
    const mlkemKeys = primitives.ml_kem768.keygen(mlkemSeed);
    assert.equal(mlkemKeys.publicKey.byteLength, 1184);
    assert.equal(mlkemKeys.secretKey.byteLength, 2400);
    const mlkemEncCoins = new Uint8Array(32).fill(0x42);
    const mlkemEnc = primitives.ml_kem768.encapsulate(mlkemKeys.publicKey, mlkemEncCoins);
    assert.equal(mlkemEnc.cipherText.byteLength, 1088);
    const mlkemDec = primitives.ml_kem768.decapsulate(mlkemEnc.cipherText, mlkemKeys.secretKey);
    assert.equal(bytesToHex(mlkemDec), bytesToHex(mlkemEnc.sharedSecret));

    // X-Wing combiner KAT verification
    const ssM = new Uint8Array(32).fill(0x11);
    const ssX = new Uint8Array(32).fill(0x22);
    const ctX = new Uint8Array(32).fill(0x33);
    const pkX = new Uint8Array(32).fill(0x44);
    const combinedDraft = xwingCombineSecrets({
      ssMlkem: ssM,
      ssX25519: ssX,
      ctX25519: ctX,
      pkX25519: pkX,
    });
    const manualLabel = new Uint8Array([0x5c, 0x2e, 0x2f, 0x2f, 0x5e, 0x5c]);
    const manualInput = new Uint8Array(32 * 4 + 6);
    manualInput.set(ssM, 0);
    manualInput.set(ssX, 32);
    manualInput.set(ctX, 64);
    manualInput.set(pkX, 96);
    manualInput.set(manualLabel, 128);
    assert.equal(
      bytesToHex(combinedDraft),
      bytesToHex(primitives.sha3_256(manualInput))
    );

    const xwingSeed = new Uint8Array(32);
    for (let i = 0; i < 32; i++) xwingSeed[i] = (i * 7 + 3) & 0xff;
    const xwingKp = xwingKeygen(xwingSeed);
    assert.equal(xwingKp.publicKey.byteLength, 1216);
    const xwingEnc = xwingEncapsulate(xwingKp.publicKey);
    assert.equal(xwingEnc.cipherText.byteLength, 1120);
    const xwingDec = xwingDecapsulate(xwingEnc.cipherText, xwingKp.secretKey);
    assert.equal(bytesToHex(xwingDec), bytesToHex(xwingEnc.sharedSecret));

    // X-Wing Sealed v1 Envelope (Mode 0x02) round-trip + tamper rejection
    const sealedPlain = new TextEncoder().encode('Inbound burner mail sealed with X-Wing');
    const sealedEnv = sealEnvelopeXWingV1(sealedPlain, xwingKp.publicKey);
    assert.equal(sealedEnv[0], W8N_ENVELOPE_VERSION);
    assert.equal(sealedEnv[1], 0x02);
    const openedPlain = openEnvelopeXWingV1(sealedEnv, xwingKp.secretKey);
    assert.deepEqual(Array.from(openedPlain), Array.from(sealedPlain));

    const wrongXwingKp = xwingKeygen();
    assert.throws(() => {
      openEnvelopeXWingV1(sealedEnv, wrongXwingKp.secretKey);
    });

    // 5e. Traffic-Analysis Hardening: Bucketed Padding & Minute-Rounded Timestamps
    assert.equal(computePaddingBucket(0), 256);
    assert.equal(computePaddingBucket(252), 256);
    assert.equal(computePaddingBucket(253), 1024);
    assert.equal(computePaddingBucket(1020), 1024);
    assert.equal(computePaddingBucket(1021), 4096);
    assert.equal(computePaddingBucket(4092), 4096);
    assert.equal(computePaddingBucket(4093), 16384);
    assert.equal(computePaddingBucket(16380), 16384);
    assert.equal(computePaddingBucket(16381), 65536);
    assert.equal(computePaddingBucket(70000), 131072);

    const p1 = padToBucket(new TextEncoder().encode('a'));
    const p2 = padToBucket(new TextEncoder().encode('hello world 1234567890'));
    assert.equal(p1.byteLength, 256);
    assert.equal(p2.byteLength, 256, 'Different short plaintexts pad to identical 256-byte bucket');
    assert.equal(new TextDecoder().decode(unpadFromBucket(p1)), 'a');
    assert.equal(new TextDecoder().decode(unpadFromBucket(p2)), 'hello world 1234567890');

    const roundedTs = roundTimestampToMinute(1_700_000_031_415);
    assert.equal(roundedTs % 60_000, 0);

    // 5f. Version 0x01 Symmetric Envelope & Unknown Version Rejection
    const key = await generateAesGcmKey();
    const secretMessage = 'w8n client-side #fragment test payload';
    const { ciphertextB64, ivB64 } = await encryptTextAesGcm(secretMessage, key);
    const decrypted = await decryptTextAesGcm(ciphertextB64, ivB64, key);
    assert.equal(decrypted, secretMessage);

    const wrongKey = await generateAesGcmKey();
    await assert.rejects(async () => {
      await decryptTextAesGcm(ciphertextB64, ivB64, wrongKey);
    });

    // Unknown envelope version (0x02 or 0x99) must be rejected cleanly
    const rawKeyBytes = new Uint8Array(32).fill(0x5a);
    const validEnv = encryptEnvelopeV1Bytes(new Uint8Array([1, 2, 3, 4]), rawKeyBytes);
    assert.equal(validEnv[0], 0x01);
    const unknownVerEnv = validEnv.slice();
    unknownVerEnv[0] = 0x02;
    assert.throws(() => {
      decryptEnvelopeV1Bytes(unknownVerEnv, rawKeyBytes);
    }, /Unsupported w8n envelope version: 0x02/);

    // Tampered ciphertext bit must fail Poly1305 authentication
    const tamperedEnv = validEnv.slice();
    tamperedEnv[tamperedEnv.length - 1] ^= 0x01;
    assert.throws(() => {
      decryptEnvelopeV1Bytes(tamperedEnv, rawKeyBytes);
    });

    // 5g. Authenticated STREAM Chunked AEAD (1 MiB chunks, encrypted metadata, reorder/truncation detection)
    const streamKey = new Uint8Array(32).fill(0x77);
    const multiChunkPlain = new Uint8Array(2500);
    for (let i = 0; i < multiChunkPlain.length; i++) multiChunkPlain[i] = (i * 17) & 0xff;

    // Use 1024-byte chunk size in test to exercise multi-chunk counter + final-chunk flag
    const streamCipher = encryptStreamV1(
      multiChunkPlain,
      streamKey,
      {
        fileName: 'secret-blueprint.pdf',
        mimeType: 'application/pdf',
      },
      1024
    );
    assert.equal(streamCipher[0], W8N_ENVELOPE_VERSION);
    assert.equal(streamCipher[1], W8N_MODE_STREAM);

    const streamDec = decryptStreamV1(streamCipher, streamKey);
    assert.equal(streamDec.metadata.fileName, 'secret-blueprint.pdf');
    assert.equal(streamDec.metadata.mimeType, 'application/pdf');
    assert.equal(streamDec.metadata.size, 2500);
    assert.equal(streamDec.metadata.createdAt % 60_000, 0);
    assert.deepEqual(Array.from(streamDec.data), Array.from(multiChunkPlain));

    // STREAM Truncation attack: drop the final chunk so chunk 1 is last in buffer -> must fail last-chunk flag check!
    const headerLenView = new DataView(
      streamCipher.buffer,
      streamCipher.byteOffset,
      streamCipher.byteLength
    );
    const hdrCipherLen = headerLenView.getUint32(21, false);
    const chunk0Start = 21 + 4 + hdrCipherLen;
    const chunk0CipherLen = headerLenView.getUint32(chunk0Start, false);
    const chunk1Start = chunk0Start + 4 + chunk0CipherLen;
    const chunk1CipherLen = headerLenView.getUint32(chunk1Start, false);
    const chunk2Start = chunk1Start + 4 + chunk1CipherLen;

    const truncatedStream = streamCipher.subarray(0, chunk2Start);
    assert.throws(() => {
      decryptStreamV1(truncatedStream, streamKey);
    }, 'Truncated STREAM missing final chunk must fail authentication');

    // STREAM Reorder attack: swap chunk 0 and chunk 1 -> must fail counter nonce/AAD check!
    const chunk0Frame = streamCipher.slice(chunk0Start, chunk1Start);
    const chunk1Frame = streamCipher.slice(chunk1Start, chunk2Start);
    const reorderedStream = new Uint8Array(streamCipher.byteLength);
    reorderedStream.set(streamCipher.subarray(0, chunk0Start), 0);
    reorderedStream.set(chunk1Frame, chunk0Start);
    reorderedStream.set(chunk0Frame, chunk0Start + chunk1Frame.byteLength);
    reorderedStream.set(streamCipher.subarray(chunk2Start), chunk2Start);
    assert.throws(() => {
      decryptStreamV1(reorderedStream, streamKey);
    }, 'Reordered STREAM chunks must fail authentication');

    // 5h. Group-Key & Post-Quantum Hash Ratchet (Section 3.4)
    const roomSecret = bytesToBase64Url(new Uint8Array(32).fill(0x99));
    const alice = new GroupRatchetSession(roomSecret, 'alice');
    const bob = new GroupRatchetSession(roomSecret, 'bob');

    const aliceAnnounce = alice.createJoinAnnouncement();
    const bobAnnounce = bob.createJoinAnnouncement();

    assert.equal(alice.verifyAndStorePeerAnnouncement(bobAnnounce), true);
    assert.equal(bob.verifyAndStorePeerAnnouncement(aliceAnnounce), true);

    // Server MITM attempt: attacker with no roomSecret substitutes X-Wing public key
    const mallory = new GroupRatchetSession(bytesToBase64Url(new Uint8Array(32).fill(0x11)), 'mallory');
    const mitmAnnounce = {
      ...bobAnnounce,
      xwingPublicKeyB64: mallory.createJoinAnnouncement().xwingPublicKeyB64,
    };
    assert.throws(() => {
      alice.verifyAndStorePeerAnnouncement(mitmAnnounce);
    }, /HMAC verification failed/);

    // Pairwise X-Wing sender chain key distribution
    const welcomeAliceToBob = alice.createSenderKeyWelcomeForPeer('bob');
    const welcomeBobToAlice = bob.createSenderKeyWelcomeForPeer('alice');
    assert.equal(bob.acceptSenderKeyWelcome(welcomeAliceToBob), true);
    assert.equal(alice.acceptSenderKeyWelcome(welcomeBobToAlice), true);

    // Ratchet step 0, 1, 2 + Forward Secrecy verification
    const pkt0 = alice.encryptRatchetText('hello bob step 0', 'chat');
    const pkt1 = alice.encryptRatchetText('hello bob step 1', 'chat');
    const chainAfterStep1 = alice.peekSelfChainKeyForTest();

    // Out-of-order delivery: Bob receives pkt1 first, then pkt0
    assert.equal(bob.decryptRatchetText(pkt1), 'hello bob step 1');
    assert.equal(bob.decryptRatchetText(pkt0), 'hello bob step 0');

    // Replay attack: Bob receives pkt0 or pkt1 again -> rejected!
    assert.throws(() => {
      bob.decryptRatchetText(pkt0);
    }, /Replay detected/);
    assert.throws(() => {
      bob.decryptRatchetText(pkt1);
    }, /Replay detected/);

    // Forward Secrecy: chain key after step 1 cannot derive step 0 message key
    const wrongStep0MsgKey = deriveSubkey(chainAfterStep1, 'w8n/v1/ratchet-msg:chat:0');
    assert.throws(() => {
      decryptEnvelopeV1Bytes(hexToBytes(bytesToHex(Uint8Array.from(atob(pkt0.envelopeB64.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)))), wrongStep0MsgKey, {
        domain: 'w8n/v1/ratchet-aead',
      });
    });

    // Re-key on membership change (join/leave) advances epoch and rotates X-Wing keypair & chain key
    const rotated = alice.rotateSelfKeysForMembershipChange();
    assert.equal(rotated.announcement.epoch, 2);
    assert.equal(bob.verifyAndStorePeerAnnouncement(rotated.announcement), true);
    assert.equal(bob.acceptSenderKeyWelcome(rotated.welcomes[0]), true);
    const pktEpoch2 = alice.encryptRatchetText('post-rotation message', 'chat');
    assert.equal(pktEpoch2.epoch, 2);
    assert.equal(bob.decryptRatchetText(pktEpoch2), 'post-rotation message');

    // 5i. Passphrase-protected v1 Argon2id envelope round-trip (using fast m=64 KiB for unit test speed)
    const roomMsg = 'Confidential room coordinate';
    const roomEnc = await encryptWithPassphrase(
      roomMsg,
      'correct-horse-battery-staple',
      'room-42',
      { m: 64, t: 1, p: 1 }
    );
    const roomDec = await decryptWithPassphrase(
      roomEnc.ciphertextB64,
      roomEnc.ivB64,
      'correct-horse-battery-staple',
      'room-42'
    );
    assert.equal(roomDec, roomMsg);

    // 5j. Fuzzing of every wire parser across 100 mutated/truncated/random inputs
    for (let iter = 0; iter < 100; iter++) {
      const len = (iter * 37) % 1500;
      const fuzzBuf = new Uint8Array(len);
      for (let j = 0; j < len; j++) {
        fuzzBuf[j] = (iter * 131 + j * 17) & 0xff;
      }
      assert.throws(() => {
        decryptEnvelopeV1Bytes(fuzzBuf, rawKeyBytes);
      });
      assert.throws(() => {
        openEnvelopeXWingV1(fuzzBuf, xwingKp.secretKey);
      });
      assert.throws(() => {
        decryptStreamV1(fuzzBuf, streamKey);
      });
      assert.throws(() => {
        unpadFromBucket(fuzzBuf);
      });
      await assert.rejects(async () => {
        await decryptPassphraseEnvelopeV1Bytes(fuzzBuf, 'fuzz-pass');
      });
    }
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

  test('10. Multi-Stage linux/amd64 Dockerfile, Compiled JS Production Runtime, Pre-Split HTML Nonce Cache, Precompress, LibAV Trim & ProgressBar Transform (Defects V7-V11)', () => {
    const dockerfile = fs.readFileSync(path.resolve('deploy/oci/Dockerfile'), 'utf8');
    assert.ok(dockerfile.includes('--platform=linux/amd64 node:24-alpine'));
    assert.ok(dockerfile.includes('--max-old-space-size=160'));
    assert.ok(dockerfile.includes('/sbin/tini'));
    assert.ok(dockerfile.includes('dist/app/server/index.js'));
    assert.equal(dockerfile.includes('tsx'), false, 'Production Dockerfile must run compiled JS with node, not tsx');
    assert.equal(dockerfile.includes('ambient.d.ts'), false);
    assert.equal(dockerfile.includes('pnpm run typecheck'), false, 'Dockerfile must not run slow typecheck on server');

    // Verify pre-split HTML template cache (Defect V7)
    const tmpHtmlDir = fs.mkdtempSync(path.join(os.tmpdir(), 'w8n-html-cache-'));
    try {
      fs.writeFileSync(
        path.join(tmpHtmlDir, 'index.html'),
        '<!doctype html><html><head><style>body{margin:0}</style><script src="/app.js"></script></head><body>ok</body></html>',
        'utf8'
      );
      const cache = new HtmlTemplateCache(tmpHtmlDir);
      assert.equal(cache.size(), 1);
      // Delete the file from disk after startup preload to prove render() does zero fs.readFileSync calls!
      fs.unlinkSync(path.join(tmpHtmlDir, 'index.html'));
      const rendered = cache.render('/', 'NONCE_TEST_99');
      assert.ok(rendered);
      assert.ok(rendered!.includes('<style nonce="NONCE_TEST_99">'));
      assert.ok(rendered!.includes('<script nonce="NONCE_TEST_99" src="/app.js">'));
    } finally {
      fs.rmSync(tmpHtmlDir, { recursive: true, force: true });
    }

    // Verify precompress: true in web/svelte.config.js (Defect V8)
    const svelteCfg = fs.readFileSync(path.resolve('web/svelte.config.js'), 'utf8');
    assert.ok(svelteCfg.includes('precompress: true'), 'Static adapter must precompress assets at build time');

    // Verify exposeLibAV filters out .asm.js / .asm.mjs fallbacks (Defect V10)
    const viteCfg = fs.readFileSync(path.resolve('web/vite.config.ts'), 'utf8');
    assert.ok(viteCfg.includes('.asm.js') && viteCfg.includes('.asm.mjs'), 'exposeLibAV must exclude legacy asm.js fallbacks');

    // Verify ProgressBar.svelte animates transform: scaleX(...) instead of layout width (Defect V11)
    const progressBarSvelte = fs.readFileSync(
      path.resolve('web/src/components/queue/ProgressBar.svelte'),
      'utf8'
    );
    assert.ok(progressBarSvelte.includes('scaleX('));
    assert.ok(progressBarSvelte.includes('transition: transform 0.1s'));
    assert.equal(progressBarSvelte.includes('transition: width'), false);

    // Verify compose.prod.yaml enforces strict resource budget (0.20 CPU / 256m app, 0.05 CPU / 64m caddy & coturn) and Caddy 2.10 for X25519MLKEM768 (Defect V13)
    const composeProd = fs.readFileSync(path.resolve('deploy/oci/compose.prod.yaml'), 'utf8');
    assert.ok(composeProd.includes('cpus: 0.20'));
    assert.ok(composeProd.includes('mem_limit: 256m'));
    assert.ok(composeProd.includes('NODE_OPTIONS=--max-old-space-size=160'));
    assert.ok(composeProd.includes('caddy:2.10.0-alpine@sha256:'), 'Caddy must be upgraded to 2.10+ pinned by digest for X25519MLKEM768');

    // Verify version.pollInterval: 0 in web/svelte.config.js (Defect V12)
    assert.ok(svelteCfg.includes('pollInterval: 0'), 'version.pollInterval must be 0 so idle tabs do not poll every minute');

    // Verify SQLite PRAGMA secure_delete = ON and 0o600 permissions (Section 6)
    const sqliteStoreSrc = fs.readFileSync(path.resolve('app/server/store/sqliteStore.ts'), 'utf8');
    assert.ok(sqliteStoreSrc.includes('PRAGMA secure_delete = ON;'));
    assert.ok(sqliteStoreSrc.includes('0o600'));

    assert.equal(fs.existsSync(path.resolve('tsconfig.server.json')), true);
    assert.equal(fs.existsSync(path.resolve('scripts/check-vendors.mjs')), true);
    assert.equal(fs.existsSync(path.resolve('.github/workflows/image.yml')), true);
    assert.equal(fs.existsSync(path.resolve('deploy/oci/compose.prod.yaml')), true);
    assert.equal(fs.existsSync(path.resolve('deploy/oci/w8n-deploy')), true);
    assert.equal(fs.existsSync(path.resolve('deploy/oci/w8n-deploy.logrotate')), true);
  });

  test('11. Honest Messaging Guard (zero "zero-knowledge" claims, zero Sparkles icons, zero external brand references, zero {env.*} placeholders, Contact page & security.txt — Defects V14 & V15)', () => {
    const scanUiAndRoutes = (dir: string): void => {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          if (entry.name !== 'tests' && entry.name !== 'node_modules') {
            scanUiAndRoutes(fullPath);
          }
        } else if (/\.(ts|tsx|svelte|html|json|css)$/.test(entry.name)) {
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
          if (/\.(tsx|svelte)$/.test(entry.name)) {
            assert.equal(
              /\b(?:Sparkles|IconSparkles)\b/.test(text),
              false,
              `AI-themed Sparkles icon found in ${fullPath}`
            );
          }
        }
      }
    };

    scanUiAndRoutes(path.resolve('app'));
    scanUiAndRoutes(path.resolve('web/src'));

    // Verify all About markdown pages have zero {env.*} placeholders and real Phireox details (Defect V14)
    for (const mdFile of ['general.md', 'privacy.md', 'terms.md', 'credits.md', 'contact.md']) {
      const mdPath = path.resolve('web/i18n/en/about', mdFile);
      assert.equal(fs.existsSync(mdPath), true, `${mdFile} must exist`);
      const mdText = fs.readFileSync(mdPath, 'utf8');
      assert.equal(
        /\{env\.COMPANY_/.test(mdText),
        false,
        `${mdFile} must not contain unexpanded {env.COMPANY_*} placeholders`
      );
      assert.ok(
        /phireox technologies pvt ltd/i.test(mdText),
        `${mdFile} must attribute Phireox Technologies Pvt Ltd`
      );
    }

    assert.equal(
      fs.existsSync(path.resolve('web/static/.well-known/security.txt')),
      true,
      'Static .well-known/security.txt must exist'
    );
    const secTxt = fs.readFileSync(
      path.resolve('web/static/.well-known/security.txt'),
      'utf8'
    );
    assert.ok(secTxt.includes('mailto:security@w8n.pw'));
    assert.ok(secTxt.includes('https://w8n.pw/about/contact'));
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

  test('13. End-to-End Live Server Integration: PoW, Ghost Note, Chunked Warp Share, Text Drop, Trim Link, Burner Mail, Voice/Screen Blobs & Board Snapshots', async () => {
    await new Promise<void>((resolve) => {
      server.listen(0, '127.0.0.1', () => resolve());
    });

    try {
      const addr = server.address() as AddressInfo;
      const base = `http://127.0.0.1:${addr.port}/api/v1`;

      const getPowHeaders = async (): Promise<Record<string, string>> => {
        const res = await fetch(`${base}/pow/challenge`);
        assert.equal(res.status, 200);
        const challenge = (await res.json()) as { token: string; difficulty: number };
        const solution = await solveProofOfWork(challenge.token, challenge.difficulty);
        return {
          'x-pow-token': challenge.token,
          'x-pow-solution': solution,
        };
      };

      // 13a. Health, Config & Security headers
      const healthRes = await fetch(`${base}/health`);
      assert.equal(healthRes.status, 200);
      assert.equal(healthRes.headers.get('x-powered-by'), null);
      assert.equal(healthRes.headers.get('server'), null);
      assert.equal(healthRes.headers.get('via'), null);
      const cspHeader = healthRes.headers.get('content-security-policy') || '';
      assert.ok(cspHeader.includes("default-src 'none'"));
      assert.equal(cspHeader.includes('dl.'), false);

      const healthJson = (await healthRes.json()) as { status: string; service: string };
      assert.equal(healthJson.status, 'ok');
      assert.equal(healthJson.service, 'w8n');

      // 13b. Ghost Note E2E: PoW enforcement, plaintext rejection, create -> peek -> read -> burn
      const unauthGhost = await fetch(`${base}/ghost/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ciphertext: 'abc', iv: 'def12345' }),
      });
      assert.equal(unauthGhost.status, 403, 'Create without PoW headers must return 403');

      const leakPow = await getPowHeaders();
      const leakedKeyGhost = await fetch(`${base}/ghost/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...leakPow },
        body: JSON.stringify({
          ciphertext: 'validciphertext123',
          iv: 'validiv123456',
          key: 'raw-secret-key-should-be-rejected',
        }),
      });
      assert.equal(leakedKeyGhost.status, 400);

      const noteKey = await generateAesGcmKey();
      const notePlain = 'Top-secret launch coordinates for w8n phase 3 verification';
      const noteEnc = await encryptTextAesGcm(notePlain, noteKey);

      const ghostPow = await getPowHeaders();
      const createGhostRes = await fetch(`${base}/ghost/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...ghostPow },
        body: JSON.stringify({
          ciphertext: noteEnc.ciphertextB64,
          iv: noteEnc.ivB64,
          burnAfterRead: true,
          ttlHours: 1,
        }),
      });
      assert.equal(createGhostRes.status, 201);
      const ghostCreated = (await createGhostRes.json()) as {
        code: string;
        burnToken: string;
        expiresAt: number;
      };
      assert.equal(ghostCreated.code.length, 8);
      assert.equal(
        ghostCreated.expiresAt % 60_000,
        0,
        'Ghost Note expiresAt must be rounded to the nearest minute'
      );

      const peekRes = await fetch(`${base}/ghost/peek/${ghostCreated.code}`);
      assert.equal(peekRes.status, 200);
      const peekJson = (await peekRes.json()) as {
        readsLeft: number;
        burnAfterRead: boolean;
        createdAt: number;
        expiresAt: number;
      };
      assert.equal(peekJson.readsLeft, 1);
      assert.equal(peekJson.burnAfterRead, true);
      assert.equal(peekJson.createdAt % 60_000, 0);
      assert.equal(peekJson.expiresAt % 60_000, 0);

      const readRes = await fetch(`${base}/ghost/read/${ghostCreated.code}`, {
        method: 'POST',
      });
      assert.equal(readRes.status, 200);
      const readJson = (await readRes.json()) as {
        ciphertext: string;
        iv: string;
        burned: boolean;
      };
      assert.equal(readJson.burned, true);
      const decryptedNote = await decryptTextAesGcm(
        readJson.ciphertext,
        readJson.iv,
        noteKey
      );
      assert.equal(decryptedNote, notePlain);

      const secondReadRes = await fetch(`${base}/ghost/read/${ghostCreated.code}`, {
        method: 'POST',
      });
      assert.equal(secondReadRes.status, 404, 'Burned Ghost Note must return 404 on second read');

      // 13c. Chunked Resumable Warp Share E2E (STREAM v1 with encrypted filename/mimeType inside header, opaque server storage)
      const fileKey = await generateAesGcmKey();
      const rawFileBytes = new Uint8Array(64 * 1024);
      for (let i = 0; i < rawFileBytes.length; i++) {
        rawFileBytes[i] = (i * 31 + 7) & 0xff;
      }
      const encFile = await encryptBytesAesGcm(rawFileBytes, fileKey, {
        fileName: 'verification-archive.bin',
        mimeType: 'application/x-w8n-test',
        size: rawFileBytes.byteLength,
      });
      const cipherBytes = encFile.ciphertextBytes;
      const mid = Math.floor(cipherBytes.byteLength / 2);
      const chunk0 = cipherBytes.slice(0, mid);
      const chunk1 = cipherBytes.slice(mid);

      const sharePow = await getPowHeaders();
      const initShareRes = await fetch(`${base}/share/init`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...sharePow },
        body: JSON.stringify({
          totalSize: cipherBytes.byteLength,
          chunkCount: 2,
          encrypted: true,
          iv: encFile.ivB64,
          ttlHours: 24,
          burnAfterRead: true,
        }),
      });
      assert.equal(initShareRes.status, 201);
      const initShareJson = (await initShareRes.json()) as { uploadId: string; expiresAt: number };
      assert.ok(initShareJson.uploadId);
      assert.equal(initShareJson.expiresAt % 60_000, 0);

      const c0Res = await fetch(`${base}/share/chunk/${initShareJson.uploadId}/0`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/octet-stream' },
        body: chunk0,
      });
      assert.equal(c0Res.status, 200);

      const statusMidRes = await fetch(`${base}/share/status/${initShareJson.uploadId}`);
      assert.equal(statusMidRes.status, 200);
      const statusMidJson = (await statusMidRes.json()) as { receivedChunks: number[] };
      assert.deepEqual(statusMidJson.receivedChunks, [0]);

      const c1Res = await fetch(`${base}/share/chunk/${initShareJson.uploadId}/1`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/octet-stream' },
        body: chunk1,
      });
      assert.equal(c1Res.status, 200);

      const completeRes = await fetch(`${base}/share/complete/${initShareJson.uploadId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      assert.equal(completeRes.status, 201);
      const completeJson = (await completeRes.json()) as {
        code: string;
        size: number;
        expiresAt: number;
      };
      assert.equal(completeJson.code.length, 6);
      assert.equal(completeJson.size, cipherBytes.byteLength);
      assert.equal(completeJson.expiresAt % 60_000, 0);

      const infoRes = await fetch(`${base}/share/info/${completeJson.code}`);
      assert.equal(infoRes.status, 200);
      const infoJson = (await infoRes.json()) as {
        fileName: string;
        encrypted: boolean;
        iv: string;
        burnAfterRead: boolean;
        createdAt: number;
        expiresAt: number;
      };
      assert.equal(infoJson.fileName, 'ciphertext.bin', 'Server stores opaque filename');
      assert.equal(infoJson.encrypted, true);
      assert.equal(infoJson.iv, encFile.ivB64);
      assert.equal(infoJson.burnAfterRead, true);
      assert.equal(infoJson.createdAt % 60_000, 0);
      assert.equal(infoJson.expiresAt % 60_000, 0);

      const dlRes = await fetch(`${base}/share/download/${completeJson.code}`);
      assert.equal(dlRes.status, 200);
      const downloadedCipher = new Uint8Array(await dlRes.arrayBuffer());
      const decryptedStream = await decryptBytesStreamV1WithMeta(
        downloadedCipher,
        fileKey
      );
      assert.equal(decryptedStream.metadata.fileName, 'verification-archive.bin');
      assert.equal(decryptedStream.metadata.mimeType, 'application/x-w8n-test');
      assert.equal(decryptedStream.metadata.size, rawFileBytes.byteLength);
      assert.deepEqual(Array.from(decryptedStream.bytes), Array.from(rawFileBytes));

      const dlAfterBurnRes = await fetch(`${base}/share/download/${completeJson.code}`);
      assert.equal(dlAfterBurnRes.status, 404, 'Burn-after-read file share must purge after first download');

      // 13d. Text Drop E2E
      const dropKey = await generateAesGcmKey();
      const dropEnc = await encryptTextAesGcm('const answer = 42;', dropKey);
      const dropPow = await getPowHeaders();
      const createDropRes = await fetch(`${base}/drop`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...dropPow },
        body: JSON.stringify({
          title: 'answer.ts',
          content: dropEnc.ciphertextB64,
          language: 'typescript',
          burnAfterRead: false,
          encrypted: true,
          iv: dropEnc.ivB64,
          ttlHours: 24,
        }),
      });
      assert.equal(createDropRes.status, 201);
      const dropCreated = (await createDropRes.json()) as { code: string; burnToken: string };

      const getDropRes = await fetch(`${base}/drop/${dropCreated.code}`);
      assert.equal(getDropRes.status, 200);
      const dropFetched = (await getDropRes.json()) as { content: string; iv: string };
      assert.equal(
        await decryptTextAesGcm(dropFetched.content, dropFetched.iv, dropKey),
        'const answer = 42;'
      );

      const delDropRes = await fetch(`${base}/drop/${dropCreated.code}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ burnToken: dropCreated.burnToken }),
      });
      assert.equal(delDropRes.status, 200);

      // 13e. Private Links E2E: plaintext URL rejection, client-encrypted v1 envelope, one-click burn & minute-rounded timestamps
      const ssrfPow = await getPowHeaders();
      const plaintextUrlLinkRes = await fetch(`${base}/link/shorten`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...ssrfPow },
        body: JSON.stringify({ url: 'https://example.com/plaintext-not-allowed' }),
      });
      assert.equal(
        plaintextUrlLinkRes.status,
        400,
        'Server must reject any /link/shorten request containing a plaintext url field'
      );

      const linkKey = await generateAesGcmKey();
      const targetDestination = 'https://example.com/private/roadmap?quarter=q4';
      const encLink = await encryptTextAesGcm(targetDestination, linkKey);
      const linkPow = await getPowHeaders();
      const createLinkRes = await fetch(`${base}/link/shorten`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...linkPow },
        body: JSON.stringify({
          ciphertext: encLink.ciphertextB64,
          iv: encLink.ivB64,
          burnAfterRead: true,
          ttlHours: 24,
        }),
      });
      assert.equal(createLinkRes.status, 201);
      const createdLink = (await createLinkRes.json()) as {
        slug: string;
        clicks: number;
        burnAfterRead: boolean;
        createdAt: number;
        expiresAt: number;
      };
      assert.equal(createdLink.slug.length, 6);
      assert.equal(createdLink.burnAfterRead, true);
      assert.equal(createdLink.createdAt % 60_000, 0);
      assert.equal(createdLink.expiresAt % 60_000, 0);

      const statsLinkRes = await fetch(`${base}/link/stats/${createdLink.slug}`);
      assert.equal(statsLinkRes.status, 200);
      const statsLinkText = await statsLinkRes.text();
      assert.equal(
        statsLinkText.includes('roadmap'),
        false,
        'Server link stats must never contain plaintext destination URL'
      );

      const resolveLinkRes = await fetch(`${base}/link/resolve/${createdLink.slug}`, {
        method: 'POST',
      });
      assert.equal(resolveLinkRes.status, 200);
      const resolvedLink = (await resolveLinkRes.json()) as {
        slug: string;
        ciphertext: string;
        iv: string;
        clicks: number;
        burned: boolean;
      };
      assert.equal(resolvedLink.clicks, 1);
      assert.equal(resolvedLink.burned, true);
      const decryptedUrl = await decryptTextAesGcm(
        resolvedLink.ciphertext,
        resolvedLink.iv,
        linkKey
      );
      assert.equal(decryptedUrl, targetDestination);

      const secondResolveRes = await fetch(`${base}/link/resolve/${createdLink.slug}`, {
        method: 'POST',
      });
      assert.equal(
        secondResolveRes.status,
        404,
        'One-click burn private link must return 404 after first resolve'
      );

      // 13f. Real Inbound Burner Mail E2E over TCP SMTP with Post-Quantum X-Wing Sealing
      await new Promise<void>((resolve) => {
        smtpServer.listen(0, '127.0.0.1', () => resolve());
      });
      const smtpAddr = smtpServer.address() as AddressInfo;

      // Missing X-Wing public key must return 400
      const badMailPow = await getPowHeaders();
      const badGenMailRes = await fetch(`${base}/mail/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...badMailPow },
        body: JSON.stringify({}),
      });
      assert.equal(badGenMailRes.status, 400);

      const browserXwingKp = xwingKeygen();
      const mailPow = await getPowHeaders();
      const genMailRes = await fetch(`${base}/mail/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...mailPow },
        body: JSON.stringify({
          publicKeyB64: bytesToBase64Url(browserXwingKp.publicKey),
          ttlMinutes: 60,
        }),
      });
      assert.equal(genMailRes.status, 201);
      const mailGen = (await genMailRes.json()) as {
        address: string;
        sessionRef: string;
        createdAt: number;
        expiresAt: number;
      };
      assert.ok(
        mailGen.address.endsWith('@mail.w8n.pw'),
        `Expected real @mail.w8n.pw address, got ${mailGen.address}`
      );
      assert.equal(mailGen.createdAt % 60_000, 0);
      assert.equal(mailGen.expiresAt % 60_000, 0);
      assert.ok(
        mailGen.expiresAt - mailGen.createdAt <= 60 * 60 * 1000,
        'Burner Mail TTL must be <= 1 hour'
      );

      // Fake /simulate endpoint must no longer exist (404)
      const simRes = await fetch(`${base}/mail/${mailGen.sessionRef}/simulate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject: 'Fake' }),
      });
      assert.equal(simRes.status, 404, 'Fake /simulate endpoint must be removed');

      // Deliver a real RFC 5322 email over a live TCP SMTP session
      const smtpTranscript = await new Promise<string[]>((resolve, reject) => {
        const responses: string[] = [];
        let buf = '';
        let step = 0;

        const client = net.createConnection(
          { host: '127.0.0.1', port: smtpAddr.port },
          () => {}
        );

        const advance = (code: string) => {
          if (step === 0 && code === '220') {
            step = 1;
            client.write('EHLO mta.sender.example.org\r\n');
          } else if (step === 1 && code === '250') {
            step = 2;
            client.write('MAIL FROM:<verify@auth.example.org>\r\n');
          } else if (step === 2 && code === '250') {
            step = 3;
            client.write('RCPT TO:<nonexistent_handle@mail.w8n.pw>\r\n');
          } else if (step === 3 && code === '550') {
            step = 4;
            client.write(`RCPT TO:<${mailGen.address}>\r\n`);
          } else if (step === 4 && code === '250') {
            step = 5;
            client.write('DATA\r\n');
          } else if (step === 5 && code === '354') {
            step = 6;
            const rfc5322Email = [
              'From: "Verification Service" <verify@auth.example.org>',
              `To: <${mailGen.address}>`,
              'Subject: Your login code is 849201',
              'Content-Type: text/plain; charset=utf-8',
              '',
              'Hello,',
              'Your one-time verification code is 849201.',
              '.',
              '',
            ].join('\r\n');
            client.write(rfc5322Email);
          } else if (step === 6 && code === '250') {
            step = 7;
            client.write('QUIT\r\n');
          } else if (step === 7 && code === '221') {
            client.end();
            resolve(responses);
          } else {
            client.destroy();
            reject(new Error(`Unexpected SMTP state step=${step} code=${code}`));
          }
        };

        client.on('error', reject);
        client.on('data', (chunk: Buffer) => {
          buf += chunk.toString('utf8');
          let idx = buf.indexOf('\n');
          while (idx !== -1) {
            const line = buf.slice(0, idx).replace(/\r$/, '');
            buf = buf.slice(idx + 1);
            responses.push(line);
            // Only advance on final line of a multi-line SMTP response (4th char is space)
            if (/^\d{3}(?: |$)/.test(line)) {
              advance(line.slice(0, 3));
            }
            idx = buf.indexOf('\n');
          }
        });
      });

      assert.ok(
        smtpTranscript.some((l) => l.includes('550 5.1.1 No such recipient')),
        'Unknown recipient must be rejected with 550 at RCPT TO'
      );
      assert.ok(
        smtpTranscript.some((l) => l.includes('250 2.0.0 OK: sealed')),
        'Valid inbound email must be accepted and sealed'
      );

      const inboxRes = await fetch(`${base}/mail/${mailGen.sessionRef}/inbox`);
      assert.equal(inboxRes.status, 200);
      const rawInboxBody = await inboxRes.text();
      assert.equal(
        rawInboxBody.includes('849201'),
        false,
        'Stored/returned inbox JSON must never contain plaintext OTP code'
      );

      const inboxJson = JSON.parse(rawInboxBody) as {
        sealedMessages: { id: string; sealedEnvelopeB64: string; receivedAt: number }[];
      };
      assert.equal(inboxJson.sealedMessages.length, 1);
      const sealedItem = inboxJson.sealedMessages[0];
      assert.equal(sealedItem.receivedAt % 60_000, 0);

      const sealedBytes = base64UrlToBytes(sealedItem.sealedEnvelopeB64);
      assert.equal(sealedBytes[0], W8N_ENVELOPE_VERSION);
      assert.equal(sealedBytes[1], W8N_MODE_XWING_SEALED);

      const unsealedBytes = openEnvelopeXWingV1(sealedBytes, browserXwingKp.secretKey);
      const unsealedMsg = JSON.parse(new TextDecoder().decode(unsealedBytes)) as {
        from: { address: string; name: string };
        to: string;
        subject: string;
        text: string;
      };
      assert.equal(unsealedMsg.from.address, 'verify@auth.example.org');
      assert.equal(unsealedMsg.from.name, 'Verification Service');
      assert.equal(unsealedMsg.to, mailGen.address);
      assert.equal(unsealedMsg.subject, 'Your login code is 849201');
      assert.ok(unsealedMsg.text.includes('849201'));

      const delMailRes = await fetch(`${base}/mail/${mailGen.sessionRef}`, {
        method: 'DELETE',
      });
      assert.equal(delMailRes.status, 200);

      const expiredInboxRes = await fetch(`${base}/mail/${mailGen.sessionRef}/inbox`);
      assert.equal(expiredInboxRes.status, 404);

      // 13g. Encrypted Voice Memo & Screen Clip Binary Blob E2E
      const voiceKey = await generateAesGcmKey();
      const rawVoice = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
      const encVoice = await encryptBytesAesGcm(rawVoice, voiceKey);
      const voicePow = await getPowHeaders();
      const upVoiceRes = await fetch(`${base}/voice/upload`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/octet-stream',
          'x-w8n-encrypted': 'true',
          'x-w8n-iv': encVoice.ivB64,
          ...voicePow,
        },
        body: encVoice.ciphertextBytes,
      });
      assert.equal(upVoiceRes.status, 201);
      const upVoiceJson = (await upVoiceRes.json()) as { code: string };

      const playVoiceRes = await fetch(`${base}/voice/play/${upVoiceJson.code}`);
      assert.equal(playVoiceRes.status, 200);
      const fetchedVoiceCipher = new Uint8Array(await playVoiceRes.arrayBuffer());
      const decVoice = await decryptBytesAesGcm(
        fetchedVoiceCipher,
        encVoice.ivB64,
        voiceKey
      );
      assert.deepEqual(Array.from(decVoice), Array.from(rawVoice));

      // 13h. Encrypted Whiteboard Snapshot Save & Load E2E (Defect V5)
      const plainBoardPow = await getPowHeaders();
      const fakePng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

      // Server must reject plaintext state snapshots
      const rejectPlainSnapRes = await fetch(`${base}/board/snapshot`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...plainBoardPow },
        body: JSON.stringify({ roomId: 'wb_TESTROOM', state: fakePng }),
      });
      assert.equal(
        rejectPlainSnapRes.status,
        400,
        'Server must reject plaintext whiteboard snapshots'
      );

      const boardKey = await generateAesGcmKey();
      const encSnap = await encryptTextAesGcm(fakePng, boardKey);
      const boardPow = await getPowHeaders();
      const saveSnapRes = await fetch(`${base}/board/snapshot`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...boardPow },
        body: JSON.stringify({
          roomId: 'wb_TESTROOM',
          ciphertext: encSnap.ciphertextB64,
          iv: encSnap.ivB64,
        }),
      });
      assert.equal(saveSnapRes.status, 200);
      const saveSnapJson = (await saveSnapRes.json()) as {
        success: boolean;
        roomId: string;
        updatedAt: number;
      };
      assert.equal(saveSnapJson.success, true);
      assert.equal(saveSnapJson.updatedAt % 60_000, 0);

      const loadSnapRes = await fetch(`${base}/board/snapshot/wb_TESTROOM`);
      assert.equal(loadSnapRes.status, 200);
      const loadSnapJson = (await loadSnapRes.json()) as {
        ciphertext: string;
        iv: string;
        updatedAt: number;
      };
      assert.equal(loadSnapJson.updatedAt % 60_000, 0);
      const decSnap = await decryptTextAesGcm(
        loadSnapJson.ciphertext,
        loadSnapJson.iv,
        boardKey
      );
      assert.equal(decSnap, fakePng);

      // 13i. Live Socket.IO Forward-Secret Chat & Encrypted Whiteboard Relay E2E (Defects V5 & V6)
      const connectSioTestClient = (): Promise<{
        ws: WebSocket;
        sid: string;
        emit: (event: string, payload: unknown) => void;
        waitForEvent: <T = unknown>(event: string, timeoutMs?: number) => Promise<T>;
        close: () => void;
      }> => {
        return new Promise((resolve, reject) => {
          const ws = new WebSocket(
            `ws://127.0.0.1:${addr.port}/socket.io/?EIO=4&transport=websocket`
          );
          let sid = '';
          let ready = false;
          const eventQueue = new Map<string, unknown[]>();
          const eventWaiters = new Map<string, ((val: any) => void)[]>();

          const pushEvent = (event: string, data: unknown) => {
            const waiters = eventWaiters.get(event);
            if (waiters && waiters.length > 0) {
              const fn = waiters.shift()!;
              fn(data);
              return;
            }
            const q = eventQueue.get(event) || [];
            q.push(data);
            eventQueue.set(event, q);
          };

          ws.addEventListener('error', (err) => {
            if (!ready) reject(err);
          });

          ws.addEventListener('message', (event: { data: unknown }) => {
            const str =
              typeof event.data === 'string'
                ? event.data
                : Buffer.from(event.data as ArrayBuffer).toString('utf8');
            if (str.startsWith('0{')) {
              ws.send('40');
            } else if (str.startsWith('40{')) {
              try {
                const parsed = JSON.parse(str.slice(2)) as { sid: string };
                sid = parsed.sid;
              } catch {
                sid = 'connected';
              }
              ready = true;
              resolve({
                ws,
                sid,
                emit: (event: string, payload: unknown) => {
                  ws.send(`42${JSON.stringify([event, payload])}`);
                },
                waitForEvent: <T = unknown>(
                  event: string,
                  timeoutMs = 4000
                ): Promise<T> => {
                  const q = eventQueue.get(event);
                  if (q && q.length > 0) {
                    return Promise.resolve(q.shift() as T);
                  }
                  return new Promise<T>((resWait, rejWait) => {
                    const timer = setTimeout(() => {
                      rejWait(new Error(`Timeout waiting for Socket.IO event: ${event}`));
                    }, timeoutMs);
                    const list = eventWaiters.get(event) || [];
                    list.push((val: T) => {
                      clearTimeout(timer);
                      resWait(val);
                    });
                    eventWaiters.set(event, list);
                  });
                },
                close: () => {
                  ws.close();
                },
              });
            } else if (str === '2') {
              ws.send('3');
            } else if (str.startsWith('42[')) {
              try {
                const [evName, evData] = JSON.parse(str.slice(2)) as [
                  string,
                  unknown,
                ];
                pushEvent(evName, evData);
              } catch {
                // Ignore malformed frame
              }
            }
          });
        });
      };

      const aliceClient = await connectSioTestClient();
      const bobClient = await connectSioTestClient();
      try {
        const sharedRoomSecret = await generateAesGcmKey();
        const aliceRatchet = new GroupRatchetSession(sharedRoomSecret, 'alice');
        const bobRatchet = new GroupRatchetSession(sharedRoomSecret, 'bob');
        const chatRoom = 'E2E_CHAT_ROOM';

        aliceClient.emit('join-room', {
          room: chatRoom,
          memberId: aliceRatchet.memberId,
        });
        bobClient.emit('join-room', {
          room: chatRoom,
          memberId: bobRatchet.memberId,
        });
        await aliceClient.waitForEvent('user-joined');

        // Exchange authenticated X-Wing join announcements
        aliceClient.emit('group-announce', {
          room: chatRoom,
          announcement: aliceRatchet.createJoinAnnouncement(),
          replyRequested: true,
        });
        const bobGotAnnounce = await bobClient.waitForEvent<{
          fromSocketId: string;
          announcement: ReturnType<GroupRatchetSession['createJoinAnnouncement']>;
        }>('group-announce');
        assert.equal(
          bobRatchet.verifyAndStorePeerAnnouncement(bobGotAnnounce.announcement),
          true
        );

        bobClient.emit('group-announce', {
          room: chatRoom,
          toSocketId: bobGotAnnounce.fromSocketId,
          announcement: bobRatchet.createJoinAnnouncement(),
          replyRequested: false,
        });
        const aliceGotAnnounce = await aliceClient.waitForEvent<{
          fromSocketId: string;
          announcement: ReturnType<GroupRatchetSession['createJoinAnnouncement']>;
        }>('group-announce');
        assert.equal(
          aliceRatchet.verifyAndStorePeerAnnouncement(aliceGotAnnounce.announcement),
          true
        );

        // Exchange pairwise X-Wing encapsulated sender chain key welcomes
        const aliceWelcomeForBob = aliceRatchet.createSenderKeyWelcomeForPeer(
          bobRatchet.memberId
        );
        aliceClient.emit('group-welcome', {
          room: chatRoom,
          toSocketId: aliceGotAnnounce.fromSocketId,
          welcome: aliceWelcomeForBob,
        });
        const bobGotWelcome = await bobClient.waitForEvent<{
          welcome: ReturnType<GroupRatchetSession['createSenderKeyWelcomeForPeer']>;
        }>('group-welcome');
        assert.equal(bobRatchet.acceptSenderKeyWelcome(bobGotWelcome.welcome), true);

        // Server must reject unencrypted chat-msg and unencrypted wb-draw
        aliceClient.emit('chat-msg', {
          room: chatRoom,
          text: 'plaintext forbidden',
        });
        const rejectedChat = await aliceClient.waitForEvent<{
          event: string;
          reason: string;
        }>('relay-rejected');
        assert.equal(rejectedChat.event, 'chat-msg');

        aliceClient.emit('wb-draw', {
          room: chatRoom,
          x0: 0,
          y0: 0,
          x1: 10,
          y1: 10,
          color: '#e1394b',
          size: 3,
        });
        const rejectedDraw = await aliceClient.waitForEvent<{
          event: string;
          reason: string;
        }>('relay-rejected');
        assert.equal(rejectedDraw.event, 'wb-draw');

        // Send ratcheted forward-secret chat message
        const chatPacket = aliceRatchet.encryptRatchetText(
          JSON.stringify({
            id: 'MSG1',
            sender: 'alice',
            text: 'forward-secret hello',
            timestamp: Date.now(),
          }),
          'chat'
        );
        aliceClient.emit('chat-msg', {
          room: chatRoom,
          packet: chatPacket,
        });

        const bobGotChat = await bobClient.waitForEvent<{
          packet: typeof chatPacket;
        }>('chat-msg');
        const decryptedChatJson = bobRatchet.decryptRatchetText(bobGotChat.packet);
        const parsedChat = JSON.parse(decryptedChatJson) as {
          id: string;
          sender: string;
          text: string;
        };
        assert.equal(parsedChat.text, 'forward-secret hello');

        // Replay of the same ratcheted packet must fail (forward secrecy)
        assert.throws(() => {
          bobRatchet.decryptRatchetText(bobGotChat.packet);
        });

        // Send ratcheted encrypted whiteboard stroke batch
        const strokePacket = aliceRatchet.encryptRatchetText(
          JSON.stringify({
            segments: [{ x0: 1, y0: 2, x1: 30, y1: 40, color: '#39a95b', size: 4 }],
          }),
          'board'
        );
        aliceClient.emit('wb-draw', {
          room: chatRoom,
          packet: strokePacket,
        });
        const bobGotStroke = await bobClient.waitForEvent<{
          packet: typeof strokePacket;
        }>('wb-draw');
        const decryptedStroke = JSON.parse(
          bobRatchet.decryptRatchetText(bobGotStroke.packet)
        ) as {
          segments: { x0: number; y0: number; x1: number; y1: number }[];
        };
        assert.equal(decryptedStroke.segments.length, 1);
        assert.equal(decryptedStroke.segments[0].x1, 30);

        // When Bob disconnects, Alice receives user-left with Bob's memberId and rotates keys
        bobClient.close();
        const leftNotice = await aliceClient.waitForEvent<{
          id: string;
          memberId?: string;
        }>('user-left');
        assert.equal(leftNotice.memberId, bobRatchet.memberId);
      } finally {
        aliceClient.close();
        bobClient.close();
      }

      // 13j. Self-Hosted STUN/TURN Credentials, 4-Peer Mesh Limit & Encrypted WebRTC Signaling E2E (Defect V3)
      const icePow = await getPowHeaders();
      const iceRes = await fetch(`${base}/meet/ice`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...icePow },
        body: JSON.stringify({}),
      });
      assert.equal(iceRes.status, 200);
      const iceJson = (await iceRes.json()) as {
        iceServers: { urls: string[]; username?: string; credential?: string }[];
        ttlSeconds: number;
        expiresAt: number;
        maxPeers: number;
      };
      assert.equal(iceJson.maxPeers, 4);
      assert.equal(iceJson.expiresAt % 60_000, 0);
      assert.equal(iceJson.iceServers.length, 2);
      assert.deepEqual(iceJson.iceServers[0].urls, ['stun:w8n.pw:3478']);
      assert.deepEqual(iceJson.iceServers[1].urls, [
        'turn:w8n.pw:3478?transport=udp',
        'turn:w8n.pw:3478?transport=tcp',
      ]);
      assert.ok(
        /^\d+:w8n_[a-z0-9]+$/.test(iceJson.iceServers[1].username || ''),
        'TURN username must be time-limited <expiryUnixSec>:w8n_<tag>'
      );
      assert.ok(
        (iceJson.iceServers[1].credential || '').length >= 20,
        'TURN credential must be base64 HMAC-SHA1'
      );

      // Verify 4-peer mesh limit on meet_* rooms + encrypted rtc-signal
      const meetPeers = await Promise.all([
        connectSioTestClient(),
        connectSioTestClient(),
        connectSioTestClient(),
        connectSioTestClient(),
        connectSioTestClient(),
      ]);
      try {
        const meetRoom = 'meet_TESTMESH4';
        const meetSecret = await generateAesGcmKey();
        const r0 = new GroupRatchetSession(meetSecret, 'peer0');
        const r1 = new GroupRatchetSession(meetSecret, 'peer1');

        for (let i = 0; i < 4; i++) {
          meetPeers[i].emit('join-room', {
            room: meetRoom,
            memberId: `peer${i}`,
          });
          const peersList = await meetPeers[i].waitForEvent<{
            room: string;
            peers: { id: string; memberId: string | null }[];
          }>('room-peers');
          assert.equal(peersList.peers.length, i);
        }

        // 5th peer attempting to join meet_* room must receive room-full (maxParticipants: 4)
        meetPeers[4].emit('join-room', {
          room: meetRoom,
          memberId: 'peer4',
        });
        const fullEvent = await meetPeers[4].waitForEvent<{
          room: string;
          maxParticipants: number;
        }>('room-full');
        assert.equal(fullEvent.room, meetRoom);
        assert.equal(fullEvent.maxParticipants, 4);

        // Plaintext rtc-signal must be rejected
        meetPeers[0].emit('rtc-signal', {
          room: meetRoom,
          signal: JSON.stringify({ sdp: { type: 'offer', sdp: 'v=0...' } }),
        });
        const rejectedSignal = await meetPeers[0].waitForEvent<{
          event: string;
          reason: string;
        }>('relay-rejected');
        assert.equal(rejectedSignal.event, 'rtc-signal');

        // Establish X-Wing sender chain from peer0 to peer1 and send encrypted rtc-signal
        assert.equal(
          r1.verifyAndStorePeerAnnouncement(r0.createJoinAnnouncement()),
          true
        );
        assert.equal(
          r0.verifyAndStorePeerAnnouncement(r1.createJoinAnnouncement()),
          true
        );
        const w0to1 = r0.createSenderKeyWelcomeForPeer('peer1');
        assert.equal(r1.acceptSenderKeyWelcome(w0to1), true);

        const sdpPacket = r0.encryptRatchetText(
          JSON.stringify({ sdp: { type: 'offer', sdp: 'v=0\r\no=- 1 1 IN IP4 0.0.0.0\r\n' } }),
          'meet'
        );
        meetPeers[0].emit('rtc-signal', {
          room: meetRoom,
          packet: sdpPacket,
        });
        const gotSignal = await meetPeers[1].waitForEvent<{
          from: string;
          packet: typeof sdpPacket;
        }>('rtc-signal');
        const decSignal = JSON.parse(
          r1.decryptRatchetText(gotSignal.packet)
        ) as { sdp: { type: string } };
        assert.equal(decSignal.sdp.type, 'offer');
      } finally {
        for (const p of meetPeers) {
          p.close();
        }
      }
    } finally {
      if (smtpServer.listening) {
        await new Promise<void>((resolve) => {
          smtpServer.close(() => resolve());
        });
      }
      server.closeAllConnections();
      await new Promise<void>((resolve) => {
        server.close(() => resolve());
      });
    }
  });

  test('16. Phase 2 Multi-Category Local Converter: Images, Animated, Audio, PDF, Docs, Data, Archives, Subtitles, Hashes, Metadata Strip & 500 MB Guard', async () => {
    // 1. 500 MB memory guard
    assert.equal(MAX_CONVERTER_FILE_BYTES, 500 * 1024 * 1024);
    assert.doesNotThrow(() => assertWithinMemoryGuard(500 * 1024 * 1024, 'ok.bin'));
    assert.throws(
      () => assertWithinMemoryGuard(500 * 1024 * 1024 + 1, 'huge.mp4'),
      /500 mb/i
    );

    // 2. Category detection
    assert.equal(detectConverterInput('photo.png').category, 'image');
    assert.equal(detectConverterInput('clip.mp4').category, 'video');
    assert.equal(detectConverterInput('track.flac').category, 'audio');
    assert.equal(detectConverterInput('report.pdf').category, 'pdf');
    assert.equal(detectConverterInput('paper.docx').category, 'document');
    assert.equal(detectConverterInput('config.toml').category, 'data');
    assert.equal(detectConverterInput('bundle.tar.gz').category, 'archive');
    assert.equal(detectConverterInput('captions.ass').category, 'subtitle');

    // 3. Images: PNG <-> BMP <-> GIF <-> multi-size ICO <-> TIFF -> PDF + Metadata stripping
    const sampleRgba = {
      width: 4,
      height: 4,
      data: new Uint8Array([
        255, 0, 0, 255,   0, 255, 0, 255,   0, 0, 255, 255,   255, 255, 0, 255,
        255, 0, 255, 255, 0, 255, 255, 255, 128, 128, 128, 255, 255, 255, 255, 255,
        10, 20, 30, 255,  40, 50, 60, 255,  70, 80, 90, 255,  100, 110, 120, 255,
        200, 150, 100, 255, 50, 100, 150, 255, 20, 40, 60, 255, 80, 160, 240, 255,
      ]),
    };

    const pngBytes = await encodePngRgba(sampleRgba);
    assert.equal(pngBytes[0], 0x89);
    assert.equal(pngBytes[1], 0x50);
    const decodedPng = await decodePngToRgba(pngBytes);
    assert.equal(decodedPng.width, 4);
    assert.equal(decodedPng.height, 4);
    assert.deepEqual(decodedPng.data, sampleRgba.data);

    const bmpBytes = encodeBmpRgba(sampleRgba);
    assert.equal(bmpBytes[0], 0x42);
    assert.equal(bmpBytes[1], 0x4d);
    const decodedBmp = decodeBmpToRgba(bmpBytes);
    assert.deepEqual(decodedBmp.data, sampleRgba.data);

    const gifBytes = encodeGifRgba([sampleRgba]);
    assert.equal(new TextDecoder().decode(gifBytes.subarray(0, 6)), 'GIF89a');
    const decodedGif = decodeGifToRgba(gifBytes);
    assert.equal(decodedGif.width, 4);
    assert.equal(decodedGif.height, 4);

    const icoBytes = await encodeIcoMultiSize(sampleRgba, [16, 32, 48]);
    assert.equal(icoBytes[0], 0x00);
    assert.equal(icoBytes[2], 0x01);
    assert.equal(icoBytes[4], 3); // 3 icon sizes embedded
    const decodedIco = await decodeIcoToRgba(icoBytes);
    assert.equal(decodedIco.width, 48);
    assert.equal(decodedIco.height, 48);

    // Baseline uncompressed little-endian TIFF (2x2 RGB)
    const tiffBuf = new Uint8Array([
      0x49, 0x49, 42, 0, 8, 0, 0, 0, // II*42, IFD at offset 8
      6, 0, // 6 IFD entries
      0x00, 0x01, 3, 0, 1, 0, 0, 0, 2, 0, 0, 0, // ImageWidth = 2
      0x01, 0x01, 3, 0, 1, 0, 0, 0, 2, 0, 0, 0, // ImageLength = 2
      0x03, 0x01, 3, 0, 1, 0, 0, 0, 1, 0, 0, 0, // Compression = 1 (None)
      0x11, 0x01, 4, 0, 1, 0, 0, 0, 86, 0, 0, 0, // StripOffsets = 86
      0x15, 0x01, 3, 0, 1, 0, 0, 0, 3, 0, 0, 0, // SamplesPerPixel = 3
      0x17, 0x01, 4, 0, 1, 0, 0, 0, 12, 0, 0, 0, // StripByteCounts = 12
      0, 0, 0, 0, // next IFD = 0
      255, 0, 0, 0, 255, 0, 0, 0, 255, 255, 255, 255, // 4 RGB pixels
    ]);
    const decodedTiff = decodeTiffToRgba(tiffBuf);
    assert.equal(decodedTiff.width, 2);
    assert.equal(decodedTiff.height, 2);
    assert.equal(decodedTiff.data[0], 255);

    // JPEG EXIF/APP1 & COM metadata stripping
    const fakeJpegWithExif = new Uint8Array([
      0xff, 0xd8, // SOI
      0xff, 0xe1, 0x00, 0x0a, 0x45, 0x78, 0x69, 0x66, 0x00, 0x00, 0x47, 0x50, // APP1 EXIF/GP
      0xff, 0xfe, 0x00, 0x06, 0x75, 0x73, 0x65, 0x72, // COM "user"
      0xff, 0xda, 0x00, 0x02, 0x11, 0x22, // SOS + scan
      0xff, 0xd9, // EOI
    ]);
    const strippedJpeg = stripJpegMetadata(fakeJpegWithExif);
    const strippedJpegStr = new TextDecoder('latin1').decode(strippedJpeg);
    assert.equal(strippedJpegStr.includes('Exif'), false);
    assert.equal(strippedJpegStr.includes('user'), false);
    assert.equal(strippedJpeg[0], 0xff);
    assert.equal(strippedJpeg[1], 0xd8);

    // 4. Animated GIF & Animated WebP muxer
    const animGif = encodeGifRgba([
      { ...sampleRgba, delayMs: 80 },
      { ...sampleRgba, delayMs: 80 },
    ]);
    assert.ok(new TextDecoder('latin1').decode(animGif).includes('NETSCAPE2.0'));

    const fakeSingleWebp = new Uint8Array([
      0x52, 0x49, 0x46, 0x46, 16, 0, 0, 0, 0x57, 0x45, 0x42, 0x50, // RIFF....WEBP
      0x56, 0x50, 0x38, 0x20, 4, 0, 0, 0, 1, 2, 3, 4, // VP8 chunk
    ]);
    const animWebp = encodeAnimatedWebp(
      [
        { webpBytes: fakeSingleWebp, durationMs: 100 },
        { webpBytes: fakeSingleWebp, durationMs: 100 },
      ],
      64,
      64
    );
    const animWebpHeader = new TextDecoder('latin1').decode(animWebp.subarray(0, 36));
    assert.ok(animWebpHeader.startsWith('RIFF'));
    assert.ok(animWebpHeader.includes('WEBPVP8X'));
    assert.ok(animWebpHeader.includes('ANIM'));
    assert.ok(new TextDecoder('latin1').decode(animWebp).includes('ANMF'));
    assert.ok(stripWebpMetadata(animWebp).byteLength > 20);
    assert.ok(stripPngMetadata(pngBytes).byteLength > 20);

    // 5. Audio: WAV PCM round-trip with sample-rate & trim
    const wavSamples = new Float32Array(4410); // 0.1s at 44.1kHz
    for (let i = 0; i < wavSamples.length; i++) {
      wavSamples[i] = Math.sin((2 * Math.PI * 440 * i) / 44100);
    }
    const wavBytes = encodeWavPcm({
      sampleRate: 44100,
      channels: 1,
      samples: [wavSamples],
    });
    assert.equal(new TextDecoder().decode(wavBytes.subarray(0, 4)), 'RIFF');
    const decodedWav = decodeWavPcm(wavBytes);
    assert.equal(decodedWav.sampleRate, 44100);
    assert.equal(decodedWav.samples[0].length, 4410);

    // 6. PDF: Images to PDF, Text to PDF, Text extraction, Metadata stripping, Page rotation & merge
    const imgPdf = await imagesToPdf([sampleRgba], { stripMetadata: true, rotateDegrees: 90 });
    assert.equal(new TextDecoder().decode(imgPdf.subarray(0, 5)), '%PDF-');

    const docPdf = textToPdf('confidential project notes line 1\nsecond line here', {
      title: 'AuthorSecret',
      stripMetadata: false,
    });
    const extractedText = await extractPdfText(docPdf);
    assert.ok(extractedText.includes('confidential project notes line 1'));

    const cleanedPdf = await transformPdf(docPdf, {
      stripMetadata: true,
      rotateDegrees: 180,
    });
    const cleanedPdfStr = new TextDecoder('latin1').decode(cleanedPdf);
    assert.equal(cleanedPdfStr.includes('AuthorSecret'), false);
    assert.ok(cleanedPdfStr.includes('/Rotate 180'));

    const mergedPdf = await mergePdfs([docPdf, imgPdf], { stripMetadata: true });
    assert.equal(new TextDecoder().decode(mergedPdf.subarray(0, 5)), '%PDF-');

    // 7. Documents: Markdown <-> HTML <-> TXT & DOCX -> Markdown/HTML/PDF
    const htmlFromMd = markdownToHtml('# Title\n\nParagraph with **bold** and <script>evil()</script>');
    assert.ok(htmlFromMd.includes('<h1>Title</h1>'));
    assert.ok(htmlFromMd.includes('<strong>bold</strong>'));
    assert.equal(htmlFromMd.includes('<script>'), false);
    const mdFromHtml = htmlToMarkdown(htmlFromMd);
    assert.ok(mdFromHtml.includes('# Title'));

    const fakeDocxZip = await createZipArchive([
      {
        path: 'word/document.xml',
        data: new TextEncoder().encode(
          '<w:document><w:body><w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Docx Header</w:t></w:r></w:p><w:p><w:r><w:b/><w:t>Body text</w:t></w:r></w:p></w:body></w:document>'
        ),
      },
    ]);
    const docxMd = await docxBytesToMarkdown(fakeDocxZip);
    assert.ok(docxMd.includes('# Docx Header'));
    assert.ok(docxMd.includes('**Body text**'));

    // 8. Data Formats: JSON <-> YAML <-> TOML <-> CSV <-> TSV <-> XML
    const sampleJson = JSON.stringify([
      { name: 'alice', score: 42, active: true },
      { name: 'bob', score: 99, active: false },
    ]);
    const asYaml = convertDataFormatText(sampleJson, 'json', 'yaml');
    const backFromYaml = JSON.parse(convertDataFormatText(asYaml, 'yaml', 'json'));
    assert.equal(backFromYaml[0].name, 'alice');
    assert.equal(backFromYaml[1].score, 99);

    const asToml = convertDataFormatText(sampleJson, 'json', 'toml');
    const backFromToml = JSON.parse(convertDataFormatText(asToml, 'toml', 'json'));
    assert.equal(backFromToml.items[0].name, 'alice');

    const asCsv = convertDataFormatText(sampleJson, 'json', 'csv');
    const backFromCsv = JSON.parse(convertDataFormatText(asCsv, 'csv', 'json'));
    assert.equal(backFromCsv[1].name, 'bob');
    assert.equal(backFromCsv[1].score, 99);

    const asTsv = convertDataFormatText(sampleJson, 'json', 'tsv');
    const backFromTsv = JSON.parse(convertDataFormatText(asTsv, 'tsv', 'json'));
    assert.equal(backFromTsv[0].active, true);

    const asXml = convertDataFormatText(sampleJson, 'json', 'xml');
    const backFromXml = JSON.parse(convertDataFormatText(asXml, 'xml', 'json'));
    assert.equal(backFromXml.item[0].name, 'alice');

    // 9. Archives: ZIP, TAR, TAR.GZ inspect, extract, repackage
    const archiveInput = [
      { path: 'hello.txt', data: new TextEncoder().encode('hello archive world') },
      { path: 'sub/data.json', data: new TextEncoder().encode('{"ok":true}') },
    ];
    const zipArchive = await createZipArchive(archiveInput);
    const zipEntries = await extractZipEntries(zipArchive);
    assert.equal(zipEntries.length, 2);
    assert.equal(new TextDecoder().decode(zipEntries[0].data), 'hello archive world');

    const tarArchive = createTarArchive(archiveInput);
    const tarEntries = extractTarEntries(tarArchive);
    assert.equal(tarEntries.length, 2);
    assert.equal(tarEntries[1].path, 'sub/data.json');

    const tgzArchive = await createTarGzArchive(archiveInput);
    const inspected = await inspectArchiveBytes(tgzArchive, 'bundle.tar.gz');
    assert.equal(inspected.length, 2);
    assert.equal(inspected[0].path, 'hello.txt');
    assert.equal(inspected[0].sha256.length, 64);

    // 10. Subtitles: SRT <-> VTT & ASS -> SRT/VTT with time-shift offset
    const sampleSrt = '1\n00:00:01,000 --> 00:00:03,500\nfirst caption line\n';
    const shiftedVtt = convertSubtitlesText(sampleSrt, 'srt', 'vtt', 1500);
    assert.ok(shiftedVtt.startsWith('WEBVTT'));
    assert.ok(shiftedVtt.includes('00:00:02.500 --> 00:00:05.000'));

    const sampleAss =
      '[Script Info]\nTitle: Test\n[Events]\nDialogue: 0,0:00:10.00,0:00:12.50,Default,,0,0,0,,{\\b1}Hello ASS\\NLine 2{\\b0}\n';
    const srtFromAss = convertSubtitlesText(sampleAss, 'ass', 'srt', -2000);
    assert.ok(srtFromAss.includes('00:00:08,000 --> 00:00:10,500'));
    assert.ok(srtFromAss.includes('Hello ASS\nLine 2'));

    // 11. Hashes & Encoding via unified worker entrypoint
    const payloadBytes = new TextEncoder().encode('w8n converter verification payload');
    for (const target of ['sha256', 'sha512', 'blake3', 'base64', 'hex'] as const) {
      const res = await runConverterJobInWorker(
        payloadBytes,
        'sample.bin',
        'application/octet-stream',
        { targetFormat: target }
      );
      assert.ok(res.bytes.byteLength > 0);
      assert.equal(res.textPreview, computeHashOrEncoding(payloadBytes, target));
    }
  });
});
