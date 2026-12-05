<!-- SPDX-License-Identifier: CC-BY-NC-SA-4.0 -->
<script lang="ts">
    import { onMount } from "svelte";
    import { browser } from "$app/environment";
    import { t } from "$lib/i18n/translations";

    import { hapticConfirm, hapticSwitch } from "$lib/haptics";
    import type { MascotMood } from "$lib/types/mascot";
    import {
        generateBurnerMailbox,
        getBurnerInbox,
        deleteBurnerInbox,
        type BurnerMailMessage,
    } from "$lib/api";

    import Mascot from "$components/misc/Mascot.svelte";
    import ToolPage from "$components/tools/ToolPage.svelte";
    import ButtonRow from "$components/buttons/ButtonRow.svelte";
    import ActionButton from "$components/buttons/ActionButton.svelte";
    import BulletExplain from "$components/misc/BulletExplain.svelte";

    import IconMail from "@tabler/icons-svelte/IconMail.svelte";
    import IconClock from "@tabler/icons-svelte/IconClock.svelte";
    import IconTrash from "@tabler/icons-svelte/IconTrash.svelte";
    import IconCopy from "@tabler/icons-svelte/IconCopy.svelte";
    import IconRefresh from "@tabler/icons-svelte/IconRefresh.svelte";

    let mood: MascotMood = $state("smile");
    let address = $state("");
    let sessionRef = $state("");
    let inboxSecretKey: Uint8Array | null = $state(null);
    let smtpListening = $state(true);
    let messages: BurnerMailMessage[] = $state([]);
    let selectedId = $state("");
    let busy = $state(false);

    let selectedMessage = $derived(
        messages.find((m) => m.id === selectedId) || messages[0]
    );

    const zeroizeCurrentKey = () => {
        if (inboxSecretKey) {
            inboxSecretKey.fill(0);
            inboxSecretKey = null;
        }
    };

    const allocateInbox = async () => {
        if (busy) return;
        busy = true;
        mood = "think";
        try {
            zeroizeCurrentKey();
            const res = await generateBurnerMailbox();
            address = res.address;
            sessionRef = res.sessionRef;
            inboxSecretKey = res.secretKey;
            smtpListening = res.smtpListening;
            const inbox = await getBurnerInbox(res.sessionRef, res.secretKey);
            messages = inbox.messages;
            selectedId = messages[0]?.id || "";
            mood = "done";
        } catch {
            mood = "error";
        } finally {
            busy = false;
        }
    };

    const refreshInbox = async () => {
        if (!sessionRef || !inboxSecretKey || busy) return;
        busy = true;
        hapticSwitch();
        try {
            const inbox = await getBurnerInbox(sessionRef, inboxSecretKey);
            messages = inbox.messages;
            smtpListening = inbox.smtpListening;
            if (!selectedId && messages[0]) {
                selectedId = messages[0].id;
            }
            mood = "smile";
        } catch {
            mood = "error";
        } finally {
            busy = false;
        }
    };

    const copyAddress = async () => {
        if (!browser || !address) return;
        await navigator.clipboard?.writeText(address);
        hapticConfirm();
    };

    const copyVerificationCode = async (code: string) => {
        if (!browser || !code) return;
        await navigator.clipboard?.writeText(code);
        hapticConfirm();
    };

    const wipeInbox = async () => {
        if (!sessionRef) return;
        hapticSwitch();
        const oldRef = sessionRef;
        zeroizeCurrentKey();
        messages = [];
        selectedId = "";
        address = "";
        sessionRef = "";
        await deleteBurnerInbox(oldRef);
        await allocateInbox();
    };

    onMount(() => {
        allocateInbox();
        const pollTimer = setInterval(() => {
            if (sessionRef && inboxSecretKey && !busy) {
                getBurnerInbox(sessionRef, inboxSecretKey)
                    .then((inbox) => {
                        messages = inbox.messages;
                        smtpListening = inbox.smtpListening;
                        if (!selectedId && messages[0]) {
                            selectedId = messages[0].id;
                        }
                    })
                    .catch(() => {});
            }
        }, 10_000);

        return () => {
            clearInterval(pollTimer);
            zeroizeCurrentKey();
        };
    });
</script>

<svelte:head>
    <title>{$t("tabs.mail")} ~ {$t("general.w8n")}</title>
    <meta
        property="og:title"
        content="{$t('tabs.mail')} ~ {$t('general.w8n')}"
    />
    <meta name="referrer" content="no-referrer" />
</svelte:head>

