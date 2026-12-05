<!-- SPDX-License-Identifier: CC-BY-NC-SA-4.0 -->
<script lang="ts">
    import { tick } from "svelte";
    import { page } from "$app/state";
    import { goto } from "$app/navigation";
    import { browser } from "$app/environment";

    import { t } from "$lib/i18n/translations";

    import dialogs from "$lib/state/dialogs";
    import { link } from "$lib/state/omnibox";
    import { hapticSwitch } from "$lib/haptics";
    import settings, { updateSetting } from "$lib/state/settings";
    import { pasteLinkFromClipboard } from "$lib/clipboard";

    import type { Optional } from "$lib/types/generic";
    import type { ExpiryOption } from "$lib/types/settings";

    import ClearButton from "$components/save/buttons/ClearButton.svelte";
    import DownloadButton from "$components/save/buttons/DownloadButton.svelte";

    import Switcher from "$components/buttons/Switcher.svelte";
    import OmniboxIcon from "$components/save/OmniboxIcon.svelte";
    import ActionButton from "$components/buttons/ActionButton.svelte";
    import SettingsButton from "$components/buttons/SettingsButton.svelte";

    import IconFlame from "@tabler/icons-svelte/IconFlame.svelte";
    import IconUpload from "@tabler/icons-svelte/IconUpload.svelte";
    import IconClipboard from "$components/icons/Clipboard.svelte";

    let {
        onSubmit = (_input: string) => {},
        onPickFile = () => {},
    }: {
        onSubmit?: (input: string) => void;
        onPickFile?: () => void;
    } = $props();

    let linkInput: Optional<HTMLInputElement>;

    let isFocused = $state(false);
    let isDisabled = $state(false);
    let isLoading = $state(false);

    let linkPrefill = $derived(
        page.url.hash.replace("#", "")
        || (browser ? page.url.searchParams.get("u") : "")
        || ""
    );

    let downloadable = $derived(($link || "").trim().length > 0);
    let clearVisible = $derived(Boolean($link && !isLoading));

    $effect(() => {
        if (linkPrefill) {
            linkPrefill = decodeURIComponent(linkPrefill);
            if (linkPrefill.trim()) {
                $link = linkPrefill.trim();
            }
            if (browser) goto("/", { replaceState: true });
            linkPrefill = "";
            onSubmit($link);
        }
    });

    const pasteClipboard = async () => {
        if ($dialogs.length > 0 || isDisabled || isLoading) {
            return;
        }

        hapticSwitch();

        const pastedData = await pasteLinkFromClipboard();
        if (!pastedData) return;

        $link = pastedData.trim();
        await tick();
        onSubmit($link);
    };

    const changeExpiry = (expiry: ExpiryOption) => {
        updateSetting({ save: { defaultExpiry: expiry } });
    };

    const toggleBurn = () => {
        hapticSwitch();
        updateSetting({
            save: {
                burnAfterReading: !$settings.save.burnAfterReading,
            },
        });
    };

    const handleKeydown = (e: KeyboardEvent) => {
        if (!linkInput || $dialogs.length > 0 || isDisabled || isLoading) {
            return;
        }

        if (e.metaKey || e.ctrlKey || e.key === "/") {
            linkInput.focus();
        }

        if (e.key === "Enter" && downloadable && isFocused) {
            onSubmit($link);
        }

        if (["Escape", "Clear"].includes(e.key) && isFocused) {
            $link = "";
        }

        if (e.target === linkInput) {
            return;
        }

        switch (e.key) {
            case "D":
                pasteClipboard();
                break;
            case "1":
                changeExpiry("1h");
                break;
            case "2":
                changeExpiry("1d");
                break;
            case "3":
                changeExpiry("4d");
                break;
            case "4":
                changeExpiry("7d");
                break;
            default:
                break;
        }
    };
</script>

<svelte:window onkeydown={handleKeydown} />

