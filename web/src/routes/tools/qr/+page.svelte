<!-- SPDX-License-Identifier: CC-BY-NC-SA-4.0 -->
<script lang="ts">
    import QRCode from "qrcode";
    import { t } from "$lib/i18n/translations";
    import { openFile } from "$lib/download";
    import { hapticSwitch, hapticConfirm } from "$lib/haptics";

    import ToolPage from "$components/tools/ToolPage.svelte";
    import Switcher from "$components/buttons/Switcher.svelte";
    import ButtonRow from "$components/buttons/ButtonRow.svelte";
    import ActionButton from "$components/buttons/ActionButton.svelte";

    import IconDownload from "@tabler/icons-svelte/IconDownload.svelte";

    type EcLevel = "L" | "M" | "Q" | "H";
    const ecLevels: EcLevel[] = ["L", "M", "Q", "H"];

    let qrInput = $state("https://w8n.pw");
    let ecLevel: EcLevel = $state("M");
    let qrDataUrl = $state("");

    const renderQr = async (value: string, level: EcLevel) => {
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

<ToolPage
    id="qr"
    title={$t("tools.page.qr")}
    subtitle={$t("tools.qr.description")}
>
    <div class="qr-stack">
        <input
            class="qr-input"
            bind:value={qrInput}
            placeholder="enter link, text, or wi-fi string..."
            maxlength="1024"
            spellcheck="false"
        />

        <Switcher description="error correction level">
            {#each ecLevels as lvl}
                <ActionButton
                    id="qr-ec-{lvl.toLowerCase()}"
                    active={ecLevel === lvl}
                    click={() => {
                        hapticSwitch();
                        ecLevel = lvl;
                    }}
                >
                    <span>{lvl}</span>
                </ActionButton>
            {/each}
        </Switcher>

        <ButtonRow>
            <ActionButton id="download-qr" click={downloadPng}>
                <IconDownload />
                <span>{$t("button.download")} png</span>
            </ActionButton>
        </ButtonRow>

        {#if qrDataUrl}
            <div class="qr-preview">
                <img
                    src={qrDataUrl}
                    alt="generated qr code"
                    width="220"
                    height="220"
                />
            </div>
        {/if}
    </div>
</ToolPage>

<style>
    .qr-stack {
        display: flex;
        flex-direction: column;
        gap: 10px;
        min-width: 0;
    }

    .qr-input {
        width: 100%;
        min-width: 0;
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

    .qr-preview {
        box-sizing: border-box;
        display: flex;
        justify-content: center;
        align-items: center;
        background: var(--button);
        box-shadow: var(--button-box-shadow);
        border-radius: var(--border-radius);
        padding: 16px;
        width: fit-content;
        max-width: 100%;
    }

    .qr-preview img {
        border-radius: 8px;
        display: block;
        max-width: 100%;
        height: auto;
    }
</style>
