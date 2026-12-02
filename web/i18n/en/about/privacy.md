<!-- SPDX-License-Identifier: CC-BY-NC-SA-4.0 -->
<script lang="ts">
    import env from "$lib/env";
    import { t } from "$lib/i18n/translations";

    import SectionHeading from "$components/misc/SectionHeading.svelte";
</script>

<section id="general">
<SectionHeading
    title={$t("about.heading.general")}
    sectionId="general"
/>

w8n is operated by {env.COMPANY_NAME}. our privacy policy is simple: we do not require accounts, we do not run analytics or ad trackers, and we minimize what touches our servers.
</section>

<section id="local">
<SectionHeading
    title={$t("about.heading.local")}
    sectionId="local"
/>

tools that use on-device processing (convert, qr maker, key gen, voice memo, screen rec, and local whiteboard exporting) run inside your browser and never upload your files anywhere.
</section>

<section id="saving">
<SectionHeading
    title={$t("about.heading.saving")}
    sectionId="saving"
/>

when you create a warp share, ghost note, or text drop, your browser locks the content locally before uploading the ciphertext blob. each item is stored only until its chosen expiry window (1 hour, 1 day, 4 days, or 7 days) or until its first read when burn-after-reading is enabled.

once expired or burned, the stored ciphertext and metadata are permanently deleted.
</section>

<section id="encryption">
<SectionHeading
    title={$t("about.heading.encryption")}
    sectionId="encryption"
/>

keys are generated in your browser using the standard Web Crypto API and placed in the URL fragment (`#key=...`). browsers do not send URL fragments in HTTP requests, so our servers only receive ciphertext.
</section>

<section id="security">
<SectionHeading
    title={$t("about.heading.security")}
    sectionId="security"
/>

we rely on our infrastructure providers for network routing, TLS termination, and transient storage of expiring ciphertext blobs. you can wipe all local browser storage at any time from settings.

for privacy questions or requests, contact {env.COMPANY_NAME} at {env.COMPANY_EMAIL}.
</section>