<ToolPage id="mail">
    <div class="mascot-row">
        <Mascot {mood} />
    </div>

    <div class="mail-panel">
        <div class="address-box">{address || "—"}</div>

        <ButtonRow>
            <ActionButton id="copy-mail" click={copyAddress}>
                <IconCopy />
                <span>{$t("button.copy")}</span>
            </ActionButton>
            <ActionButton id="refresh-mail" click={refreshInbox}>
                <IconRefresh />
                <span>refresh</span>
            </ActionButton>
            <ActionButton id="wipe-mail" click={wipeInbox}>
                <IconTrash />
                <span>new inbox</span>
            </ActionButton>
        </ButtonRow>

        <div class="subtext mail-note">
            inbound mail is sealed to your browser key on arrival and
            expires in 1 hour.
            {#if !smtpListening}
                (local dev: inbound smtp port not bound)
            {/if}
        </div>

        <div class="inbox-grid">
            {#if messages.length === 0}
                <div class="subtext mail-note">
                    {address
                        ? `no messages yet for ${address}`
                        : "generating browser keypair..."}
                </div>
            {:else}
                <div class="message-items">
                    {#each messages as item (item.id)}
                        <ActionButton
                            id="mail-msg-{item.id}"
                            className="msg-button"
                            active={selectedMessage?.id === item.id}
                            click={() => {
                                hapticSwitch();
                                selectedId = item.id;
                            }}
                        >
                            <span class="msg-subject">{item.subject}</span>
                            <span class="msg-from">{item.from.address}</span>
                        </ActionButton>
                    {/each}
                </div>
            {/if}

            {#if selectedMessage}
                <div class="message-viewer">
                    <div class="viewer-header">
                        <div class="viewer-subject">
                            {selectedMessage.subject}
                        </div>
                        {#if selectedMessage.verificationCode}
                            <ActionButton
                                id="copy-otp-code"
                                click={() =>
                                    copyVerificationCode(
                                        selectedMessage.verificationCode || ""
                                    )}
                            >
                                <IconCopy />
                                <span
                                    >copy code ({selectedMessage.verificationCode})</span
                                >
                            </ActionButton>
                        {/if}
                    </div>
                    <div class="viewer-meta subtext">
                        from: {selectedMessage.from.name} &lt;{selectedMessage
                            .from.address}&gt;
                    </div>
                    <div class="viewer-body">{selectedMessage.text}</div>
                </div>
            {/if}
        </div>
    </div>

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
</ToolPage>

<style>
    .mascot-row {
        display: flex;
        justify-content: center;
        width: 100%;
    }

    .mail-panel {
        display: flex;
        flex-direction: column;
        width: 100%;
        min-width: 0;
        gap: 10px;
    }

    .address-box {
        box-sizing: border-box;
        width: 100%;
        min-width: 0;
        font-size: 13.5px;
        color: var(--secondary);
        background: var(--button);
        box-shadow: var(--button-box-shadow);
        padding: 10px 14px;
        border-radius: var(--border-radius);
        overflow-wrap: anywhere;
        user-select: all;
        -webkit-user-select: all;
    }

    .mail-note {
        padding: 0;
    }

    .inbox-grid {
        display: flex;
        flex-direction: column;
        gap: 8px;
        min-width: 0;
    }

    .message-items {
        display: flex;
        flex-direction: column;
        gap: 6px;
        min-width: 0;
    }

    .message-items :global(.msg-button) {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        justify-content: center;
        text-align: left;
        width: 100%;
        padding: 10px 14px;
        gap: 2px;
    }

    .msg-subject {
        font-weight: 500;
        font-size: 13.5px;
        overflow-wrap: anywhere;
    }

    .msg-from {
        font-size: 11.5px;
        opacity: 0.75;
        overflow-wrap: anywhere;
    }

    .message-viewer {
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        gap: 8px;
        background: var(--button);
        box-shadow: var(--button-box-shadow);
        border-radius: var(--border-radius);
        padding: 14px;
        min-width: 0;
    }

    .viewer-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
        min-width: 0;
    }

    .viewer-subject {
        font-size: 15px;
        font-weight: 500;
        color: var(--secondary);
        min-width: 0;
        overflow-wrap: anywhere;
    }

    .viewer-meta {
        padding: 0;
    }

    .viewer-body {
        font-size: 13.5px;
        line-height: 1.55;
        color: var(--secondary);
        white-space: pre-wrap;
        overflow-wrap: anywhere;
    }

    .explainer {
        display: flex;
        flex-direction: column;
        gap: calc(var(--padding) * 1.5);
        width: 100%;
        min-width: 0;
        padding-top: var(--padding);
    }
</style>
