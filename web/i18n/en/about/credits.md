<!-- SPDX-License-Identifier: CC-BY-NC-SA-4.0 -->
<script lang="ts">
    import { t } from "$lib/i18n/translations";

    import SectionHeading from "$components/misc/SectionHeading.svelte";
</script>

<section id="licenses">
<SectionHeading
    title={$t("about.heading.licenses")}
    sectionId="licenses"
/>

The w8n web interface is based on cobalt by imput (https://github.com/imputnet/cobalt), licensed CC-BY-NC-SA-4.0. We changed: replaced the cobalt name, logo, and meowbalt mascot with w8n and an original watermelon mascot, removed media-downloader services and social/donate pages, and adapted the interface for w8n's file sharing, ghost notes, ephemeral chat, burner mail, local media/image conversion, and utility tools.

w8n is operated by Phireox Technologies Pvt Ltd. the frontend modifications in `web/` are distributed under the same CC-BY-NC-SA-4.0 license (`web/LICENSE`).

local media remuxing and transcoding workers use `@imput/libav.js-remux-cli` and `@imput/libav.js-encode-cli` (LGPL-2.1, kept as separate dynamically loaded worker and WebAssembly files under `/_libav/`), `@noble/ciphers`, `@noble/curves`, `@noble/hashes`, and `@noble/post-quantum` (MIT), Tabler Icons (MIT), IBM Plex Mono (OFL), Noto Sans Mono (OFL), and Redaction (OFL).
</section>
