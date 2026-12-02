<!-- SPDX-License-Identifier: CC-BY-NC-SA-4.0 -->
<script lang="ts">
    import { t } from "$lib/i18n/translations";

    import Omnibox from "$components/save/Omnibox.svelte";
    import Mascot from "$components/misc/Mascot.svelte";
</script>

<svelte:head>
    <title>{$t("general.w8n")}</title>
    <meta property="og:title" content={$t("general.w8n")} />
</svelte:head>

<div id="w8n-share-container" class="center-column-container">
    <main
        id="w8n-share"
        tabindex="-1"
        data-first-focus
    >
        <Mascot mood="smile" />
        <Omnibox />
    </main>
    <div id="terms-note">
        {$t("save.terms.note.agreement")}
        <a href="/about/terms">{$t("save.terms.note.link")}</a>
    </div>
</div>

<style>
    #w8n-share-container {
        padding: var(--padding);
        overflow: hidden;
    }

    #w8n-share {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        width: 100%;
        height: 100%;
        gap: 15px;
    }

    #terms-note {
        bottom: 0;
        color: var(--gray);
        font-size: 12px;
        text-align: center;
        padding-bottom: 6px;
        font-weight: 500;
    }

    @media screen and (max-width: 535px) {
        #w8n-share-container {
            padding-top: calc(var(--padding) / 2);
        }

        #terms-note {
            font-size: 11px;
            padding-bottom: 0;
        }
    }
</style>
