// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import { get } from "svelte/store";
import { browser } from "$app/environment";
import { officialApiURL } from "$lib/env";
import settings from "$lib/state/settings";
import type { ExpiryOption } from "$lib/types/settings";
import {
    base64UrlToBytes,
    bytesToBase64Url,
    createSecretKeyString,
    decryptStringInWorker,
    encryptStringInWorker,
    openEnvelopeXWingV1,
    solveProofOfWorkInWorker,
    xwingKeygen,
} from "@w8n/core";

export const MAX_CHUNK_BYTES = 8 * 1024 * 1024; // 8 MB max chunk size

export const expiryToHours = (expiry: ExpiryOption): number => {
    switch (expiry) {
        case "1h":
            return 1;
        case "1d":
            return 24;
        case "4d":
            return 96;
        case "7d":
            return 168;
        default:
            return 24;
    }
};

export const currentApiURL = (): string => {
    const s = get(settings);
    if (s.processing.enableCustomInstances && s.processing.customInstanceURL) {
        return s.processing.customInstanceURL;
    }
    return officialApiURL;
};

export const apiBase = (): string => {
    const s = get(settings);
    if (s.processing.enableCustomInstances && s.processing.customInstanceURL) {
        const custom = s.processing.customInstanceURL.replace(/\/+$/, "");
        return custom.endsWith("/api/v1") ? custom : `${custom}/api/v1`;
    }
    return "/api/v1";
};

const authHeaders = (): Record<string, string> => {
    const s = get(settings);
    if (s.processing.enableCustomApiKey && s.processing.customApiKey) {
        return {
            Authorization: `Api-Key ${s.processing.customApiKey}`,
        };
    }
    return {};
};

export async function acquirePowHeaders(): Promise<Record<string, string>> {
    const res = await fetch(`${apiBase()}/pow/challenge`, {
        headers: {
            ...authHeaders(),
        },
    });
    if (!res.ok) {
        throw new Error("could not fetch proof-of-work challenge");
    }
    const challenge = (await res.json()) as {
        token: string;
        difficulty: number;
    };
    const solution = await solveProofOfWorkInWorker(
        challenge.token,
        challenge.difficulty
    );
    return {
        "x-pow-token": challenge.token,
        "x-pow-solution": solution,
    };
}

