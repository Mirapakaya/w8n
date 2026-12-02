<!-- SPDX-License-Identifier: CC-BY-NC-SA-4.0 -->
<script lang="ts">
    import { t } from "$lib/i18n/translations";
    import Mascot from "$components/misc/Mascot.svelte";
    import BulletExplain from "$components/misc/BulletExplain.svelte";

    import IconMail from "@tabler/icons-svelte/IconMail.svelte";
    import IconClock from "@tabler/icons-svelte/IconClock.svelte";
    import IconTrash from "@tabler/icons-svelte/IconTrash.svelte";
</script>

<svelte:head>
    <title>{$t("tabs.mail")} ~ {$t("general.w8n")}</title>
    <meta
        property="og:title"
        content="{$t('tabs.mail')} ~ {$t('general.w8n')}"
    />
</svelte:head>

<div id="mail-page-container" class="center-column-container">
    <main id="mail-main-content" tabindex="-1" data-first-focus>
        <Mascot mood="smile" />

        <div class="explainer">
            <BulletExplain
                title={$t("mail.bullet.purpose.title")}
                description={$t("mail.bullet.purpose.description")}
                icon={IconMail}
            />
            <BulletExplain
                title={$t("mail.bullet.timer.title")}
                description={$t("mail.bullet.timer.description")}
                icon={IconClock}
            />
            <BulletExplain
                title={$t("mail.bullet.wipe.title")}
                description={$t("mail.bullet.wipe.description")}
                icon={IconTrash}
            />
        </div>
    </main>
</div>

<style>
    #mail-page-container {
        justify-content: unset;
        padding: calc(var(--padding) * 2);
    }

    #mail-main-content {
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
