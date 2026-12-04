# w8n Cryptographic Architecture & Threat Model

Operated by **Phireox Technologies Pvt Ltd** (`https://w8n.pw`).

## 1. Cryptographic Primitives & Audited Libraries

All cryptographic operations in `@w8n/core` are implemented using pinned `@noble/*` libraries:

- **`@noble/post-quantum` (`0.7.1`)**: NIST FIPS 203 (`ML-KEM-768`), FIPS 204 (`ML-DSA`), and IETF `draft-connolly-cfrg-xwing-kem` (`ml_kem768_x25519`). Self-audited by Paul Miller (April 2026) and verified against NIST ACVP, Wycheproof, and IETF X-Wing known-answer test vectors.
- **`@noble/curves` (`2.4.0`)**: `X25519` and `Ed25519` (RFC 7748 / RFC 8032). Independently audited by Trail of Bits (August 2026 at v2.3.0; February 2023 at v0.7.3), Cure53 (September 2024 at v1.6.0), and Kudelski Security (September 2023 at v1.2.0).
- **`@noble/ciphers` (`2.4.0`)**: `XChaCha20-Poly1305` (256-bit keys, 192-bit random nonces). Independently audited by Cure53 (September 2024 at v1.0.0).
- **`@noble/hashes` (`2.4.0`)**: `SHA-256`, `SHA3-256`, `SHAKE256`, `HKDF-SHA-256`, `HMAC-SHA-256`, and `Argon2id` (RFC 9106). Independently audited by Cure53 (January 2022 at v1.0.0) with April 2026 self-audits and RFC 9106 KAT verification for Argon2id.

### Hybrid Post-Quantum Key Encapsulation (X-Wing)

- **Construction**: `X-Wing` (`ML-KEM-768` + `X25519` hybrid KEM, `draft-connolly-cfrg-xwing-kem`).
- **Key Sizes**: 1,216-byte public key (`1,184 B` ML-KEM-768 public key + `32 B` X25519 public key), 32-byte seed, 1,120-byte ciphertext (`1,088 B` ML-KEM-768 ciphertext + `32 B` X25519 ephemeral public key), 32-byte shared secret.
- **Combiner**: `SHA3-256` over both component shared secrets, ciphertexts, public keys, and the X-Wing domain label `\.//^\`.
- **Hybrid Security Guarantee**: An adversary must break **both** `ML-KEM-768` (module-lattice learning with errors) **and** `X25519` (elliptic-curve Diffie-Hellman) to recover the encapsulated key.

### Authenticated Encryption & Versioned Envelopes (`0x01`)

- Every encrypted payload starts with version byte `0x01` (`X-Wing` / `XChaCha20-Poly1305` / `HKDF-SHA-256`). Unknown version bytes are rejected before decryption.
- **Envelope Mode `0x01` (Symmetric AEAD)**: 256-bit secret key carried in the URL `#fragment` (never transmitted in HTTP requests), subkey derived via `HKDF-SHA-256` with domain label `w8n/v1/envelope-aead`, encrypted with `XChaCha20-Poly1305` using a 24-byte CSPRNG nonce and authenticated header AAD. When a user supplies a passphrase, the key is derived in a dedicated Web Worker using `Argon2id` (`m = 64 MiB`, `t = 3`, `p = 1`) with a 16-byte random salt.
- **Envelope Mode `0x02` (X-Wing Sealed Envelope)**: Encapsulates a fresh 256-bit shared secret to the recipient's 1,216-byte `X-Wing` public key, derives an `XChaCha20-Poly1305` subkey via `HKDF-SHA-256` (`w8n/v1/xwing-seal-aead`), and authenticates the full 1,147-byte header as AAD.
- **Envelope Mode `0x03` (Authenticated STREAM Chunked AEAD)**: Splits large files, voice memos, and screen recordings into `1 MiB` (`1,048,576 B`) chunks.
  - Each stream generates a 19-byte random stream prefix and derives distinct `w8n/v1/stream-header` and `w8n/v1/stream-chunk` subkeys via `HKDF-SHA-256`.
  - The original filename, MIME type, byte length, and minute-rounded timestamp are encrypted inside the STREAM metadata header; the server stores only opaque ciphertext (`ciphertext.bin`, `application/octet-stream`).
  - Each chunk uses a 24-byte nonce (`19 B stream prefix || 32-bit big-endian chunk counter || 1 B final-chunk flag`) and binds the counter and final-chunk flag in AAD. Truncation, chunk reordering, duplication, or cross-stream splicing fails Poly1305 authentication.
- **Envelope Mode `0x05` (WebRTC Encoded Media Frame AEAD)**: Encrypts each individual audio/video frame in WebRTC Meet via the WebRTC Encoded Transform API (`RTCRtpScriptTransform` / `createEncodedStreams`) using `XChaCha20-Poly1305` with a per-sender 256-bit media key distributed via `X-Wing`.

### Group-Key Handshake & Post-Quantum Hash Ratchet (Chat, Board, Meet)