export async function uploadEncryptedShareFiles(params: {
    files: { blob: Blob; name?: string }[];
    encrypted: boolean;
    iv?: string;
    ttlHours?: number;
    burnAfterRead?: boolean;
    onProgress?: (uploadedBytes: number, totalBytes: number) => void;
}): Promise<{
    code: string;
    fileName: string;
    size: number;
    expiresAt: number;
    downloadUrl: string;
}> {
    if (!params.encrypted || !params.iv) {
        throw new Error("client-encrypted ciphertext and iv are required");
    }
    const item = params.files[0];
    if (!item) {
        throw new Error("no file selected");
    }

    const totalSize = item.blob.size;
    const chunkCount = Math.max(1, Math.ceil(totalSize / MAX_CHUNK_BYTES));
    const pow = await acquirePowHeaders();

    const initRes = await fetch(`${apiBase()}/share/init`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            ...authHeaders(),
            ...pow,
        },
        body: JSON.stringify({
            fileName: "ciphertext.bin",
            mimeType: "application/octet-stream",
            totalSize,
            chunkCount,
            encrypted: true,
            iv: params.iv,
            ttlHours: Math.min(96, Math.max(1, params.ttlHours ?? 96)),
            burnAfterRead: Boolean(params.burnAfterRead),
        }),
    });

    const initData = await initRes.json().catch(() => ({}));
    if (!initRes.ok) {
        throw new Error(initData.error || "could not initialize chunked upload");
    }

    const uploadId = String(initData.uploadId);
    let uploadedBytes = 0;

    for (let idx = 0; idx < chunkCount; idx++) {
        const start = idx * MAX_CHUNK_BYTES;
        const end = Math.min(totalSize, start + MAX_CHUNK_BYTES);
        const slice = item.blob.slice(start, end, "application/octet-stream");

        let chunkOk = false;
        let lastErr = "chunk upload failed";
        for (let attempt = 0; attempt < 2; attempt++) {
            const chunkRes = await fetch(
                `${apiBase()}/share/chunk/${encodeURIComponent(uploadId)}/${idx}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/octet-stream",
                        ...authHeaders(),
                    },
                    body: slice,
                }
            );
            if (chunkRes.ok) {
                chunkOk = true;
                break;
            }
            const errBody = await chunkRes.json().catch(() => ({}));
            lastErr = errBody.error || lastErr;
        }

        if (!chunkOk) {
            throw new Error(lastErr);
        }

        uploadedBytes = end;
        params.onProgress?.(uploadedBytes, totalSize);
    }

    const completeRes = await fetch(
        `${apiBase()}/share/complete/${encodeURIComponent(uploadId)}`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                ...authHeaders(),
            },
            body: JSON.stringify({}),
        }
    );

    const completeData = await completeRes.json().catch(() => ({}));
    if (!completeRes.ok) {
        throw new Error(completeData.error || "could not finalize file upload");
    }
    return completeData;
}

export async function getShareMeta(code: string): Promise<{
    code: string;
    fileName: string;
    size: number;
    mimeType: string;
    encrypted: boolean;
    iv: string | null;
    burnAfterRead?: boolean;
    fileCount: number;
    expiresAt: number;
    downloadUrl: string;
}> {
    const res = await fetch(
        `${apiBase()}/share/info/${encodeURIComponent(code.trim())}`,
        {
            headers: {
                ...authHeaders(),
            },
        }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.error || "share code not found or expired");
    }
    return data;
}

export async function downloadShareBytes(code: string): Promise<Uint8Array> {
    const res = await fetch(
        `${apiBase()}/share/download/${encodeURIComponent(code.trim())}`,
        {
            headers: {
                ...authHeaders(),
            },
        }
    );
    if (!res.ok) {
        throw new Error("download failed or expired");
    }
    const buf = await res.arrayBuffer();
    return new Uint8Array(buf);
}

export async function createGhostNote(params: {
    ciphertext: string;
    iv: string;
    burnAfterRead: boolean;
    maxReads?: number;
    ttlHours?: number;
}): Promise<{
    code: string;
    burnToken: string;
    expiresAt: number;
}> {
    const pow = await acquirePowHeaders();
    const res = await fetch(`${apiBase()}/ghost/create`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            ...authHeaders(),
            ...pow,
        },
        body: JSON.stringify({
            ciphertext: params.ciphertext,
            iv: params.iv,
            burnAfterRead: params.burnAfterRead,
            maxReads: params.maxReads ?? (params.burnAfterRead ? 1 : 25),
            ttlHours: Math.min(96, Math.max(1, params.ttlHours ?? 24)),
        }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.error || "could not save note");
    }
    return data;
}

export async function peekGhostNote(code: string): Promise<{
    exists: boolean;
    burnAfterRead: boolean;
    maxReads: number;
    reads: number;
    readsLeft: number;
    expiresAt: number;
}> {
    const res = await fetch(
        `${apiBase()}/ghost/peek/${encodeURIComponent(code.trim())}`,
        {
            headers: {
                ...authHeaders(),
            },
        }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.error || "note not found or already burned");
    }
    return data;
}

export async function readGhostNote(code: string): Promise<{
    ciphertext: string;
    iv: string;
    burnAfterRead: boolean;
    readsLeft: number;
    burned: boolean;
    expiresAt: number;
}> {
    const res = await fetch(
        `${apiBase()}/ghost/read/${encodeURIComponent(code.trim())}`,
        {
            method: "POST",
            headers: {
                ...authHeaders(),
            },
        }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.error || "note not found or already burned");
    }
    return data;
}

export async function burnGhostNote(
    code: string,
    burnToken?: string
): Promise<{ status: string }> {
    const res = await fetch(
        `${apiBase()}/ghost/${encodeURIComponent(code.trim())}`,
        {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json",
                ...authHeaders(),
            },
            body: JSON.stringify({ burnToken }),
        }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.error || "could not burn note");
    }
    return data;
}

export async function createTextDrop(params: {
    title: string;
    content: string;
    language: string;
    burnAfterRead: boolean;
    encrypted: boolean;
    iv?: string | null;
    ttlHours?: number;
}): Promise<{
    code: string;
    burnToken: string;
    expiresAt: number;
}> {
    const pow = await acquirePowHeaders();
    const res = await fetch(`${apiBase()}/drop`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            ...authHeaders(),
            ...pow,
        },
        body: JSON.stringify(params),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.error || "could not create text drop");
    }
    return data;
}

export async function readTextDrop(code: string): Promise<{
    code: string;
    title: string;
    content: string;
    language: string;
    burnAfterRead: boolean;
    encrypted: boolean;
    iv: string | null;
    expiresAt: number;
}> {
    const res = await fetch(
        `${apiBase()}/drop/${encodeURIComponent(code.trim())}`,
        {
            headers: {
                ...authHeaders(),
            },
        }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.error || "text drop not found or expired");
    }
    return data;
}

export async function burnTextDrop(
    code: string,
    burnToken?: string
): Promise<{ status: string }> {
    const res = await fetch(
        `${apiBase()}/drop/${encodeURIComponent(code.trim())}`,
        {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json",
                ...authHeaders(),
            },
            body: JSON.stringify({ burnToken }),
        }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.error || "could not burn text drop");
    }
    return data;
}

export function validateClientDestinationUrl(rawUrl: string): string {
    const trimmed = (rawUrl || "").trim();
    if (!trimmed || trimmed.length > 2048) {
        throw new Error("enter a valid http:// or https:// destination url");
    }
    let parsed: URL;
    try {
        parsed = new URL(trimmed);
    } catch {
        throw new Error("enter a valid http:// or https:// destination url");
    }
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        throw new Error("only http:// and https:// destination urls are allowed");
    }
    if (parsed.username || parsed.password) {
        throw new Error("urls with embedded credentials are not allowed");
    }
    const host = parsed.hostname.replace(/^\[|\]$/g, "").toLowerCase();
    if (
        !host ||
        host === "localhost" ||
        host.endsWith(".localhost") ||
        host.endsWith(".local") ||
        host.endsWith(".internal") ||
        host === "127.0.0.1" ||
        host === "0.0.0.0" ||
        host === "::1" ||
        host.startsWith("169.254.") ||
        host.startsWith("10.") ||
        host.startsWith("192.168.") ||
        !host.includes(".")
    ) {
        throw new Error("local or private network destinations are not allowed");
    }
    return parsed.toString();
}

export async function shortenUrl(
    url: string,
    customSlug?: string,
    ttlHours?: number,
    burnAfterRead?: boolean
): Promise<{
    shortUrl: string;
    slug: string;
    targetUrl: string;
    secretKey: string;
    clicks: number;
    burnAfterRead: boolean;
    expiresAt: number;
}> {
    const validUrl = validateClientDestinationUrl(url);
    const secretKey = await createSecretKeyString();
    const enc = await encryptStringInWorker(validUrl, secretKey);
    const pow = await acquirePowHeaders();

    const res = await fetch(`${apiBase()}/link/shorten`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            ...authHeaders(),
            ...pow,
        },
        body: JSON.stringify({
            ciphertext: enc.ciphertext,
            iv: enc.iv,
            customSlug,
            ttlHours: Math.min(168, Math.max(1, ttlHours ?? 96)),
            burnAfterRead: Boolean(burnAfterRead),
        }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.error || "could not shorten link");
    }

    const origin = browser ? window.location.origin : "https://w8n.pw";
    const shortUrl = `${origin}/l/${data.slug}#${secretKey}`;

    return {
        shortUrl,
        slug: String(data.slug),
        targetUrl: validUrl,
        secretKey,
        clicks: Number(data.clicks || 0),
        burnAfterRead: Boolean(data.burnAfterRead),
        expiresAt: Number(data.expiresAt),
    };
}

export function parseLinkInputToken(
    rawInput: string
): { slug: string; secretKey?: string } | null {
    const trimmed = (rawInput || "").trim();
    if (!trimmed) return null;

    let hashKey = "";
    let beforeHash = trimmed;
    const hashIdx = trimmed.indexOf("#");
    if (hashIdx !== -1) {
        beforeHash = trimmed.slice(0, hashIdx);
        hashKey = trimmed.slice(hashIdx + 1).trim();
    }

    const pathMatch = beforeHash.match(/\/(?:l|s)\/([A-Za-z0-9_-]{2,32})\/?$/i);
    if (pathMatch) {
        return {
            slug: pathMatch[1].toUpperCase(),
            secretKey: hashKey || undefined,
        };
    }

    const queryMatch = beforeHash.match(/[?&]slug=([A-Za-z0-9_-]{2,32})/i);
    if (queryMatch) {
        return {
            slug: queryMatch[1].toUpperCase(),
            secretKey: hashKey || undefined,
        };
    }

    const dotMatch = trimmed.match(/^([A-Za-z0-9_-]{2,32})\.([A-Za-z0-9_-]{20,})$/);
    if (dotMatch) {
        return {
            slug: dotMatch[1].toUpperCase(),
            secretKey: dotMatch[2],
        };
    }

    if (/^[A-Za-z0-9_-]{2,32}$/.test(beforeHash)) {
        return {
            slug: beforeHash.toUpperCase(),
            secretKey: hashKey || undefined,
        };
    }

    return null;
}

export async function resolvePrivateLink(
    slug: string,
    secretKey: string
): Promise<{
    slug: string;
    targetUrl: string;
    clicks: number;
    burnAfterRead: boolean;
    burned: boolean;
    expiresAt: number;
}> {
    if (!secretKey) {
        throw new Error("missing decryption key in link fragment (#key)");
    }
    const res = await fetch(
        `${apiBase()}/link/resolve/${encodeURIComponent(slug.trim())}`,
        {
            method: "POST",
            headers: {
                ...authHeaders(),
            },
        }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.error || "short link not found or expired");
    }

    const plainUrl = await decryptStringInWorker(
        String(data.ciphertext),
        String(data.iv),
        secretKey.trim()
    );
    const validUrl = validateClientDestinationUrl(plainUrl);

    return {
        slug: String(data.slug),
        targetUrl: validUrl,
        clicks: Number(data.clicks || 0),
        burnAfterRead: Boolean(data.burnAfterRead),
        burned: Boolean(data.burned),
        expiresAt: Number(data.expiresAt),
    };
}

export async function getLinkStats(
    slugOrUrl: string,
    explicitKey?: string
): Promise<{
    slug: string;
    targetUrl: string;
    clicks: number;
    burnAfterRead: boolean;
    createdAt: number;
    expiresAt: number;
}> {
    const parsed = parseLinkInputToken(slugOrUrl);
    if (!parsed) {
        throw new Error("enter a valid short link code or url");
    }
    const keyToUse = explicitKey || parsed.secretKey;

    const res = await fetch(
        `${apiBase()}/link/stats/${encodeURIComponent(parsed.slug)}`,
        {
            headers: {
                ...authHeaders(),
            },
        }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.error || "short link not found");
    }

    let targetUrl = "(encrypted destination)";
    if (keyToUse && data.ciphertext && data.iv) {
        try {
            const decrypted = await decryptStringInWorker(
                String(data.ciphertext),
                String(data.iv),
                keyToUse
            );
            targetUrl = validateClientDestinationUrl(decrypted);
        } catch {
            targetUrl = "(invalid decryption key)";
        }
    }

    return {
        slug: String(data.slug),
        targetUrl,
        clicks: Number(data.clicks || 0),
        burnAfterRead: Boolean(data.burnAfterRead),
        createdAt: Number(data.createdAt),
        expiresAt: Number(data.expiresAt),
    };
}

