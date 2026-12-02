<!-- SPDX-License-Identifier: CC-BY-NC-SA-4.0 -->
<script lang="ts">
    import { t } from "$lib/i18n/translations";
    import SettingsCategory from "$components/settings/SettingsCategory.svelte";
</script>

<SettingsCategory sectionId="board" title={$t("tools.page.board")}>
    <div class="subtext">{$t("tools.board.description")}</div>
</SettingsCategory>
