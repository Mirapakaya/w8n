import net, { type Server as NetServer, type Socket as NetSocket } from 'node:net';
import xss from 'xss';
import {
  XWING_PUBLIC_KEY_BYTES,
  base64UrlToBytes,
  bytesToBase64Url,
  roundTimestampToMinute,
  sealEnvelopeXWingV1,
} from '@w8n/core';
import { env } from '../config/env.js';
import { EphemeralHmacRateLimiter } from '../middleware/rateLimit.js';
import { randomCode } from '../utils/http.js';

export interface SealedBurnerMailItem {
  id: string;
  sealedEnvelopeB64: string;
  receivedAt: number;
}

export interface UnsealedBurnerMailPayload {
  id: string;
  from: { address: string; name: string };
  to: string;
  subject: string;
  text: string;
  receivedAt: number;
}

export interface RecipientMailboxTarget {
  sessionRef: string;
  address: string;
  handle: string;
  xwingPublicKeyB64: string;
}

export interface InboundSmtpCallbacks {
  resolveRecipient: (addressOrHandle: string) => RecipientMailboxTarget | null;
  deliverSealedMessage: (
    sessionRef: string,
    item: SealedBurnerMailItem
  ) => boolean;
}

export interface InboundSmtpServerOptions {
  mailDomain?: string;
  maxMessageBytes?: number;
  idleTimeoutMs?: number;
  rateLimiter?: EphemeralHmacRateLimiter;
  callbacks: InboundSmtpCallbacks;
}

const DEFAULT_IDLE_TIMEOUT_MS = 30_000;
const MAX_RECIPIENTS_PER_MESSAGE = 5;
const MAX_PLAIN_TEXT_CHARS = 16_384;

const defaultSmtpRateLimiter = new EphemeralHmacRateLimiter({
  scope: 'inbound_smtp',
  windowMs: 60_000,
  maxRequests: 30,
  secret: env.HMAC_RATE_LIMIT_SECRET,
});

function decodeRfc2047Word(input: string): string {
  return input.replace(
    /=\?([A-Za-z0-9_-]+)\?([BbQq])\?([^?]*)\?=/g,
    (_full, _charset: string, encoding: string, data: string) => {
      try {
        if (encoding.toUpperCase() === 'B') {
          return Buffer.from(data, 'base64').toString('utf8');
        }
        const qNormalized = data.replace(/_/g, ' ').replace(/=([0-9A-Fa-f]{2})/g, (_m, hex: string) =>
          String.fromCharCode(parseInt(hex, 16))
        );
        return Buffer.from(qNormalized, 'binary').toString('utf8');
      } catch {
        return data;
      }
    }
  );
}

function decodeQuotedPrintable(input: string): string {
  const softJoined = input.replace(/=\r?\n/g, '');
  const bytes: number[] = [];
  for (let i = 0; i < softJoined.length; i++) {
    if (
      softJoined[i] === '=' &&
      i + 2 < softJoined.length &&
      /^[0-9A-Fa-f]{2}$/.test(softJoined.slice(i + 1, i + 3))
    ) {
      bytes.push(parseInt(softJoined.slice(i + 1, i + 3), 16));
      i += 2;
    } else {
      bytes.push(softJoined.charCodeAt(i) & 0xff);
    }
  }
  return Buffer.from(bytes).toString('utf8');
}

function decodeTransferEncoding(body: string, transferEncoding: string): string {
  const enc = transferEncoding.trim().toLowerCase();
  if (enc === 'base64') {
    try {
      const cleaned = body.replace(/[^A-Za-z0-9+/=]/g, '');
      return Buffer.from(cleaned, 'base64').toString('utf8');
    } catch {
      return '';
    }
  }
  if (enc === 'quoted-printable') {
    return decodeQuotedPrintable(body);
  }
  return body;
}

function stripHtmlToPlainText(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");
}

function parseHeaderBlock(rawHeaders: string): Map<string, string> {
  const unfolded = rawHeaders.replace(/\r?\n[ \t]+/g, ' ');
  const headers = new Map<string, string>();
  for (const line of unfolded.split(/\r?\n/)) {
    const colonIdx = line.indexOf(':');
    if (colonIdx <= 0) continue;
    const key = line.slice(0, colonIdx).trim().toLowerCase();
    const val = line.slice(colonIdx + 1).trim();
    if (!headers.has(key)) {
      headers.set(key, val);
    }
  }
  return headers;
}