export interface BurnerMailMessage {
    id: string;
    from: { address: string; name: string };
    to?: string;
    subject: string;
    intro: string;
    text: string;
    verificationCode?: string;
    createdAt: string;
}

export function extractVerificationCode(text: string, subject: string): string | undefined {
    const combined = `${subject}\n${text}`;
    const match = combined.match(/\b(\d{4,8})\b/);
    return match ? match[1] : undefined;
}

export async function generateBurnerMailbox(): Promise<{
    address: string;
    sessionRef: string;
    expiresAt: number;
    smtpListening: boolean;
    secretKey: Uint8Array;
}> {
    const keypair = xwingKeygen();
    const publicKeyB64 = bytesToBase64Url(keypair.publicKey);
    const pow = await acquirePowHeaders();

    const res = await fetch(`${apiBase()}/mail/generate`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            ...authHeaders(),
            ...pow,
        },
        body: JSON.stringify({
            publicKeyB64,
            ttlMinutes: 60,
        }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.error || "could not create disposable inbox");
    }
    return {
        address: String(data.address),
        sessionRef: String(data.sessionRef),
        expiresAt: Number(data.expiresAt),
        smtpListening: Boolean(data.smtpListening),
        secretKey: keypair.secretKey,
    };
}

export async function getBurnerInbox(
    sessionRef: string,
    secretKey: Uint8Array
): Promise<{
    messages: BurnerMailMessage[];
    smtpListening: boolean;
    address: string;
    expiresAt: number;
}> {
    const res = await fetch(
        `${apiBase()}/mail/${encodeURIComponent(sessionRef)}/inbox`,
        {
            headers: {
                ...authHeaders(),
            },
        }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.error || "inbox session expired");
    }

    const sealedList = Array.isArray(data.sealedMessages) ? data.sealedMessages : [];
    const unsealedMessages: BurnerMailMessage[] = [];

    for (const item of sealedList) {
        if (!item || typeof item.sealedEnvelopeB64 !== "string") continue;
        try {
            const sealedBytes = base64UrlToBytes(item.sealedEnvelopeB64);
            const plainBytes = openEnvelopeXWingV1(sealedBytes, secretKey);
            const parsed = JSON.parse(new TextDecoder().decode(plainBytes)) as {
                id?: string;
                from?: { address?: string; name?: string };
                to?: string;
                subject?: string;
                text?: string;
                receivedAt?: number;
            };
            const subject = String(parsed.subject || "(no subject)");
            const text = String(parsed.text || "");
            const code = extractVerificationCode(text, subject);
            unsealedMessages.push({
                id: String(parsed.id || item.id || ""),
                from: {
                    address: String(parsed.from?.address || "unknown@sender.invalid"),
                    name: String(parsed.from?.name || "sender"),
                },
                to: parsed.to ? String(parsed.to) : undefined,
                subject,
                intro: text.slice(0, 120),
                text,
                verificationCode: code,
                createdAt: new Date(
                    Number(parsed.receivedAt || item.receivedAt || Date.now())
                ).toISOString(),
            });
        } catch {
            // Skip any message not sealed to our current inbox keypair
        }
    }

    return {
        messages: unsealedMessages,
        smtpListening: Boolean(data.smtpListening),
        address: String(data.address || ""),
        expiresAt: Number(data.expiresAt || 0),
    };
}

