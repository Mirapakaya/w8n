<!-- SPDX-License-Identifier: CC-BY-NC-SA-4.0 -->
<script lang="ts">
    import { t } from "$lib/i18n/translations";
    import SettingsCategory from "$components/settings/SettingsCategory.svelte";
</script>

<SettingsCategory sectionId="qr" title={$t("tools.page.qr")}>
    <div class="subtext">{$t("tools.qr.description")}</div>
</SettingsCategory>
