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
        simulateBurnerEmail,
        deleteBurnerInbox,
        type BurnerMailMessage,
    } from "$lib/api";

    import Mascot from "$components/misc/Mascot.svelte";
    import ActionButton from "$components/buttons/ActionButton.svelte";
    import BulletExplain from "$components/misc/BulletExplain.svelte";

    import IconMail from "@tabler/icons-svelte/IconMail.svelte";
    import IconClock from "@tabler/icons-svelte/IconClock.svelte";
    import IconTrash from "@tabler/icons-svelte/IconTrash.svelte";
    import IconCopy from "@tabler/icons-svelte/IconCopy.svelte";
    import IconRefresh from "@tabler/icons-svelte/IconRefresh.svelte";
    import IconSend from "@tabler/icons-svelte/IconSend.svelte";

    let mood: MascotMood = $state("smile");
    let address = $state("");
    let sessionRef = $state("");
    let disclosure = $state(
        "local verification sandbox: standard inbound email is not encrypted in transit. use ghost notes for confidential secrets."
    );
    let messages: BurnerMailMessage[] = $state([]);
    let selectedId = $state("");
    let busy = $state(false);

    let selectedMessage = $derived(
        messages.find((m) => m.id === selectedId) || messages[0]
    );

    const allocateInbox = async () => {
        if (busy) return;
        busy = true;
        mood = "think";
        try {
            const res = await generateBurnerMailbox();
            address = res.address;
            sessionRef = res.sessionRef;
            if (res.securityDisclosure) {
                disclosure = `${res.securityDisclosure.toLowerCase()} use ghost notes for confidential secrets.`;
            }
            const inbox = await getBurnerInbox(sessionRef);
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
        if (!sessionRef || busy) return;
        busy = true;
        hapticSwitch();
        try {
            const inbox = await getBurnerInbox(sessionRef);
            messages = inbox.messages;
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

    const receiveTestCode = async () => {
        if (!sessionRef || busy) return;
        busy = true;
        mood = "think";
        try {
            const res = await simulateBurnerEmail(sessionRef);
            messages = [res.message, ...messages];
            selectedId = res.message.id;
            mood = "done";
            hapticConfirm();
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

    const wipeInbox = async () => {
        if (!sessionRef) return;
        hapticSwitch();
        await deleteBurnerInbox(sessionRef);
        messages = [];
        selectedId = "";
        await allocateInbox();
    };

    onMount(() => {
        allocateInbox();
    });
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
        <Mascot {mood} />

        <div class="mail-panel">
            <div class="address-bar">
                <div class="address-box">{address || "allocating..."}</div>
                <div class="address-actions">
                    <ActionButton id="copy-mail" click={copyAddress}>
                        <IconCopy />
                        <span>{$t("button.copy")}</span>
                    </ActionButton>
                    <ActionButton id="refresh-mail" click={refreshInbox}>
                        <IconRefresh />
                        <span>refresh</span>
                    </ActionButton>
                    <ActionButton id="test-mail" click={receiveTestCode}>
                        <IconSend />
                        <span>test code</span>
                    </ActionButton>
                    <ActionButton id="wipe-mail" click={wipeInbox}>
                        <IconTrash />
                        <span>new inbox</span>
                    </ActionButton>
                </div>
            </div>

            <div class="subtext">{disclosure}</div>

            <div class="inbox-grid">
                <div class="message-items">
                    {#each messages as item (item.id)}
                        <button
                            class="button msg-button"
                            class:active={selectedMessage?.id === item.id}
                            onclick={() => {
                                hapticSwitch();
                                selectedId = item.id;
                            }}
                        >
                            <span class="msg-subject">{item.subject}</span>
                            <span class="msg-from">{item.from.address}</span>
                        </button>
                    {/each}
                </div>

                {#if selectedMessage}
                    <div class="message-viewer">
                        <div class="viewer-subject">
                            {selectedMessage.subject}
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
        max-width: 620px;
        width: 100%;
        gap: calc(var(--padding) * 2);
        margin: auto;
    }

    .mail-panel {
        display: flex;
        flex-direction: column;
        width: 100%;
        gap: 10px;
    }

    .address-bar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
    }

    .address-box {
        flex: 1;
        min-width: 200px;
        font-family: var(--font-mono);
        font-size: 13.5px;
        color: var(--secondary);
        background: var(--button);
        box-shadow: var(--button-box-shadow);
        padding: 10px 14px;
        border-radius: var(--border-radius);
        user-select: all;
    }

    .address-actions {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
    }

    .inbox-grid {
        display: flex;
        flex-direction: column;
        gap: 8px;
    }

    .message-items {
        display: flex;
        flex-direction: column;
        gap: 6px;
    }

    .msg-button {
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
        font-weight: 600;
        font-size: 13.5px;
    }

    .msg-from {
        font-size: 11.5px;
        opacity: 0.75;
    }

    .message-viewer {
        display: flex;
        flex-direction: column;
        gap: 8px;
        background: var(--button);
        box-shadow: var(--button-box-shadow);
        border-radius: var(--border-radius);
        padding: 14px;
    }

    .viewer-subject {
        font-size: 15px;
        font-weight: 600;
        color: var(--secondary);
    }

    .viewer-body {
        font-size: 13.5px;
        line-height: 1.55;
        color: var(--secondary);
        white-space: pre-wrap;
    }

    .explainer {
        display: flex;
        flex-direction: column;
        gap: calc(var(--padding) * 1.5);
        width: 100%;
    }
</style>
