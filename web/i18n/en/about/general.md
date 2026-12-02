<!-- SPDX-License-Identifier: CC-BY-NC-SA-4.0 -->
<script lang="ts">
    import env from "$lib/env";
    import { t } from "$lib/i18n/translations";

    import SectionHeading from "$components/misc/SectionHeading.svelte";
</script>

<section id="summary">
<SectionHeading
    title={$t("about.heading.summary")}
    sectionId="summary"
/>

w8n (say "watermelon") is a suite of fast, ephemeral utility tools operated by Phireox Technologies Pvt Ltd at w8n.pw. share files, drop burn-after-reading notes, open temporary chat rooms, generate disposable mail addresses, or convert media locally in your browser.

no accounts, ads, trackers, paywalls, or other nonsense. just a clean web app that works anywhere, whenever you need it.
</section>

<section id="privacy-efficiency">
<SectionHeading
    title={$t("about.heading.privacy_efficiency")}
    sectionId="privacy-efficiency"
/>

when you share a file or write a ghost note, your browser locks the payload locally with the Web Crypto API before uploading ciphertext. the unlock key stays in the URL hash after `#` and is never sent to our servers.

for media remuxing, image conversion, QR generation, key generation, voice memos, and screen recording, w8n processes everything directly on your device so your files never leave your browser.
</section>
