<!-- SPDX-License-Identifier: CC-BY-NC-SA-4.0 -->
<script lang="ts">
    import { onMount } from "svelte";
    import { t } from "$lib/i18n/translations";
    import { browser } from "$app/environment";
    import { replaceState } from "$app/navigation";

    import settings from "$lib/state/settings";
    import { link } from "$lib/state/omnibox";
    import { createDialog } from "$lib/state/dialogs";
    import type { MascotMood } from "$lib/types/mascot";

    import {
        createSecretKeyString,
        encryptStreamInWorker,
        decryptStreamInWorker,
        encryptStringInWorker,
        decryptStringInWorker,
    } from "@w8n/core";
    import {
        uploadEncryptedShareFiles,
        getShareMeta,
        downloadShareBytes,
        createGhostNote,
        readGhostNote,
        shortenUrl,
        resolvePrivateLink,
        expiryToHours,
    } from "$lib/api";

    import Omnibox from "$components/save/Omnibox.svelte";
    import Mascot from "$components/misc/Mascot.svelte";
    import ToolPage from "$components/tools/ToolPage.svelte";
    import DropReceiver from "$components/misc/DropReceiver.svelte";

    let mood: MascotMood = $state("smile");
    let dropFiles: FileList | undefined = $state();
    let draggedOver = $state(false);
    let filePickerInput: HTMLInputElement | undefined = $state();

    const showErrorDialog = (message: string) => {
        mood = "error";
        createDialog({
            id: "share-error",
            type: "small",
            mascot: "error",
            bodyText: message,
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

    const uploadFilesList = async (fileList: FileList | File[]) => {
        const items = Array.from(fileList);
        if (items.length === 0) return;

        mood = "think";
        try {
            const secretKey = await createSecretKeyString();
            const fileFile = items[0];
            const rawBuf = new Uint8Array(await fileFile.arrayBuffer());
            const enc = await encryptStreamInWorker(rawBuf, secretKey, {
                fileName: fileFile.name,
                mimeType: fileFile.type || "application/octet-stream",
                size: rawBuf.byteLength,
            });

            const cipherBlob = new Blob(
                [enc.ciphertextBytes as unknown as BlobPart],
                {
                    type: "application/octet-stream",
                }
            );

            const res = await uploadEncryptedShareFiles({
                files: [{ blob: cipherBlob }],
                encrypted: true,
                iv: enc.iv,
                ttlHours: expiryToHours($settings.save.defaultExpiry),
                burnAfterRead: $settings.save.burnAfterReading,
            });

            const origin = browser ? window.location.origin : "https://w8n.pw";
            const shareUrl = `${origin}/#share=${res.code}.${secretKey}`;

            mood = "done";
            createDialog({
                id: `share-ready-${res.code}`,
                type: "saving",
                url: shareUrl,
                bodyText: `${fileFile.name} (${res.code})`,
            });
        } catch (err) {
            showErrorDialog(
                err instanceof Error ? err.message : $t("error.general")
            );
        }
    };

    const handleDropFiles = () => {
        if (dropFiles && dropFiles.length > 0) {
            uploadFilesList(dropFiles);
        }
    };

    const handlePickFileClick = () => {
        filePickerInput?.click();
    };

    const handlePickerChange = () => {
        if (filePickerInput?.files && filePickerInput.files.length > 0) {
            uploadFilesList(filePickerInput.files);
            filePickerInput.value = "";
        }
    };

    const unlockShareToken = async (code: string, secretKey?: string) => {
        mood = "think";
        try {
            const meta = await getShareMeta(code);
            const rawBytes = await downloadShareBytes(code);

            let outBytes = rawBytes;
            let resolvedName = meta.fileName || `w8n_${code}`;
            let resolvedMime = meta.mimeType || "application/octet-stream";

            if (meta.encrypted) {
                if (!secretKey) {
                    throw new Error(
                        "missing decryption key in share link (expected CODE.KEY)"
                    );
                }
                const streamResult = await decryptStreamInWorker(
                    rawBytes,
                    secretKey
                );
                outBytes = streamResult.bytes;
                if (streamResult.metadata?.fileName) {
                    resolvedName = streamResult.metadata.fileName;
                }
                if (streamResult.metadata?.mimeType) {
                    resolvedMime = streamResult.metadata.mimeType;
                }
            }

            const decryptedFile = new File(
                [outBytes as unknown as BlobPart],
                resolvedName,
                {
                    type: resolvedMime,
                }
            );

            mood = "done";
            $link = "";
            createDialog({
                id: `share-download-${code}`,
                type: "saving",
                file: decryptedFile,
                bodyText: `${resolvedName} (${Math.max(1, Math.round(outBytes.byteLength / 1024))} KB)`,
            });
        } catch (err) {
            showErrorDialog(
                err instanceof Error ? err.message : $t("error.general")
            );
        }
    };

    const unlockNoteToken = async (code: string, secretKey: string) => {
        mood = "think";
        try {
            const note = await readGhostNote(code);
            const plain = await decryptStringInWorker(
                note.ciphertext,
                note.iv,
                secretKey
            );

            mood = "done";
            $link = "";
            createDialog({
                id: `note-read-${code}`,
                type: "small",
                mascot: "done",
                title: `note ${code}`,
                bodyText: plain,
                bodySubText: note.burned
                    ? "this note has been burned from the server"
                    : `${note.readsLeft} reads remaining`,
                buttons: [
                    {
                        text: $t("button.copy"),
                        main: false,
                        action: async () => {
                            if (browser && navigator.clipboard) {
                                await navigator.clipboard.writeText(plain);
                            }
                        },
                    },
                    {
                        text: $t("button.done"),
                        main: true,
                        action: () => {},
                    },
                ],
            });
        } catch (err) {
            showErrorDialog(
                err instanceof Error ? err.message : $t("error.general")
            );
        }
    };

    const handleOmniboxSubmit = async (rawInput: string) => {
        const input = (rawInput || "").trim();
        if (!input) return;

        // 1. Check if input is a share link or share token: share=CODE.KEY or CODE.KEY
        const shareMatch = input.match(
            /(?:share=|share:)([A-Za-z0-9_-]{4,12})(?:\.([A-Za-z0-9_-]+))?/i
        );
        if (shareMatch) {
            await unlockShareToken(shareMatch[1], shareMatch[2]);
            return;
        }

        const noteMatch = input.match(
            /(?:note=|note:|\/notes#)([A-Za-z0-9_-]{6,12})\.([A-Za-z0-9_-]+)/i
        );
        if (noteMatch) {
            await unlockNoteToken(noteMatch[1], noteMatch[2]);
            return;
        }

        const privateLinkMatch = input.match(
            /\/(?:l|s)\/([A-Za-z0-9_-]{2,32})#([A-Za-z0-9_-]{20,})/i
        );
        if (privateLinkMatch) {
            mood = "think";
            try {
                const resolved = await resolvePrivateLink(
                    privateLinkMatch[1],
                    privateLinkMatch[2]
                );
                mood = "done";
                $link = "";
                createDialog({
                    id: `link-resolved-${resolved.slug}`,
                    type: "saving",
                    url: resolved.targetUrl,
                    bodyText: `${resolved.slug} -> ${resolved.targetUrl}`,
                });
            } catch (err) {
                showErrorDialog(
                    err instanceof Error ? err.message : $t("error.general")
                );
            }
            return;
        }

        const dotTokenMatch = input.match(
            /^([A-Za-z0-9]{6,8})\.([A-Za-z0-9_-]{20,})$/
        );
        if (dotTokenMatch) {
            const codePart = dotTokenMatch[1];
            const keyPart = dotTokenMatch[2];
            if (codePart.length === 6) {
                await unlockShareToken(codePart, keyPart);
            } else {
                await unlockNoteToken(codePart, keyPart);
            }
            return;
        }

        // 2. Check if input is a 6-character pickup code
        if (/^[A-Za-z0-9]{6}$/.test(input)) {
            await unlockShareToken(input.toUpperCase());
            return;
        }

        // 3. Check if input is an http(s) URL -> Trim Link
        if (/^https?:\/\/\S+$/i.test(input)) {
            mood = "think";
            try {
                const res = await shortenUrl(
                    input,
                    undefined,
                    expiryToHours($settings.save.defaultExpiry),
                    $settings.save.burnAfterReading
                );
                mood = "done";
                $link = "";
                createDialog({
                    id: `short-url-${res.slug}`,
                    type: "saving",
                    url: res.shortUrl,
                    bodyText: `${res.slug} -> ${res.targetUrl}`,
                });
            } catch (err) {
                showErrorDialog(
                    err instanceof Error ? err.message : $t("error.general")
                );
            }
            return;
        }

        // 4. Otherwise treat input as an encrypted Ghost Note from the omnibox
        mood = "think";
        try {
            const secretKey = await createSecretKeyString();
            const enc = await encryptStringInWorker(input, secretKey);
            const res = await createGhostNote({
                ciphertext: enc.ciphertext,
                iv: enc.iv,
                burnAfterRead: $settings.save.burnAfterReading,
                ttlHours: expiryToHours($settings.save.defaultExpiry),
            });

            const origin = browser ? window.location.origin : "https://w8n.pw";
            const noteUrl = `${origin}/notes#${res.code}.${secretKey}`;

            mood = "done";
            $link = "";
            createDialog({
                id: `note-created-${res.code}`,
                type: "saving",
                url: noteUrl,
                bodyText: `note code: ${res.code}.${secretKey}`,
            });
        } catch (err) {
            showErrorDialog(
                err instanceof Error ? err.message : $t("error.general")
            );
        }
    };

    const consumeLocationHash = () => {
        if (!browser) return;
        const rawHash = window.location.hash.replace(/^#/, "").trim();
        if (!rawHash) return;
        if (
            /^(?:share=|share:|note=|note:)/i.test(rawHash) ||
            /^([A-Za-z0-9]{6,8})\.([A-Za-z0-9_-]{20,})$/.test(rawHash)
        ) {
            const cleanUrl = window.location.pathname + window.location.search;
            try {
                replaceState(cleanUrl, {});
            } catch {
                window.history.replaceState(window.history.state, "", cleanUrl);
            }
            handleOmniboxSubmit(rawHash);
        }
    };

    onMount(() => {
        consumeLocationHash();
        window.addEventListener("hashchange", consumeLocationHash);
        return () => {
            window.removeEventListener("hashchange", consumeLocationHash);
        };
    });
</script>

<svelte:head>
    <title>{$t("general.w8n")}</title>
    <meta property="og:title" content={$t("general.w8n")} />
</svelte:head>

<input
    type="file"
    class="hidden-file-picker"
    bind:this={filePickerInput}
    onchange={handlePickerChange}
    aria-hidden="true"
    tabindex="-1"
/>

<DropReceiver
    id="w8n-share-container"
    bind:files={dropFiles}
    bind:draggedOver
    onDrop={handleDropFiles}
>
    <ToolPage id="share" centered>
        <main id="w8n-share">
            <Mascot {mood} />
            <Omnibox
                onSubmit={handleOmniboxSubmit}
                onPickFile={handlePickFileClick}
            />
        </main>
        <div id="terms-note">
            {$t("save.terms.note.agreement")}
            <a href="/about/terms">{$t("save.terms.note.link")}</a>
        </div>
    </ToolPage>
</DropReceiver>

<style>
    .hidden-file-picker {
        display: none;
    }

    :global(#w8n-share-container) {
        display: flex;
        flex-direction: column;
        width: 100%;
        min-height: 100%;
    }

    #w8n-share {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        width: 100%;
        gap: 15px;
    }

    #terms-note {
        color: var(--gray);
        font-size: 12px;
        text-align: center;
        padding-top: 6px;
        font-weight: 500;
        overflow-wrap: anywhere;
    }

    @media screen and (max-width: 535px) {
        #terms-note {
            font-size: 11px;
        }
    }
</style>
