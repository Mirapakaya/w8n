<!-- SPDX-License-Identifier: CC-BY-NC-SA-4.0 -->
<script lang="ts">
    import { onMount } from "svelte";
    import { browser } from "$app/environment";
    import { replaceState } from "$app/navigation";
    import { t } from "$lib/i18n/translations";
    import { hapticConfirm, hapticSwitch } from "$lib/haptics";
    import settings from "$lib/state/settings";
    import { createDialog } from "$lib/state/dialogs";
    import {
        shortenUrl,
        getLinkStats,
        resolvePrivateLink,
        expiryToHours,
    } from "$lib/api";

    import SettingsCategory from "$components/settings/SettingsCategory.svelte";
    import ActionButton from "$components/buttons/ActionButton.svelte";

    import IconLink from "@tabler/icons-svelte/IconLink.svelte";
    import IconCopy from "@tabler/icons-svelte/IconCopy.svelte";
    import IconSearch from "@tabler/icons-svelte/IconSearch.svelte";
    import IconFlame from "@tabler/icons-svelte/IconFlame.svelte";

    let targetUrl = $state("");
    let customSlug = $state("");
    let oneClickBurn = $state(false);
    let shortResult = $state("");
    let lookupSlug = $state("");
    let statsResult = $state("");
    let unlockStatus = $state("");
    let busy = $state(false);

    const handleShorten = async () => {
        if (!targetUrl.trim() || busy) return;
        busy = true;
        try {
            const res = await shortenUrl(
                targetUrl.trim(),
                customSlug.trim() || undefined,
                expiryToHours($settings.save.defaultExpiry),
                oneClickBurn
            );
            shortResult = res.shortUrl;
            hapticConfirm();
            createDialog({
                id: `trim-${res.slug}`,
                type: "saving",
                url: res.shortUrl,
                bodyText: `${res.slug} -> ${res.targetUrl}`,
            });
        } catch (err) {
            createDialog({
                id: "trim-error",
                type: "small",
                mascot: "error",
                bodyText:
                    err instanceof Error ? err.message : $t("error.general"),
                buttons: [
                    {
                        text: $t("button.gotit"),
                        main: true,
                        action: () => {},
                    },
                ],
            });
        } finally {
            busy = false;
        }
    };

    const handleStats = async () => {
        const raw = lookupSlug.trim();
        if (!raw || busy) return;
        busy = true;
        try {
            const info = await getLinkStats(raw);
            const burnTag = info.burnAfterRead ? ", one-click burn" : "";
            statsResult = `${info.slug} -> ${info.targetUrl} (${info.clicks} clicks${burnTag})`;
        } catch (err) {
            statsResult =
                err instanceof Error ? err.message : "short link not found";
        } finally {
            busy = false;
        }
    };

    const copyShort = async () => {
        if (!browser || !shortResult) return;
        await navigator.clipboard?.writeText(shortResult);
        hapticConfirm();
    };

    const toggleOneClick = () => {
        hapticSwitch();
        oneClickBurn = !oneClickBurn;
    };

    const checkIncomingShortLinkUnlock = async () => {
        if (!browser) return;
        const params = new URLSearchParams(window.location.search);
        const slugParam = (params.get("slug") || "").trim();
        const rawHash = window.location.hash.replace(/^#/, "").trim();
        if (!slugParam) return;

        replaceState("/tools/links", {});
        if (!rawHash) {
            unlockStatus = "missing decryption key in link fragment (#key)";
            return;
        }

        busy = true;
        unlockStatus = `unlocking ${slugParam}...`;
        try {
            const resolved = await resolvePrivateLink(slugParam, rawHash);
            unlockStatus = `redirecting to ${resolved.targetUrl}`;
            window.location.replace(resolved.targetUrl);
        } catch (err) {
            unlockStatus =
                err instanceof Error
                    ? err.message
                    : "short link expired or already burned";
        } finally {
            busy = false;
        }
    };

    onMount(() => {
        oneClickBurn = Boolean($settings.save.burnAfterReading);
        checkIncomingShortLinkUnlock();
    });
</script>

<svelte:head>
    <meta name="referrer" content="no-referrer" />
</svelte:head>

<SettingsCategory sectionId="links" title={$t("tools.page.links")}>
    <div class="subtext">{$t("tools.links.description")}</div>

    {#if unlockStatus}
        <div class="subtext">{unlockStatus}</div>
    {/if}

    <div class="tool-stack">
        <div class="field-row">
            <input
                class="tool-input"
                bind:value={targetUrl}
                placeholder="https://example.com/some/very/long/path"
                spellcheck="false"
            />
            <input
                class="tool-input slug-input"
                bind:value={customSlug}
                placeholder="custom code (optional)"
                maxlength="32"
                spellcheck="false"
            />
            <ActionButton
                id="toggle-link-burn"
                click={toggleOneClick}
            >
                <IconFlame />
                <span>{oneClickBurn ? "burn: on" : "burn: off"}</span>
            </ActionButton>
            <ActionButton id="shorten-url" click={handleShorten}>
                <IconLink />
                <span>shorten</span>
            </ActionButton>
        </div>

        {#if shortResult}
            <div class="result-bar">
                <span class="mono-text">{shortResult}</span>
                <ActionButton id="copy-short" click={copyShort}>
                    <IconCopy />
                    <span>{$t("button.copy")}</span>
                </ActionButton>
            </div>
        {/if}

        <div class="field-row">
            <input
                class="tool-input"
                bind:value={lookupSlug}
                placeholder="inspect code or short url#key..."
                spellcheck="false"
            />
            <ActionButton id="lookup-slug" click={handleStats}>
                <IconSearch />
                <span>inspect</span>
            </ActionButton>
        </div>

        {#if statsResult}
            <div class="subtext">{statsResult}</div>
        {/if}
    </div>
</SettingsCategory>

<style>
    .tool-stack {
        display: flex;
        flex-direction: column;
        gap: 10px;
    }

    .field-row {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
    }

    .tool-input {
        flex: 1;
        min-width: 180px;
        background: var(--button);
        color: var(--secondary);
        box-shadow: var(--button-box-shadow);
        border: none;
        border-radius: var(--border-radius);
        padding: 10px 14px;
        font-size: 13px;
        font-weight: 500;
    }

    .slug-input {
        flex: 0.5;
        min-width: 140px;
    }

    .tool-input:focus {
        outline: 2px solid var(--secondary);
        outline-offset: -1px;
    }

    .result-bar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        background: var(--button);
        box-shadow: var(--button-box-shadow);
        border-radius: var(--border-radius);
        padding: 8px 12px;
    }

    .mono-text {
        font-family: var(--font-mono);
        font-size: 13px;
        color: var(--secondary);
        user-select: all;
    }
</style>