<div id="omnibox">
    <div
        id="input-container"
        class:focused={isFocused}
        class:downloadable
        class:clear-visible={clearVisible}
    >
        <OmniboxIcon loading={isLoading} />

        <input
            id="link-area"
            bind:value={$link}
            bind:this={linkInput}
            oninput={() => (isFocused = true)}
            onfocus={() => (isFocused = true)}
            onblur={() => (isFocused = false)}
            spellcheck="false"
            autocomplete="off"
            autocapitalize="off"
            maxlength="4096"
            placeholder={$t("save.input.placeholder")}
            aria-label={$t("a11y.save.link_area")}
            data-form-type="other"
            disabled={isDisabled}
        />

        <ClearButton click={() => ($link = "")} />
        <DownloadButton
            url={$link}
            bind:disabled={isDisabled}
            bind:loading={isLoading}
            {onSubmit}
        />
    </div>

    <div id="action-container">
        <Switcher>
            <SettingsButton
                settingContext="save"
                settingId="defaultExpiry"
                settingValue="1h"
            >
                {$t("save.expiry.1h")}
            </SettingsButton>
            <SettingsButton
                settingContext="save"
                settingId="defaultExpiry"
                settingValue="1d"
            >
                {$t("save.expiry.1d")}
            </SettingsButton>
            <SettingsButton
                settingContext="save"
                settingId="defaultExpiry"
                settingValue="4d"
            >
                {$t("save.expiry.4d")}
            </SettingsButton>
            <SettingsButton
                settingContext="save"
                settingId="defaultExpiry"
                settingValue="7d"
            >
                {$t("save.expiry.7d")}
            </SettingsButton>
        </Switcher>

        <div class="right-actions">
            <ActionButton
                id="burn"
                active={$settings.save.burnAfterReading}
                ariaPressed={$settings.save.burnAfterReading}
                click={toggleBurn}
            >
                <IconFlame />
                <span>{$t("save.burn")}</span>
            </ActionButton>

            <ActionButton id="pick-file" click={onPickFile}>
                <IconUpload />
                <span>{$t("save.file")}</span>
            </ActionButton>

            <ActionButton id="paste" click={pasteClipboard}>
                <IconClipboard />
                <span id="paste-desktop-text">{$t("save.paste")}</span>
                <span id="paste-mobile-text">{$t("save.paste.long")}</span>
            </ActionButton>
        </div>
    </div>
</div>

<style>
    #omnibox {
        display: flex;
        flex-direction: column;
        width: 100%;
        min-width: 0;
        gap: 6px;
        position: relative;
    }

    #input-container {
        --input-padding: 10px;
        box-sizing: border-box;
        display: flex;
        min-height: 44px;
        box-shadow: 0 0 0 1.5px var(--input-border) inset;
        outline: 1.5px solid var(--input-border);
        outline-offset: -1.5px;
        border-radius: var(--border-radius);
        align-items: center;
        gap: var(--input-padding);
        font-size: 14px;
        flex: 1;
        min-width: 0;
    }

    #input-container:not(.clear-visible) :global(#clear-button) {
        display: none;
    }

    #input-container:not(.downloadable) :global(#download-button) {
        display: none;
    }

    #input-container.clear-visible {
        padding-right: var(--input-padding);
    }

    :global([dir="rtl"]) #input-container.clear-visible {
        padding-right: unset;
        padding-left: var(--input-padding);
    }

    #input-container.downloadable {
        padding-right: 0;
    }

    #input-container.downloadable:dir(rtl) {
        padding-left: 0;
    }

    #input-container.focused {
        box-shadow: none;
        outline: var(--secondary) 2px solid;
        outline-offset: -1px;
    }

    #input-container.focused :global(#input-icons svg) {
        stroke: var(--secondary);
    }

    #input-container.downloadable :global(#input-icons svg) {
        stroke: var(--secondary);
    }

    #link-area {
        box-sizing: border-box;
        display: flex;
        width: 100%;
        min-width: 0;
        margin: 0;
        padding: var(--input-padding) 0;
        padding-left: calc(var(--input-padding) + 28px);

        align-items: center;

        border: none;
        outline: none;
        background-color: transparent;
        color: var(--secondary);

        -webkit-tap-highlight-color: transparent;
        flex: 1;

        font-weight: 500;
        font-size: inherit;
        border-radius: var(--border-radius);
    }

    :global([dir="rtl"]) #link-area {
        padding-left: unset;
        padding-right: calc(var(--input-padding) + 28px);
    }

    #link-area::placeholder {
        color: var(--gray);
        opacity: 1;
    }

    input:disabled {
        opacity: 1;
    }

    #action-container {
        display: flex;
        flex-direction: row;
        justify-content: space-between;
        gap: 6px;
        flex-wrap: wrap;
        min-width: 0;
    }

    .right-actions {
        display: flex;
        flex-direction: row;
        gap: 6px;
        align-items: stretch;
        flex-wrap: wrap;
        min-width: 0;
    }

    #paste-mobile-text {
        display: none;
    }

    @media screen and (max-width: 535px) {
        #action-container {
            flex-direction: column;
            gap: 6px;
        }

        .right-actions {
            width: 100%;
            display: flex;
            flex-wrap: wrap;
        }

        .right-actions :global(.button) {
            flex: 1 1 0;
            min-width: 0;
        }
    }
</style>
