// SPDX-License-Identifier: MIT
/**
 * @w8n/core/worker — Dedicated Web Worker for off-thread X-Wing KEM,
 * XChaCha20-Poly1305 AEAD, STREAM chunked encryption, Argon2id KDF,
 * WebRTC Encoded Transform (RTCRtpScriptTransform) media frame encryption,
 * and Proof-of-Work.
 */

import {
  createSecretKeyString,
  encryptStringWithKey,
  decryptStringWithKey,
  encryptBytesWithKey,
  decryptBytesStreamV1WithMeta,
  encryptWithPassphrase,
  decryptWithPassphrase,
  xwingKeygen,
  sealEnvelopeXWingV1,
  openEnvelopeXWingV1,
  encryptMeetFrameV1,
  decryptMeetFrameV1,
  solveProofOfWork,
  bytesToBase64Url,
  base64UrlToBytes,
  type Argon2idParams,
  type StreamMetadataHeader,
} from './index.js';

export type CryptoWorkerRequest =
  | { id: number; op: 'pow'; token: string; difficulty: number }
  | { id: number; op: 'keygenSymmetric' }
  | { id: number; op: 'encryptText'; plaintext: string; keyB64Url: string }
  | { id: number; op: 'decryptText'; ciphertextB64: string; ivB64?: string | null; keyB64Url: string }
  | {
      id: number;
      op: 'encryptStream';
      plainBytes: Uint8Array;
      keyB64Url: string;
      metadata?: Partial<StreamMetadataHeader>;
    }
  | { id: number; op: 'decryptStream'; ciphertextBytes: Uint8Array; keyB64Url: string }
  | {
      id: number;
      op: 'encryptPassphrase';
      plaintext: string;
      passphrase: string;
      saltContext: string;
      argonParams?: Argon2idParams;
    }
  | {
      id: number;
      op: 'decryptPassphrase';
      ciphertextB64: string;
      ivB64: string;
      passphrase: string;
      saltContext: string;
    }
  | { id: number; op: 'xwingKeygen' }
  | { id: number; op: 'xwingSeal'; plainBytes: Uint8Array; publicKeyB64: string }
  | { id: number; op: 'xwingOpen'; envelopeBytes: Uint8Array; secretKeyB64: string }
  | { id: number; op: 'setMeetMediaKey'; keySlot: string; mediaKeyB64: string };

export type CryptoWorkerResponse =
  | { id: number; ok: true; result: unknown }
  | { id: number; ok: false; error: string };

const meetMediaKeySlots = new Map<string, Uint8Array>();

const workerScope = globalThis as unknown as {
  onmessage?: ((ev: MessageEvent<CryptoWorkerRequest>) => void) | null;
  onrtctransform?: ((ev: {
    transformer: {
      readable: ReadableStream<{ data: ArrayBuffer }>;
      writable: WritableStream<{ data: ArrayBuffer }>;
      options?: {
        direction?: 'encrypt' | 'decrypt';
        keySlot?: string;
        mediaKeyB64?: string;
        unencryptedHeaderBytes?: number;
      };
    };
  }) => void) | null;
  postMessage?: (message: CryptoWorkerResponse, transfer?: Transferable[]) => void;
};

