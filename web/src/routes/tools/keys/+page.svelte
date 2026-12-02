<!-- SPDX-License-Identifier: CC-BY-NC-SA-4.0 -->
<script lang="ts">
    import { browser } from "$app/environment";
    import { t } from "$lib/i18n/translations";
    import { hapticSwitch, hapticConfirm } from "$lib/haptics";
    import { getRandomBytes, bytesToBase64Url } from "$lib/crypto";

    import SettingsCategory from "$components/settings/SettingsCategory.svelte";
    import Switcher from "$components/buttons/Switcher.svelte";
    import ActionButton from "$components/buttons/ActionButton.svelte";

    import IconRefresh from "@tabler/icons-svelte/IconRefresh.svelte";
    import IconCopy from "@tabler/icons-svelte/IconCopy.svelte";

    type KeyMode = "password" | "hex" | "base64url" | "passphrase";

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
    let length: 16 | 32 | 64 = $state(32);
    let generated = $state("");

    const makeSecret = (m: KeyMode, len: 16 | 32 | 64): string => {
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

<SettingsCategory sectionId="keys" title={$t("tools.page.keys")}>
    <div class="subtext">{$t("tools.keys.description")}</div>

    <div class="keys-stack">
        <div class="output-box">
            <span class="secret-value">{generated}</span>
        </div>

        <div class="controls-row">
            <Switcher>
                {#each ["password", "hex", "base64url", "passphrase"] as m}
                    <button
                        class="button"
                        class:active={mode === m}
                        onclick={() => {
                            hapticSwitch();
                            mode = m as KeyMode;
                        }}
                    >
                        {m}
                    </button>
                {/each}
            </Switcher>

            <Switcher>
                {#each [16, 32, 64] as len}
                    <button
                        class="button"
                        class:active={length === len}
                        onclick={() => {
                            hapticSwitch();
                            length = len as 16 | 32 | 64;
                        }}
                    >
                        {len}
                    </button>
                {/each}
            </Switcher>

            <div class="action-pair">
                <ActionButton id="regen-key" click={regenerate}>
                    <IconRefresh />
                    <span>generate</span>
                </ActionButton>
                <ActionButton id="copy-key" click={copySecret}>
                    <IconCopy />
                    <span>{$t("button.copy")}</span>
                </ActionButton>
            </div>
        </div>
    </div>
</SettingsCategory>

<style>
    .keys-stack {
        display: flex;
        flex-direction: column;
        gap: 10px;
    }

    .output-box {
        background: var(--button);
        box-shadow: var(--button-box-shadow);
        border-radius: var(--border-radius);
        padding: 14px;
        overflow-x: auto;
    }

    .secret-value {
        font-family: var(--font-mono);
        font-size: 14px;
        color: var(--secondary);
        word-break: break-all;
        user-select: all;
    }

    .controls-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
    }

    .action-pair {
        display: flex;
        gap: 6px;
    }
</style>
