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

these terms govern your use of w8n (w8n.pw), operated by {env.COMPANY_NAME}. by using w8n, you agree to use the service lawfully and responsibly.
</section>

<section id="saving">
<SectionHeading
    title={$t("about.heading.saving")}
    sectionId="saving"
/>

w8n provides temporary file sharing, notes, ephemeral chat rooms, disposable mail, short links, and local browser utilities on an "as-is" basis. temporary items expire automatically according to the selected timer or burn setting, and {env.COMPANY_NAME} is not liable for data loss or expired shares.
</section>

<section id="responsibility">
<SectionHeading
    title={$t("about.heading.responsibility")}
    sectionId="responsibility"
/>

you are solely responsible for the files, text, and links you share or process through w8n. you must not use w8n to distribute malware, unlawful material, or content that infringes the rights of others.
</section>

<section id="abuse">
<SectionHeading
    title={$t("about.heading.abuse")}
    sectionId="abuse"
/>

to report abuse or legal concerns, contact {env.COMPANY_NAME}:
- support & abuse contact: {env.COMPANY_EMAIL}
- grievance officer: {env.COMPANY_GRIEVANCE}
- address: {env.COMPANY_ADDRESS}

</section>