if (typeof workerScope.postMessage === 'function') {
  workerScope.onrtctransform = (event) => {
    const transformer = event.transformer;
    const opts = transformer?.options || {};
    const direction = opts.direction === 'decrypt' ? 'decrypt' : 'encrypt';
    const keySlot = String(opts.keySlot || 'default');
    const hdrBytes = typeof opts.unencryptedHeaderBytes === 'number' ? opts.unencryptedHeaderBytes : 1;

    if (typeof opts.mediaKeyB64 === 'string' && opts.mediaKeyB64.length >= 32) {
      try {
        meetMediaKeySlots.set(keySlot, base64UrlToBytes(opts.mediaKeyB64));
      } catch {
        // Ignore invalid initial key
      }
    }

    const transform = new TransformStream<{ data: ArrayBuffer }, { data: ArrayBuffer }>({
      transform(encodedFrame, controller) {
        const key = meetMediaKeySlots.get(keySlot);
        if (!key || key.byteLength !== 32) return;
        try {
          const input = new Uint8Array(encodedFrame.data);
          if (input.byteLength === 0) return;
          const output =
            direction === 'encrypt'
              ? encryptMeetFrameV1(input, key, hdrBytes)
              : decryptMeetFrameV1(input, key);
          encodedFrame.data = output.buffer.slice(
            output.byteOffset,
            output.byteOffset + output.byteLength
          ) as ArrayBuffer;
          controller.enqueue(encodedFrame);
        } catch {
          // Drop unauthenticated frame
        }
      },
    });

    transformer.readable.pipeThrough(transform).pipeTo(transformer.writable).catch(() => {});
  };

  workerScope.onmessage = async (ev: MessageEvent<CryptoWorkerRequest>) => {
    const msg = ev.data;
    if (!msg || typeof msg.id !== 'number') return;

    try {
      switch (msg.op) {
        case 'pow': {
          const solution = await solveProofOfWork(msg.token, msg.difficulty);
          workerScope.postMessage!({ id: msg.id, ok: true, result: solution });
          break;
        }
        case 'keygenSymmetric': {
          const key = await createSecretKeyString();
          workerScope.postMessage!({ id: msg.id, ok: true, result: key });
          break;
        }
        case 'encryptText': {
          const res = await encryptStringWithKey(msg.plaintext, msg.keyB64Url);
          workerScope.postMessage!({ id: msg.id, ok: true, result: res });
          break;
        }
        case 'decryptText': {
          const res = await decryptStringWithKey(msg.ciphertextB64, msg.ivB64, msg.keyB64Url);
          workerScope.postMessage!({ id: msg.id, ok: true, result: res });
          break;
        }
        case 'encryptStream': {
          const res = await encryptBytesWithKey(msg.plainBytes, msg.keyB64Url, msg.metadata);
          workerScope.postMessage!(
            { id: msg.id, ok: true, result: res },
            [res.ciphertextBytes.buffer]
          );
          break;
        }
        case 'decryptStream': {
          const res = await decryptBytesStreamV1WithMeta(msg.ciphertextBytes, msg.keyB64Url);
          workerScope.postMessage!({ id: msg.id, ok: true, result: res }, [res.bytes.buffer]);
          break;
        }
        case 'encryptPassphrase': {
          const res = await encryptWithPassphrase(
            msg.plaintext,
            msg.passphrase,
            msg.saltContext,
            msg.argonParams
          );
          workerScope.postMessage!({ id: msg.id, ok: true, result: res });
          break;
        }
        case 'decryptPassphrase': {
          const res = await decryptWithPassphrase(
            msg.ciphertextB64,
            msg.ivB64,
            msg.passphrase,
            msg.saltContext
          );
          workerScope.postMessage!({ id: msg.id, ok: true, result: res });
          break;
        }
        case 'xwingKeygen': {
          const kp = xwingKeygen();
          workerScope.postMessage!({
            id: msg.id,
            ok: true,
            result: {
              publicKeyB64: bytesToBase64Url(kp.publicKey),
              secretKeyB64: bytesToBase64Url(kp.secretKey),
            },
          });
          break;
        }
        case 'xwingSeal': {
          const sealed = sealEnvelopeXWingV1(msg.plainBytes, base64UrlToBytes(msg.publicKeyB64));
          workerScope.postMessage!({ id: msg.id, ok: true, result: sealed }, [sealed.buffer]);
          break;
        }
        case 'xwingOpen': {
          const opened = openEnvelopeXWingV1(msg.envelopeBytes, base64UrlToBytes(msg.secretKeyB64));
          workerScope.postMessage!({ id: msg.id, ok: true, result: opened }, [opened.buffer]);
          break;
        }
        case 'setMeetMediaKey': {
          const keyBytes = base64UrlToBytes(msg.mediaKeyB64);
          if (keyBytes.byteLength !== 32) {
            throw new Error('Meet media key must be 32 bytes');
          }
          meetMediaKeySlots.set(msg.keySlot, keyBytes);
          workerScope.postMessage!({ id: msg.id, ok: true, result: true });
          break;
        }
        default:
          throw new Error('Unknown crypto worker operation');
      }
    } catch (err) {
      workerScope.postMessage!({
        id: msg.id,
        ok: false,
        error: err instanceof Error ? err.message : 'crypto worker operation failed',
      });
    }
  };
}