function extractBodyText(
  rawBody: string,
  contentType: string,
  transferEncoding: string
): string {
  const ctLower = contentType.toLowerCase();
  const boundaryMatch = contentType.match(/boundary=(?:"([^"]+)"|([^;\s]+))/i);

  if (ctLower.startsWith('multipart/') && boundaryMatch) {
    const boundary = boundaryMatch[1] || boundaryMatch[2];
    const delimiter = `--${boundary}`;
    const segments = rawBody.split(delimiter);
    let htmlFallback = '';

    for (let i = 1; i < segments.length; i++) {
      const seg = segments[i];
      if (seg.startsWith('--')) break;
      const trimmedSeg = seg.replace(/^\r?\n/, '');
      const splitMatch = trimmedSeg.match(/\r?\n\r?\n/);
      if (!splitMatch || splitMatch.index === undefined) continue;

      const partHeaderStr = trimmedSeg.slice(0, splitMatch.index);
      const partBodyStr = trimmedSeg
        .slice(splitMatch.index + splitMatch[0].length)
        .replace(/\r?\n$/, '');
      const partHeaders = parseHeaderBlock(partHeaderStr);
      const partCt = (partHeaders.get('content-type') || 'text/plain').toLowerCase();
      const partDisp = (partHeaders.get('content-disposition') || '').toLowerCase();
      const partTe = partHeaders.get('content-transfer-encoding') || '7bit';

      if (partDisp.includes('attachment')) {
        continue;
      }
      if (partCt.startsWith('multipart/')) {
        const nested = extractBodyText(partBodyStr, partHeaders.get('content-type') || '', partTe);
        if (nested) return nested;
      } else if (partCt.startsWith('text/plain')) {
        return decodeTransferEncoding(partBodyStr, partTe);
      } else if (partCt.startsWith('text/html') && !htmlFallback) {
        htmlFallback = stripHtmlToPlainText(decodeTransferEncoding(partBodyStr, partTe));
      }
    }
    return htmlFallback;
  }

  const decoded = decodeTransferEncoding(rawBody, transferEncoding);
  if (ctLower.startsWith('text/html')) {
    return stripHtmlToPlainText(decoded);
  }
  return decoded;
}