export async function deleteBurnerInbox(sessionRef: string): Promise<void> {
    await fetch(`${apiBase()}/mail/${encodeURIComponent(sessionRef)}`, {
        method: "DELETE",
        headers: {
            ...authHeaders(),
        },
    });
}

export async function saveBoardSnapshot(
    roomId: string,
    dataUrl: string,
    roomKey: string
): Promise<{ success: boolean; roomId: string; updatedAt: number }> {
    if (!roomKey) {
        throw new Error("missing board room key");
    }
    const enc = await encryptStringInWorker(dataUrl, roomKey);
    const pow = await acquirePowHeaders();
    const res = await fetch(`${apiBase()}/board/snapshot`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            ...authHeaders(),
            ...pow,
        },
        body: JSON.stringify({
            roomId,
            ciphertext: enc.ciphertext,
            iv: enc.iv,
        }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.error || "could not save board snapshot");
    }
    return {
        success: Boolean(data.success),
        roomId: String(data.roomId || roomId),
        updatedAt: Number(data.updatedAt || Date.now()),
    };
}

export async function loadBoardSnapshot(
    roomId: string,
    roomKey: string
): Promise<{
    roomId: string;
    dataUrl: string | null;
}> {
    if (!roomKey) {
        return { roomId, dataUrl: null };
    }
    const res = await fetch(
        `${apiBase()}/board/snapshot/${encodeURIComponent(roomId.trim())}`,
        {
            headers: {
                ...authHeaders(),
            },
        }
    );
    const data = await res.json().catch(() => ({ ciphertext: null, iv: null }));
    if (!res.ok || typeof data.ciphertext !== "string" || typeof data.iv !== "string") {
        return { roomId, dataUrl: null };
    }
    try {
        const decrypted = await decryptStringInWorker(
            data.ciphertext,
            data.iv,
            roomKey
        );
        return {
            roomId,
            dataUrl: decrypted,
        };
    } catch {
        return { roomId, dataUrl: null };
    }
}

export async function acquireMeetIceServers(): Promise<{
    iceServers: RTCIceServer[];
    ttlSeconds: number;
    maxPeers: number;
}> {
    const pow = await acquirePowHeaders();
    const res = await fetch(`${apiBase()}/meet/ice`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            ...authHeaders(),
            ...pow,
        },
        body: JSON.stringify({}),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !Array.isArray(data.iceServers)) {
        throw new Error(data.error || "could not fetch stun/turn credentials");
    }
    return {
        iceServers: data.iceServers as RTCIceServer[],
        ttlSeconds: Number(data.ttlSeconds || 3600),
        maxPeers: Number(data.maxPeers || 4),
    };
}
