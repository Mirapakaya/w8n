# w8n web (`web/`)

SvelteKit static frontend for **w8n** (`https://w8n.pw`), operated by **Phireox Technologies Pvt Ltd**.

## License & Attribution (`CC-BY-NC-SA-4.0`)

Every source file under `web/` is licensed under the **Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License** (`CC-BY-NC-SA-4.0`, full text in [`web/LICENSE`](./LICENSE)) and carries an `SPDX-License-Identifier: CC-BY-NC-SA-4.0` header enforced by `scripts/check-branding.mjs`.

- **Upstream Attribution**: The UI layout, component architecture (`Sidebar`, `PageNav`, `Omnibox`, `Switcher`, `DialogHolder`, settings, i18n, and theme tokens) are adapted from **cobalt** by **imput** (<https://github.com/imputnet/cobalt>), originally licensed under `CC-BY-NC-SA-4.0`.
- **Summary of Modifications by Phireox Technologies Pvt Ltd**:
  - Replaced upstream branding, logos, and mascot with **w8n** and an original watermelon SVG mascot (`web/src/components/misc/Mascot.svelte`).
  - Removed media-downloader endpoints, external social links, and donation pages.
  - Wired client-side WebCrypto encryption (`@w8n/core`), chunked resumable file sharing (`/`), burn-after-read Ghost Notes and Text Drops (`/notes`), URL-fragment encrypted ephemeral rooms (`/chat`), disposable verification inboxes (`/mail`), local WebAssembly/Canvas media & image conversion (`/convert`), and browser utilities (`/tools/*`).

## Clean License Boundary

- `web/**` — **CC-BY-NC-SA-4.0** (see [`web/LICENSE`](./LICENSE) and `/about/credits`).
- `packages/core/**` and `app/server/**` — **MIT License** (original client/server cryptographic, Proof-of-Work, and Express/SQLite backend modules written by **Phireox Technologies Pvt Ltd**).
