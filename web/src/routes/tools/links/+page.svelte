<!-- SPDX-License-Identifier: CC-BY-NC-SA-4.0 -->
<script lang="ts">
    import { t } from "$lib/i18n/translations";
    import SettingsCategory from "$components/settings/SettingsCategory.svelte";
</script>

<SettingsCategory sectionId="links" title={$t("tools.page.links")}>
    <div class="subtext">{$t("tools.links.description")}</div>
</SettingsCategory>
