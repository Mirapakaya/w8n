<!-- SPDX-License-Identifier: CC-BY-NC-SA-4.0 -->
<script lang="ts">
    import { t } from "$lib/i18n/translations";
    import { page } from "$app/state";
    import { browser } from "$app/environment";

    import { createDialog } from "$lib/state/dialogs";
    import { hapticSwitch, hapticConfirm } from "$lib/haptics";
    import type { MascotMood } from "$lib/types/mascot";
    import type { ExpiryOption } from "$lib/types/settings";

    import {
        createSecretKeyString,
        encryptStringInWorker,
        decryptStringInWorker,
    } from "@w8n/core";
    import {
        createGhostNote,
        peekGhostNote,
        readGhostNote,
        burnGhostNote,
        createTextDrop,
        readTextDrop,
        burnTextDrop,
        expiryToHours,
    } from "$lib/api";

    import Mascot from "$components/misc/Mascot.svelte";
    import Switcher from "$components/buttons/Switcher.svelte";
    import ActionButton from "$components/buttons/ActionButton.svelte";
    import BulletExplain from "$components/misc/BulletExplain.svelte";

    import IconNotes from "@tabler/icons-svelte/IconNotes.svelte";
    import IconLock from "@tabler/icons-svelte/IconLock.svelte";
    import IconFlame from "@tabler/icons-svelte/IconFlame.svelte";
    import IconSend from "@tabler/icons-svelte/IconSend.svelte";
    import IconEye from "@tabler/icons-svelte/IconEye.svelte";
    import IconCopy from "@tabler/icons-svelte/IconCopy.svelte";

    let mood: MascotMood = $state("smile");
    let mode: "ghost" | "drop" | "read" = $state("ghost");

    let noteTitle = $state("");
    let noteText = $state("");
    let expiry: ExpiryOption = $state("1d");
    let burnAfterRead = $state(true);
    let dropLanguage = $state("plaintext");

    let lookupToken = $state("");
    let unlockedText = $state("");
    let unlockedMeta = $state("");
    let unlockedCode = $state("");
    let unlockedIsDrop = $state(false);
    let lastBurnTokens: Record<string, string> = $state({});
    let busy = $state(false);

    $effect(() => {
        if (browser) {
            const rawHash = page.url.hash.replace(/^#/, "").trim();
            if (rawHash && rawHash !== lookupToken) {
                lookupToken = rawHash;
                mode = "read";
            }
        }
    });

    const showNotice = (title: string, bodyText: string, m: MascotMood = "error") => {
        mood = m;
        createDialog({
            id: "notes-dialog",
            type: "small",
            mascot: m,
            title,
            bodyText,
            buttons: [
                {
                    text: $t("button.gotit"),
                    main: true,
                    action: () => {
                        mood = "smile";
                    },
                },
            ],
        });
    };

    const handleCreate = async () => {
        if (!noteText.trim() || busy) return;
        busy = true;
        mood = "think";

        try {
            const secretKey = await createSecretKeyString();
            const enc = await encryptStringInWorker(noteText, secretKey);
            const origin = browser ? window.location.origin : "https://w8n.pw";

            if (mode === "ghost") {
                const res = await createGhostNote({
                    ciphertext: enc.ciphertext,
                    iv: enc.iv,
                    burnAfterRead,
                    ttlHours: expiryToHours(expiry),
                });
                lastBurnTokens[res.code] = res.burnToken;
                const url = `${origin}/notes#${res.code}.${secretKey}`;
                mood = "done";
                noteText = "";
                createDialog({
                    id: `ghost-${res.code}`,
                    type: "saving",
                    url,
                    bodyText: `code: ${res.code}.${secretKey}`,
                });
            } else {
                const res = await createTextDrop({
                    title: noteTitle.trim() || "snippet",
                    content: enc.ciphertext,
                    language: dropLanguage,
                    burnAfterRead,
                    encrypted: true,
                    iv: enc.iv,
                    ttlHours: expiryToHours(expiry),
                });
                lastBurnTokens[res.code] = res.burnToken;
                const url = `${origin}/notes#drop:${res.code}.${secretKey}`;
                mood = "done";
                noteText = "";
                noteTitle = "";
                createDialog({
                    id: `drop-${res.code}`,
                    type: "saving",
                    url,
                    bodyText: `drop: ${res.code}.${secretKey}`,
                });
            }
        } catch (err) {
            showNotice(
                "note error",
                err instanceof Error ? err.message : $t("error.general")
            );
        } finally {
            busy = false;
        }
    };

    const handlePeek = async () => {
        const cleaned = lookupToken.trim().replace(/^drop:/i, "");
        const [code] = cleaned.split(".");
        if (!code || busy) return;
        busy = true;
        try {
            const info = await peekGhostNote(code);
            unlockedMeta = info.burnAfterRead
                ? "burn after reading is enabled (1 read left)"
                : `${info.readsLeft} of ${info.maxReads} reads remaining`;
            mood = "question";
        } catch (err) {
            showNotice(
                "lookup",
                err instanceof Error ? err.message : "note not found"
            );
        } finally {
            busy = false;
        }
    };

    const handleUnlock = async () => {
        const raw = lookupToken.trim();
        if (!raw || busy) return;
        busy = true;
        mood = "think";

        try {
            const isDrop = raw.toLowerCase().startsWith("drop:");
            const cleaned = raw.replace(/^drop:/i, "");
            const [code, keyPart] = cleaned.split(".");

            if (!code) {
                throw new Error("enter a valid note code");
            }

            if (isDrop || code.length === 6) {
                const drop = await readTextDrop(code);
                if (drop.encrypted && drop.iv) {
                    if (!keyPart) {
                        throw new Error("missing decryption key after dot");
                    }
                    unlockedText = await decryptStringInWorker(
                        drop.content,
                        drop.iv,
                        keyPart
                    );
                } else {
                    unlockedText = drop.content;
                }
                unlockedCode = code;
                unlockedIsDrop = true;
                unlockedMeta = `${drop.title || "text drop"} (${drop.language})`;
            } else {
                if (!keyPart) {
                    throw new Error("missing decryption key (expected CODE.KEY)");
                }
                const note = await readGhostNote(code);
                unlockedText = await decryptStringInWorker(
                    note.ciphertext,
                    note.iv,
                    keyPart
                );
                unlockedCode = code;
                unlockedIsDrop = false;
                unlockedMeta = note.burned
                    ? "burned from server after this read"
                    : `${note.readsLeft} reads left`;
            }
            mood = "done";
            hapticConfirm();
        } catch (err) {
            showNotice(
                "unlock failed",
                err instanceof Error ? err.message : $t("error.general")
            );
        } finally {
            busy = false;
        }
    };

    const handleBurnNow = async () => {
        const cleaned = lookupToken.trim().replace(/^drop:/i, "");
        const [rawCode] = cleaned.split(".");
        const code = unlockedCode || rawCode;
        if (!code || busy) return;
        busy = true;
        try {
            const token = lastBurnTokens[code];
            if (unlockedIsDrop || code.length === 6) {
                await burnTextDrop(code, token);
            } else {
                await burnGhostNote(code, token);
            }
            unlockedText = "";
            unlockedMeta = "burned from server";
            mood = "fast";
            hapticConfirm();
        } catch (err) {
            showNotice(
                "burn note",
                err instanceof Error ? err.message : "note already burned or requires creator token"
            );
        } finally {
            busy = false;
        }
    };

    const copyUnlocked = async () => {
        if (!unlockedText || !browser || !navigator.clipboard) return;
        await navigator.clipboard.writeText(unlockedText);
        hapticConfirm();
    };
</script>

<svelte:head>
    <title>{$t("tabs.notes")} ~ {$t("general.w8n")}</title>
    <meta
        property="og:title"
        content="{$t('tabs.notes')} ~ {$t('general.w8n')}"
    />
</svelte:head>

<div id="notes-page-container" class="center-column-container">
    <main id="notes-main-content" tabindex="-1" data-first-focus>
        <Mascot {mood} />

        <div class="tool-panel">
            <Switcher big>
                <button
                    class="button"
                    class:active={mode === "ghost"}
                    onclick={() => {
                        hapticSwitch();
                        mode = "ghost";
                    }}
                >
                    ghost note
                </button>
                <button
                    class="button"
                    class:active={mode === "drop"}
                    onclick={() => {
                        hapticSwitch();
                        mode = "drop";
                    }}
                >
                    text drop
                </button>
                <button
                    class="button"
                    class:active={mode === "read"}
                    onclick={() => {
                        hapticSwitch();
                        mode = "read";
                    }}
                >
                    unlock note
                </button>
            </Switcher>

            {#if mode === "ghost" || mode === "drop"}
                {#if mode === "drop"}
                    <div class="input-row">
                        <input
                            class="text-field"
                            bind:value={noteTitle}
                            placeholder="snippet title (optional)"
                            maxlength="120"
                        />
                        <select class="select-field" bind:value={dropLanguage}>
                            <option value="plaintext">plaintext</option>
                            <option value="typescript">typescript</option>
                            <option value="javascript">javascript</option>
                            <option value="python">python</option>
                            <option value="json">json</option>
                            <option value="bash">bash</option>
                            <option value="markdown">markdown</option>
                        </select>
                    </div>
                {/if}

                <textarea
                    class="note-textarea"
                    bind:value={noteText}
                    placeholder="type or paste secret text here... encrypted in your browser before upload"
                    rows="6"
                ></textarea>

                <div class="controls-row">
                    <Switcher>
                        {#each ["1h", "1d", "4d", "7d"] as opt}
                            <button
                                class="button"
                                class:active={expiry === opt}
                                onclick={() => {
                                    hapticSwitch();
                                    expiry = opt as ExpiryOption;
                                }}
                            >
                                {$t(`save.expiry.${opt}`)}
                            </button>
                        {/each}
                    </Switcher>

                    <div class="right-controls">
                        <Switcher>
                            <button
                                class="button"
                                class:active={burnAfterRead}
                                onclick={() => {
                                    hapticSwitch();
                                    burnAfterRead = !burnAfterRead;
                                }}
                            >
                                <IconFlame />
                                {$t("save.burn")}
                            </button>
                        </Switcher>

                        <ActionButton id="create-note" click={handleCreate}>
                            <IconSend />
                            <span>seal &amp; share</span>
                        </ActionButton>
                    </div>
                </div>
            {:else}
                <div class="input-row">
                    <input
                        class="text-field"
                        bind:value={lookupToken}
                        placeholder="paste CODE.KEY or drop:CODE.KEY"
                        spellcheck="false"
                    />
                    <ActionButton id="peek-note" click={handlePeek}>
                        <IconEye />
                        <span>peek</span>
                    </ActionButton>
                    <ActionButton id="unlock-note" click={handleUnlock}>
                        <IconLock />
                        <span>unlock</span>
                    </ActionButton>
                </div>

                {#if unlockedMeta}
                    <div class="subtext">{unlockedMeta}</div>
                {/if}

                {#if unlockedText}
                    <textarea
                        class="note-textarea"
                        readonly
                        value={unlockedText}
                        rows="6"
                    ></textarea>
                    <div class="controls-row">
                        <ActionButton id="copy-note" click={copyUnlocked}>
                            <IconCopy />
                            <span>{$t("button.copy")}</span>
                        </ActionButton>
                        {#if unlockedCode && lastBurnTokens[unlockedCode]}
                            <ActionButton id="burn-note-now" click={handleBurnNow}>
                                <IconFlame />
                                <span>{$t("save.burn")}</span>
                            </ActionButton>
                        {/if}
                    </div>
                {/if}
            {/if}
        </div>

        <div class="explainer">
            <BulletExplain
                title={$t("notes.bullet.purpose.title")}
                description={$t("notes.bullet.purpose.description")}
                icon={IconNotes}
            />
            <BulletExplain
                title={$t("notes.bullet.burn.title")}
                description={$t("notes.bullet.burn.description")}
                icon={IconFlame}
            />
            <BulletExplain
                title={$t("notes.bullet.privacy.title")}
                description={$t("notes.bullet.privacy.description")}
                icon={IconLock}
            />
        </div>
    </main>
</div>

<style>
    #notes-page-container {
        justify-content: unset;
        padding: calc(var(--padding) * 2);
    }

    #notes-main-content {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        max-width: 600px;
        width: 100%;
        gap: calc(var(--padding) * 2);
        margin: auto;
    }

    .tool-panel {
        display: flex;
        flex-direction: column;
        width: 100%;
        gap: 10px;
    }

    .input-row {
        display: flex;
        gap: 6px;
        width: 100%;
        flex-wrap: wrap;
    }

    .text-field,
    .select-field,
    .note-textarea {
        background-color: var(--button);
        color: var(--secondary);
        box-shadow: var(--button-box-shadow);
        border: none;
        border-radius: var(--border-radius);
        padding: 10px 14px;
        font-size: 13.5px;
        font-weight: 500;
        font-family: inherit;
    }

    .text-field {
        flex: 1;
        min-width: 180px;
    }

    .note-textarea {
        width: 100%;
        box-sizing: border-box;
        resize: vertical;
        min-height: 120px;
        font-family: var(--font-mono);
        line-height: 1.5;
    }

    .text-field:focus,
    .select-field:focus,
    .note-textarea:focus {
        outline: 2px solid var(--secondary);
        outline-offset: -1px;
    }

    .controls-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
    }

    .right-controls {
        display: flex;
        gap: 6px;
        align-items: center;
    }

    .explainer {
        display: flex;
        flex-direction: column;
        gap: calc(var(--padding) * 1.5);
        width: 100%;
    }
</style>
