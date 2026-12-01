import crypto from 'node:crypto';
import net from 'node:net';
import path from 'node:path';

const SAFE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

/**
 * Generates a cryptographically strong capability ID (base64url, 128-bit default).
 */
export function randomId(byteLength = 16): string {
  return crypto.randomBytes(byteLength).toString('base64url');
}

/**
 * Generates an unambiguous uppercase human-readable code using Node CSPRNG.
 */
export function randomCode(length = 8): string {
  const bytes = crypto.randomBytes(length);
  let out = '';
  for (let i = 0; i < length; i++) {
    out += SAFE_ALPHABET[bytes[i] % SAFE_ALPHABET.length];
  }
  return out;
}

/**
 * Sanitizes an untrusted filename, stripping directory traversal and control characters.
 */
export function sanitizeFilename(rawName?: string | null): string {
  if (!rawName || typeof rawName !== 'string') return 'file.bin';
  const base = path.basename(rawName).replace(/[\x00-\x1f\x7f"\\/:*?<>|]/g, '_');
  const trimmed = base.replace(/^\.+/, '').trim();
  return trimmed.slice(0, 180) || 'file.bin';
}

/**
 * Builds an RFC 5987 / RFC 6266 compliant Content-Disposition header value.
 */
export function buildContentDisposition(
  rawFilename: string,
  dispositionType: 'attachment' | 'inline' = 'attachment'
): string {
  const safe = sanitizeFilename(rawFilename);
  const asciiFallback = safe.replace(/[^\x20-\x7E]/g, '_').replace(/["\\]/g, '_');
  const encodedUtf8 = encodeURIComponent(safe).replace(
    /['()*]/g,
    (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`
  );
  return `${dispositionType}; filename="${asciiFallback}"; filename*=UTF-8''${encodedUtf8}`;
}

/**
 * Checks whether an IPv4 or IPv6 literal belongs to loopback, private RFC1918,
 * link-local, CGNAT, multicast, unique-local, or cloud metadata ranges.
 */
export function isPrivateOrReservedIp(ipInput: string): boolean {
  if (!ipInput || typeof ipInput !== 'string') return true;
  const raw = ipInput.trim().replace(/^\[|\]$/g, '').toLowerCase();

  if (raw.startsWith('::ffff:')) {
    const mappedV4 = raw.slice(7);
    if (net.isIPv4(mappedV4)) {
      return isPrivateOrReservedIp(mappedV4);
    }
  }

  const version = net.isIP(raw);
  if (version === 4) {
    const parts = raw.split('.').map(Number);
    if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
      return true;
    }
    const [a, b, c] = parts;
    if (a === 0) return true; // 0.0.0.0/8
    if (a === 10) return true; // 10.0.0.0/8
    if (a === 127) return true; // 127.0.0.0/8 loopback
    if (a === 169 && b === 254) return true; // 169.254.0.0/16 link-local & cloud metadata
    if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
    if (a === 192 && b === 168) return true; // 192.168.0.0/16
    if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
    if (a === 192 && b === 0 && (c === 0 || c === 2)) return true; // IETF / TEST-NET-1
    if (a === 198 && (b === 18 || b === 19)) return true; // Benchmark
    if (a === 198 && b === 51 && c === 100) return true; // TEST-NET-2
    if (a === 203 && b === 0 && c === 113) return true; // TEST-NET-3
    if (a >= 224) return true; // Multicast & Reserved
    return false;
  }

  if (version === 6) {
    if (raw === '::' || raw === '::1') return true;
    if (raw.startsWith('fe8') || raw.startsWith('fe9') || raw.startsWith('fea') || raw.startsWith('feb')) {
      return true; // fe80::/10 link-local
    }
    if (raw.startsWith('fc') || raw.startsWith('fd')) return true; // fc00::/7 unique local
    if (raw.startsWith('ff')) return true; // ff00::/8 multicast
    if (raw.startsWith('2001:db8:')) return true; // documentation
    return false;
  }

  return true;
}

/**
 * Validates that a user-supplied URL uses http/https and does not target localhost,
 * internal domain suffixes, or private/metadata IPv4/IPv6 literals.
 */
export function isSafeUrlSyntax(urlInput: unknown): boolean {
  if (!urlInput || typeof urlInput !== 'string' || urlInput.length > 2048) {
    return false;
  }
  try {
    const parsed = new URL(urlInput);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return false;
    }
    if (parsed.username || parsed.password) {
      return false;
    }
    const host = parsed.hostname.replace(/^\[|\]$/g, '').toLowerCase();
    if (!host) return false;

    if (
      host === 'localhost' ||
      host.endsWith('.localhost') ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      host === 'metadata.google.internal' ||
      host === 'instance-data'
    ) {
      return false;
    }

    if (net.isIP(host) !== 0) {
      return !isPrivateOrReservedIp(host);
    }

    // Block numeric/octal/hex IPv4 obfuscation (e.g. http://2130706433 or http://0x7f000001)
    if (/^[0-9.]+$/.test(host) || /^0x[0-9a-f]+$/i.test(host)) {
      return false;
    }

    return host.includes('.');
  } catch {
    return false;
  }
}
