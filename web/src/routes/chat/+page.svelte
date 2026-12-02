<!-- SPDX-License-Identifier: CC-BY-NC-SA-4.0 -->
<script lang="ts">
    import { t } from "$lib/i18n/translations";
    import Mascot from "$components/misc/Mascot.svelte";
    import BulletExplain from "$components/misc/BulletExplain.svelte";

    import IconMessages from "@tabler/icons-svelte/IconMessages.svelte";
    import IconLock from "@tabler/icons-svelte/IconLock.svelte";
    import IconFlame from "@tabler/icons-svelte/IconFlame.svelte";
</script>

<svelte:head>
    <title>{$t("tabs.chat")} ~ {$t("general.w8n")}</title>
    <meta
        property="og:title"
        content="{$t('tabs.chat')} ~ {$t('general.w8n')}"
    />
</svelte:head>

<div id="chat-page-container" class="center-column-container">
    <main id="chat-main-content" tabindex="-1" data-first-focus>
        <Mascot mood="smile" />

        <div class="explainer">
            <BulletExplain
                title={$t("chat.bullet.purpose.title")}
                description={$t("chat.bullet.purpose.description")}
                icon={IconMessages}
            />
            <BulletExplain
                title={$t("chat.bullet.ephemeral.title")}
                description={$t("chat.bullet.ephemeral.description")}
                icon={IconFlame}
            />
            <BulletExplain
                title={$t("chat.bullet.privacy.title")}
                description={$t("chat.bullet.privacy.description")}
                icon={IconLock}
            />
        </div>
    </main>
</div>

<style>
    #chat-page-container {
        justify-content: unset;
        padding: calc(var(--padding) * 2);
    }

    #chat-main-content {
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
