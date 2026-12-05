<!-- SPDX-License-Identifier: CC-BY-NC-SA-4.0 -->
<script lang="ts">
    import { browser } from "$app/environment";
    import { t } from "$lib/i18n/translations";
    import { hapticSwitch, hapticConfirm } from "$lib/haptics";
    import { getRandomBytes, bytesToBase64Url } from "@w8n/core";

    import ToolPage from "$components/tools/ToolPage.svelte";
    import Switcher from "$components/buttons/Switcher.svelte";
    import ButtonRow from "$components/buttons/ButtonRow.svelte";
    import ActionButton from "$components/buttons/ActionButton.svelte";

    import IconRefresh from "@tabler/icons-svelte/IconRefresh.svelte";
    import IconCopy from "@tabler/icons-svelte/IconCopy.svelte";

    type KeyMode = "password" | "hex" | "base64url" | "passphrase";
    type KeyLength = 16 | 32 | 64;

    const keyModes: KeyMode[] = ["password", "hex", "base64url", "passphrase"];
    const keyLengths: KeyLength[] = [16, 32, 64];

    const WORDS = [
        "melon",
        "orbit",
        "cinder",
        "velvet",
        "quartz",
        "harbor",
        "falcon",
        "timber",
        "amber",
        "crimson",
        "lantern",
        "glacier",
        "meadow",
        "pioneer",
        "thunder",
        "whisper",
        "breeze",
        "compass",
        "anchor",
        "summit",
        "aurora",
        "canyon",
        "ripple",
        "solstice",
        "zenith",
        "cascade",
        "granite",
        "horizon",
        "marble",
        "nebula",
        "oasis",
        "prism",
    ];

    let mode: KeyMode = $state("password");
    let length: KeyLength = $state(32);
    let generated = $state("");

    const makeSecret = (m: KeyMode, len: KeyLength): string => {
        if (!browser) return "";
        if (m === "hex") {
            const bytes = getRandomBytes(len / 2);
            return Array.from(bytes)
                .map((b) => b.toString(16).padStart(2, "0"))
                .join("");
        }
        if (m === "base64url") {
            return bytesToBase64Url(getRandomBytes(len));
        }
        if (m === "passphrase") {
            const count = len === 16 ? 4 : len === 32 ? 6 : 8;
            const bytes = getRandomBytes(count);
            return Array.from(bytes)
                .map((b) => WORDS[b % WORDS.length])
                .join("-");
        }
        const charset =
            "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#$%^&*_-+=";
        const bytes = getRandomBytes(len);
        let out = "";
        for (let i = 0; i < len; i++) {
            out += charset[bytes[i] % charset.length];
        }
        return out;
    };

    $effect(() => {
        generated = makeSecret(mode, length);
    });

    const regenerate = () => {
        hapticSwitch();
        generated = makeSecret(mode, length);
    };

    const copySecret = async () => {
        if (!browser || !generated) return;
        await navigator.clipboard?.writeText(generated);
        hapticConfirm();
    };
</script>

<ToolPage
    id="keys"
    title={$t("tools.page.keys")}
    subtitle={$t("tools.keys.description")}
>
    <div class="keys-stack">
        <div class="output-box">
            <span class="secret-value">{generated}</span>
        </div>

        <div class="switchers-row">
            <Switcher>
                {#each keyModes as m}
                    <ActionButton
                        id="key-mode-{m}"
                        active={mode === m}
                        click={() => {
                            hapticSwitch();
                            mode = m;
                        }}
                    >
                        <span>{m}</span>
                    </ActionButton>
                {/each}
            </Switcher>

            <Switcher>
                {#each keyLengths as len}
                    <ActionButton
                        id="key-len-{len}"
                        active={length === len}
                        click={() => {
                            hapticSwitch();
                            length = len;
                        }}
                    >
                        <span>{len}</span>
                    </ActionButton>
                {/each}
            </Switcher>
        </div>

        <ButtonRow>
            <ActionButton id="regen-key" click={regenerate}>
                <IconRefresh />
                <span>generate</span>
            </ActionButton>
            <ActionButton id="copy-key" click={copySecret}>
                <IconCopy />
                <span>{$t("button.copy")}</span>
            </ActionButton>
        </ButtonRow>
    </div>
</ToolPage>

<style>
    .keys-stack {
        display: flex;
        flex-direction: column;
        gap: 10px;
        min-width: 0;
    }

    .output-box {
        box-sizing: border-box;
        background: var(--button);
        box-shadow: var(--button-box-shadow);
        border-radius: var(--border-radius);
        padding: 14px;
        min-width: 0;
    }

    .secret-value {
        font-size: 14px;
        color: var(--secondary);
        overflow-wrap: anywhere;
        user-select: all;
        -webkit-user-select: all;
    }

    .switchers-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
        min-width: 0;
    }
</style>