1. The room link carries a 256-bit pre-shared secret in `#key` (never sent to the server).
2. Each room participant generates an ephemeral `X-Wing` keypair on join (and on any membership change) and authenticates their public key announcement with `HMAC-SHA-256` under `HKDF-SHA-256(roomSecret, "w8n/v1/group-auth")`, preventing the server from substituting public keys.
3. Each participant encapsulates their 256-bit sender chain key (and WebRTC media key) pairwise to each authenticated peer's `X-Wing` public key.
4. Every chat message, whiteboard stroke, or WebRTC signaling packet advances the sender's symmetric hash ratchet (`HKDF-SHA-256` with `w8n/v1/ratchet-msg` and `w8n/v1/ratchet-step`) and immediately zeroizes the previous chain key and message key in memory, providing forward secrecy and post-quantum key establishment.

### Traffic-Analysis Hardening & Storage Security

- **Bucketed Padding**: Before encryption, plaintexts and STREAM metadata headers are padded to fixed size buckets (`256 B`, `1 KiB`, `4 KiB`, `16 KiB`, then `64 KiB` multiples) with a 4-byte big-endian length header and zero-verified padding so ciphertext length does not reveal exact plaintext length.
- **Timestamp Rounding**: Stored `createdAt` and `expiresAt` timestamps are rounded to the nearest minute (`60,000 ms` granularity).
- **SQLite Secure Delete**: `PRAGMA secure_delete = ON` overwrites deleted B-tree pages with zeroes immediately upon burn or TTL expiry, and SQLite database files are restricted to `0600` POSIX permissions.

## 2. Threat Model

### What the server sees

- Request timing and approximate payload size after bucketed padding (`256 B`, `1 KiB`, `4 KiB`, `16 KiB`, or `64 KiB` multiples).
- Ephemerally hashed client IP (`HMAC-SHA-256(dailyRotatingSalt, ip)`) kept only in volatile RAM for rate-limit buckets and Proof-of-Work challenge throttling; raw IP addresses, User-Agent headers, and client fingerprints are never written to disk or logs.
- For inbound Burner Mail only: public SMTP envelope metadata (`RCPT TO`, `MAIL FROM`, sender MTA IP during the SMTP session) and inbound message plaintext for the fraction of a second while the SMTP receiver parses the message, seals it to the browser's `X-Wing` public key (`0x01` mode `0x02`), zeroes out the plaintext buffer, and stores only the sealed envelope (`TTL <= 1 hour`).

### What the server never sees

- Decryption keys or room secrets placed in the URL `#fragment`.
- Plaintext of Warp Share files, Ghost Notes, Text Drops, Trim Link destination URLs, Voice Memos, Screen Clips, Chat messages, Whiteboard strokes/snapshots, or WebRTC Meet audio/video frames.
- Original filenames, MIME types, or exact unpadded byte lengths of STREAM-encrypted files.
- Burner Mail private keys (generated and held exclusively in the user's browser memory) or stored Burner Mail plaintexts after `X-Wing` sealing.

### Browser-Delivery Caveat

Like any web application served over HTTPS, w8n delivers its client-side JavaScript bundle from the origin server (`https://w8n.pw`). While strict Content-Security-Policy nonces, Subresource Integrity, and reproducibly built container images protect against injection in transit, a compromised origin server could serve modified JavaScript to future visitors. Users requiring defense against a compromised origin should verify the published container digest or run the open repository locally.

## 3. Transport TLS & Hybrid Post-Quantum Group (`X25519MLKEM768`)

- The reverse proxy runs `caddy:2.10.0-alpine` (built with Go 1.24+, pinned by image digest in `deploy/oci/compose.prod.yaml`), which enables the hybrid post-quantum TLS 1.3 key exchange group `X25519MLKEM768` (`0x11ec`) by default with modern browsers.
- Note on public edge proxies: if an external public edge sits in front of the origin, that public edge is a separate TLS hop outside our origin control. End-to-end application-layer encryption (`0x01` `X-Wing` + `XChaCha20-Poly1305`) protects all payloads independently of transport TLS hops.
- Runbook verification command against the origin proxy:
  ```bash
  openssl s_client -connect w8n.pw:443 -tls1_3 -groups X25519MLKEM768 </dev/null 2>/dev/null | grep -iE "Server Temp Key|Negotiated TLS1.3 group|X25519MLKEM768"
  ```

## 4. Inbound Burner Mail DNS Configuration (`mail.w8n.pw`)

To route real internet email to the w8n inbound SMTP receiver on `w8n.pw` (`25/tcp` mapped to container port `2525/tcp`):

| Record Type | Host / Name | Value / Target | Priority | TTL |
|---|---|---|---|---|
| `A` | `mail.w8n.pw` | `<w8n-watermelon public IPv4>` (direct DNS-only, not proxied) | — | `300` |
| `MX` | `mail.w8n.pw` | `mail.w8n.pw.` | `10` | `300` |
| `TXT` | `mail.w8n.pw` | `"v=spf1 -all"` (inbound-only; rejects spoofed outbound mail) | — | `3600` |
| `TXT` | `_dmarc.mail.w8n.pw` | `"v=DMARC1; p=reject; sp=reject; adkim=s; aspf=s"` | — | `3600` |
