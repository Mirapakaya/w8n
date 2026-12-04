<!-- SPDX-License-Identifier: CC-BY-NC-SA-4.0 -->
<script lang="ts">
    import { t } from "$lib/i18n/translations";

    import SectionHeading from "$components/misc/SectionHeading.svelte";
</script>

<section id="general">
<SectionHeading
    title={$t("about.heading.general")}
    sectionId="general"
/>

w8n is operated by Phireox Technologies Pvt Ltd. we do not use accounts, analytics, or ad trackers, and our tools are designed around post-quantum end-to-end privacy so our servers store and relay only opaque ciphertext.
</section>

<section id="local">
<SectionHeading
    title={$t("about.heading.local")}
    sectionId="local"
/>

tools that use on-device processing (convert, qr maker, key gen, voice memo, screen rec, and local whiteboard exporting) run inside your browser and never upload your files unless you explicitly create an encrypted share link.
</section>

<section id="saving">
<SectionHeading
    title={$t("about.heading.saving")}
    sectionId="saving"
/>

when you create a warp share, ghost note, text drop, or private link, your browser compresses, pads to bucketed sizes (`256 B`, `1 KiB`, `4 KiB`, `16 KiB`, or `64 KiB` multiples), and encrypts the payload in a Web Worker before upload. large files, voice memos, and screen clips use a `1 MiB` chunked STREAM construction that also seals the filename, MIME type, and original size inside the encrypted header.

stored timestamps are rounded to the nearest minute, and every item is permanently deleted once its expiry window (`1h` to `96h`) elapses or immediately upon its first read when burn-after-reading is enabled.
</section>

<section id="encryption">
<SectionHeading
    title={$t("about.heading.encryption")}
    sectionId="encryption"
/>

w8n uses versioned `0x01` envelopes built on:

- **X-Wing** (`ML-KEM-768` + `X25519` hybrid post-quantum key encapsulation with a `SHA3-256` combiner) for sealed burner mail delivery and pairwise room key exchange in chat, board, and meet.
- **XChaCha20-Poly1305** (256-bit keys, 192-bit random nonces) for authenticated encryption of notes, links, STREAM chunks, ratcheted room messages, and WebRTC media frames.
- **HKDF-SHA-256** with distinct `w8n/v1/...` domain labels for subkey derivation and per-message symmetric hash ratcheting, plus **Argon2id** (`64 MiB`, `t = 3`, `p = 1`) when a passphrase is set.

decryption keys live in the URL fragment (`#...`), which browsers never send in HTTP requests.
</section>

<section id="security">
<SectionHeading
    title={$t("about.heading.security")}
    sectionId="security"
/>

**what the server sees:** request timing, approximate padded bucket size, an ephemerally hashed IP (`HMAC-SHA-256` with a daily rotated in-memory secret) used only in RAM for rate limiting, and public SMTP envelope metadata while sealing inbound burner mail to your browser's `X-Wing` public key.

**what the server never sees:** your `#fragment` keys, plaintexts, original filenames, link destinations, burner mail private keys, or chat, board, and meet contents.

**browser-delivery caveat:** because your browser loads application JavaScript from our server over HTTPS, a compromised server could serve altered code to future visitors. you can wipe all local browser storage at any time from settings or self-host the open source image.

for privacy questions or requests, contact Phireox Technologies Pvt Ltd at contact@w8n.pw.
</section>
