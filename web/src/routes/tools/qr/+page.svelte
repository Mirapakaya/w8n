<!-- SPDX-License-Identifier: CC-BY-NC-SA-4.0 -->
<script lang="ts">
    import QRCode from "qrcode";
    import { t } from "$lib/i18n/translations";
    import { openFile } from "$lib/download";
    import { hapticSwitch, hapticConfirm } from "$lib/haptics";

    import SettingsCategory from "$components/settings/SettingsCategory.svelte";
    import Switcher from "$components/buttons/Switcher.svelte";
    import ActionButton from "$components/buttons/ActionButton.svelte";

    import IconDownload from "@tabler/icons-svelte/IconDownload.svelte";

    let qrInput = $state("https://w8n.pw");
    let ecLevel: "L" | "M" | "Q" | "H" = $state("M");
    let qrDataUrl = $state("");

    const renderQr = async (value: string, level: "L" | "M" | "Q" | "H") => {
        const text = value.trim() || "https://w8n.pw";
        try {
            qrDataUrl = await QRCode.toDataURL(text, {
                errorCorrectionLevel: level,
                margin: 2,
                width: 280,
                color: {
                    dark: "#000000",
                    light: "#ffffff",
                },
            });
        } catch {
            qrDataUrl = "";
        }
    };

    $effect(() => {
        renderQr(qrInput, ecLevel);
    });

    const downloadPng = async () => {
        if (!qrDataUrl) return;
        const res = await fetch(qrDataUrl);
        const blob = await res.blob();
        const file = new File([blob], "w8n-qr.png", { type: "image/png" });
        openFile(file);
        hapticConfirm();
    };
</script>

<SettingsCategory sectionId="qr" title={$t("tools.page.qr")}>
    <div class="subtext">{$t("tools.qr.description")}</div>

    <div class="qr-stack">
        <input
            class="qr-input"
            bind:value={qrInput}
            placeholder="enter link, text, or wi-fi string..."
            maxlength="1024"
            spellcheck="false"
        />

        <div class="qr-controls">
            <Switcher description="error correction level">
                {#each ["L", "M", "Q", "H"] as lvl}
                    <button
                        class="button"
                        class:active={ecLevel === lvl}
                        onclick={() => {
                            hapticSwitch();
                            ecLevel = lvl as "L" | "M" | "Q" | "H";
                        }}
                    >
                        {lvl}
                    </button>
                {/each}
            </Switcher>

            <ActionButton id="download-qr" click={downloadPng}>
                <IconDownload />
                <span>{$t("button.download")} png</span>
            </ActionButton>
        </div>

        {#if qrDataUrl}
            <div class="qr-preview">
                <img src={qrDataUrl} alt="generated qr code" width="220" height="220" />
            </div>
        {/if}
    </div>
</SettingsCategory>

<style>
    .qr-stack {
        display: flex;
        flex-direction: column;
        gap: 10px;
    }

    .qr-input {
        width: 100%;
        box-sizing: border-box;
        background: var(--button);
        color: var(--secondary);
        box-shadow: var(--button-box-shadow);
        border: none;
        border-radius: var(--border-radius);
        padding: 10px 14px;
        font-size: 13px;
        font-weight: 500;
    }

    .qr-input:focus {
        outline: 2px solid var(--secondary);
        outline-offset: -1px;
    }

    .qr-controls {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 8px;
        flex-wrap: wrap;
    }

    .qr-preview {
        display: flex;
        justify-content: center;
        align-items: center;
        background: var(--button);
        box-shadow: var(--button-box-shadow);
        border-radius: var(--border-radius);
        padding: 16px;
        width: fit-content;
    }

    .qr-preview img {
        border-radius: 8px;
        display: block;
    }
</style>
