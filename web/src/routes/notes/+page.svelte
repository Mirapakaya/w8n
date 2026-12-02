<!-- SPDX-License-Identifier: CC-BY-NC-SA-4.0 -->
<script lang="ts">
    import { t } from "$lib/i18n/translations";
    import Mascot from "$components/misc/Mascot.svelte";
    import BulletExplain from "$components/misc/BulletExplain.svelte";

    import IconNotes from "@tabler/icons-svelte/IconNotes.svelte";
    import IconLock from "@tabler/icons-svelte/IconLock.svelte";
    import IconFlame from "@tabler/icons-svelte/IconFlame.svelte";
</script>

<svelte:head>
    <title>{$t("tabs.notes")} ~ {$t("general.w8n")}</title>
    <meta
        property="og:title"
        content="{$t('tabs.notes')} ~ {$t('general.w8n')}"
    />
</svelte:head>

<div id="notes-page-container" class="center-column-container">
    <main id="notes-main-content" tabindex="-1" data-first-focus>
        <Mascot mood="smile" />

        <div class="explainer">
            <BulletExplain
                title={$t("notes.bullet.purpose.title")}
                description={$t("notes.bullet.purpose.description")}
                icon={IconNotes}
            />
            <BulletExplain
                title={$t("notes.bullet.burn.title")}
                description={$t("notes.bullet.burn.description")}
                icon={IconFlame}
            />
            <BulletExplain
                title={$t("notes.bullet.privacy.title")}
                description={$t("notes.bullet.privacy.description")}
                icon={IconLock}
            />
        </div>
    </main>
</div>

<style>
    #notes-page-container {
        justify-content: unset;
        padding: calc(var(--padding) * 2);
    }

    #notes-main-content {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        max-width: 550px;
        width: 100%;
        gap: calc(var(--padding) * 3);
        margin: auto;
    }

    .explainer {
        display: flex;
        flex-direction: column;
        gap: calc(var(--padding) * 1.5);
    }
</style>