function parseFromHeader(
  rawFrom: string,
  envelopeFrom: string
): { address: string; name: string } {
  const decoded = decodeRfc2047Word(rawFrom || envelopeFrom || 'unknown@sender.invalid').trim();
  const angleMatch = decoded.match(/^(.*?)<([^>]+)>$/);
  if (angleMatch) {
    const rawName = angleMatch[1].trim().replace(/^["']|["']$/g, '');
    const addr = angleMatch[2].trim().slice(0, 160);
    return {
      address: addr || envelopeFrom || 'unknown@sender.invalid',
      name: (rawName || addr.split('@')[0] || 'sender').slice(0, 120),
    };
  }
  const cleanAddr = decoded.replace(/[<>]/g, '').trim().slice(0, 160);
  return {
    address: cleanAddr || 'unknown@sender.invalid',
    name: (cleanAddr.split('@')[0] || 'sender').slice(0, 120),
  };
}

export function parseRfc5322Message(
  rawData: string,
  envelopeFrom: string
): {
  from: { address: string; name: string };
  subject: string;
  text: string;
} {
  const splitMatch = rawData.match(/\r?\n\r?\n/);
  let headerBlock = '';
  let bodyBlock = rawData;

  if (splitMatch && splitMatch.index !== undefined) {
    headerBlock = rawData.slice(0, splitMatch.index);
    bodyBlock = rawData.slice(splitMatch.index + splitMatch[0].length);
  }

  const headers = parseHeaderBlock(headerBlock);
  const from = parseFromHeader(headers.get('from') || '', envelopeFrom);
  const rawSubject = decodeRfc2047Word(headers.get('subject') || '(no subject)').trim();
  const subject = xss(rawSubject.replace(/[\x00-\x1f\x7f]/g, ' '))
    .trim()
    .slice(0, 200) || '(no subject)';

  const contentType = headers.get('content-type') || 'text/plain; charset=utf-8';
  const transferEncoding = headers.get('content-transfer-encoding') || '7bit';
  const extractedText = extractBodyText(bodyBlock, contentType, transferEncoding);

  const sanitizedText = xss(
    extractedText
      .replace(/\r\n/g, '\n')
      .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, '')
  )
    .trim()
    .slice(0, MAX_PLAIN_TEXT_CHARS);

  return {
    from,
    subject,
    text: sanitizedText || '(empty message body)',
  };
}

export function sealInboundMessageToRecipient(
  payload: UnsealedBurnerMailPayload,
  xwingPublicKeyB64: string
): SealedBurnerMailItem {
  const pubKeyBytes = base64UrlToBytes(xwingPublicKeyB64);
  if (pubKeyBytes.byteLength !== XWING_PUBLIC_KEY_BYTES) {
    throw new Error(
      `Invalid recipient X-Wing public key length: expected ${XWING_PUBLIC_KEY_BYTES} bytes`
    );
  }

  const plainBytes = new TextEncoder().encode(JSON.stringify(payload));
  try {
    const sealedBytes = sealEnvelopeXWingV1(plainBytes, pubKeyBytes);
    return {
      id: payload.id,
      sealedEnvelopeB64: bytesToBase64Url(sealedBytes),
      receivedAt: payload.receivedAt,
    };
  } finally {
    // Zeroize plaintext buffer immediately after sealing to recipient's X-Wing public key
    plainBytes.fill(0);
  }
}

function extractAddressFromSmtpArg(arg: string): string {
  const angle = arg.match(/<([^>]*)>/);
  if (angle) {
    return angle[1].trim().toLowerCase();
  }
  const colonIdx = arg.indexOf(':');
  const afterColon = colonIdx >= 0 ? arg.slice(colonIdx + 1) : arg;
  return afterColon.trim().split(/\s+/)[0].replace(/[<>]/g, '').toLowerCase();
}

export function createInboundSmtpServer(
  options: InboundSmtpServerOptions
): NetServer {
  const mailDomain = (options.mailDomain || env.MAIL_DOMAIN || 'mail.w8n.pw').toLowerCase();
  const maxBytes = options.maxMessageBytes || env.SMTP_MAX_BYTES || 256 * 1024;
  const idleTimeoutMs = options.idleTimeoutMs || DEFAULT_IDLE_TIMEOUT_MS;
  const limiter = options.rateLimiter || defaultSmtpRateLimiter;
  const { resolveRecipient, deliverSealedMessage } = options.callbacks;

  const server = net.createServer((socket: NetSocket) => {
    socket.setTimeout(idleTimeoutMs);

    const remoteIp = socket.remoteAddress || '127.0.0.1';
    const rateCheck = limiter.consume(remoteIp);
    if (!rateCheck.allowed) {
      socket.write('421 4.7.0 Rate limit exceeded, try again later\r\n');
      socket.destroy();
      return;
    }

    let inDataMode = false;
    let mailFrom = '';
    let recipients: RecipientMailboxTarget[] = [];
    let lineBuffer = '';
    let dataLines: string[] = [];
    let dataBytes = 0;
    let sizeOverflow = false;

    const sendLine = (line: string): void => {
      if (!socket.destroyed && socket.writable) {
        socket.write(`${line}\r\n`);
      }
    };

    const resetTransaction = (): void => {
      inDataMode = false;
      mailFrom = '';
      recipients = [];
      dataLines = [];
      dataBytes = 0;
      sizeOverflow = false;
    };

    sendLine(`220 ${mailDomain} ESMTP w8n inbound`);

    socket.on('timeout', () => {
      sendLine('421 4.4.2 Idle connection timeout');
      socket.destroy();
    });

    socket.on('error', () => {
      socket.destroy();
    });

    socket.on('data', (chunk: Buffer) => {
      lineBuffer += chunk.toString('utf8');

      if (!inDataMode && lineBuffer.length > 16_384) {
        sendLine('500 5.5.2 Command line too long');
        socket.destroy();
        return;
      }

      let newlineIdx = lineBuffer.indexOf('\n');
      while (newlineIdx !== -1) {
        const rawLine = lineBuffer.slice(0, newlineIdx).replace(/\r$/, '');
        lineBuffer = lineBuffer.slice(newlineIdx + 1);

        if (inDataMode) {
          if (rawLine === '.') {
            inDataMode = false;
            if (sizeOverflow) {
              resetTransaction();
              sendLine('552 5.3.4 Message size exceeds fixed maximum message size');
            } else {
              const fullRawMessage = dataLines.join('\r\n');
              dataLines = [];
              dataBytes = 0;

              try {
                const parsed = parseRfc5322Message(fullRawMessage, mailFrom);
                const receivedAt = roundTimestampToMinute(Date.now());
                let deliveredCount = 0;

                for (const target of recipients) {
                  const msgId = `msg-${randomCode(10).toLowerCase()}`;
                  const sealedItem = sealInboundMessageToRecipient(
                    {
                      id: msgId,
                      from: parsed.from,
                      to: target.address,
                      subject: parsed.subject,
                      text: parsed.text,
                      receivedAt,
                    },
                    target.xwingPublicKeyB64
                  );
                  if (deliverSealedMessage(target.sessionRef, sealedItem)) {
                    deliveredCount += 1;
                  }
                }

                resetTransaction();
                if (deliveredCount > 0) {
                  sendLine('250 2.0.0 OK: sealed');
                } else {
                  sendLine('550 5.1.1 No active recipient mailbox');
                }
              } catch {
                resetTransaction();
                sendLine('451 4.3.0 Temporary message processing failure');
              }
            }
          } else {
            const unstuffed = rawLine.startsWith('..') ? rawLine.slice(1) : rawLine;
            dataBytes += Buffer.byteLength(unstuffed, 'utf8') + 2;
            if (dataBytes > maxBytes) {
              sizeOverflow = true;
              dataLines = [];
            } else if (!sizeOverflow) {
              dataLines.push(unstuffed);
            }
          }
        } else {
          const trimmed = rawLine.trim();
          const upper = trimmed.toUpperCase();

          if (upper.startsWith('EHLO') || upper.startsWith('HELO')) {
            resetTransaction();
            sendLine(`250-${mailDomain}`);
            sendLine(`250-SIZE ${maxBytes}`);
            sendLine('250-8BITMIME');
            sendLine('250 OK');
          } else if (upper.startsWith('MAIL FROM:')) {
            resetTransaction();
            const sizeParamMatch = trimmed.match(/\bSIZE=(\d+)/i);
            if (sizeParamMatch && Number(sizeParamMatch[1]) > maxBytes) {
              sendLine('552 5.3.4 Message size exceeds fixed maximum message size');
            } else {
              mailFrom = extractAddressFromSmtpArg(trimmed.slice(10));
              sendLine('250 2.1.0 OK');
            }
          } else if (upper.startsWith('RCPT TO:')) {
            if (recipients.length >= MAX_RECIPIENTS_PER_MESSAGE) {
              sendLine('452 4.5.3 Too many recipients');
            } else {
              const rcptAddr = extractAddressFromSmtpArg(trimmed.slice(8));
              const target = resolveRecipient(rcptAddr);
              if (!target) {
                sendLine('550 5.1.1 No such recipient');
              } else {
                if (!recipients.some((r) => r.sessionRef === target.sessionRef)) {
                  recipients.push(target);
                }
                sendLine('250 2.1.5 OK');
              }
            }
          } else if (upper === 'DATA') {
            if (recipients.length === 0) {
              sendLine('503 5.5.1 Need RCPT TO before DATA');
            } else {
              inDataMode = true;
              dataLines = [];
              dataBytes = 0;
              sizeOverflow = false;
              sendLine('354 End data with <CR><LF>.<CR><LF>');
            }
          } else if (upper === 'RSET') {
            resetTransaction();
            sendLine('250 2.0.0 OK');
          } else if (upper === 'NOOP') {
            sendLine('250 2.0.0 OK');
          } else if (upper === 'QUIT') {
            sendLine('221 2.0.0 Bye');
            socket.end();
            return;
          } else if (upper.length > 0) {
            sendLine('502 5.5.1 Command not implemented');
          }
        }

        newlineIdx = lineBuffer.indexOf('\n');
      }
    });
  });

  return server;
}
