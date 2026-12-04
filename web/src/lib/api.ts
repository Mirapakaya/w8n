// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import { get } from "svelte/store";
import { browser } from "$app/environment";
import { officialApiURL } from "$lib/env";
import settings from "$lib/state/settings";
import type { ExpiryOption } from "$lib/types/settings";
import { solveProofOfWork } from "@w8n/core";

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
            return 96;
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

const POW_WORKER_SRC = `
self.onmessage = async (ev) => {
    const { token, difficulty } = ev.data;
    const enc = new TextEncoder();
    const countLeadingZeros = (bytes) => {
        let bits = 0;
        for (let i = 0; i < bytes.byteLength; i++) {
            const b = bytes[i];
            if (b === 0) {
                bits += 8;
            } else {
                bits += Math.clz32(b) - 24;
                break;
            }
        }
        return bits;
    };
    for (let nonce = 0; nonce < 2000000; nonce++) {
        const sol = nonce.toString(36);
        const buf = await crypto.subtle.digest("SHA-256", enc.encode(token + ":" + sol));
        if (countLeadingZeros(new Uint8Array(buf)) >= difficulty) {
            self.postMessage({ solution: sol });
            return;
        }
    }
    self.postMessage({ error: "pow solver budget exceeded" });
};
`;

async function solvePowInWorkerOrThread(
    token: string,
    difficulty: number
): Promise<string> {
    if (browser && typeof Worker !== "undefined" && typeof Blob !== "undefined") {
        try {
            return await new Promise<string>((resolve, reject) => {
                const blob = new Blob([POW_WORKER_SRC], {
                    type: "application/javascript",
                });
                const url = URL.createObjectURL(blob);
                const worker = new Worker(url);
                const cleanup = () => {
                    worker.terminate();
                    URL.revokeObjectURL(url);
                };
                worker.onmessage = (ev) => {
                    cleanup();
                    if (ev.data?.solution) {
                        resolve(String(ev.data.solution));
                    } else {
                        reject(new Error(ev.data?.error || "pow worker failed"));
                    }
                };
                worker.onerror = () => {
                    cleanup();
                    reject(new Error("pow worker error"));
                };
                worker.postMessage({ token, difficulty });
            });
        } catch {
            // Fall back to in-thread WebCrypto solver if blob worker is unavailable
        }
    }
    return solveProofOfWork(token, difficulty);
}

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
    const solution = await solvePowInWorkerOrThread(
        challenge.token,
        challenge.difficulty
    );
    return {
        "x-pow-token": challenge.token,
        "x-pow-solution": solution,
    };
}

export async function uploadEncryptedShareFiles(params: {
    files: { blob: Blob; name: string }[];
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
            fileName: item.name,
            mimeType: item.blob.type || "application/octet-stream",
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

export async function shortenUrl(
    url: string,
    customSlug?: string,
    ttlHours?: number
): Promise<{
    shortUrl: string;
    slug: string;
    targetUrl: string;
    clicks: number;
    expiresAt: number;
}> {
    const pow = await acquirePowHeaders();
    const res = await fetch(`${apiBase()}/link/shorten`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            ...authHeaders(),
            ...pow,
        },
        body: JSON.stringify({ url, customSlug, ttlHours }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.error || "could not shorten link");
    }
    return data;
}

export async function getLinkStats(slug: string): Promise<{
    slug: string;
    targetUrl: string;
    clicks: number;
    createdAt: number;
    expiresAt: number;
}> {
    const res = await fetch(
        `${apiBase()}/link/stats/${encodeURIComponent(slug.trim())}`,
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
    return data;
}

export interface BurnerMailMessage {
    id: string;
    from: { address: string; name: string };
    subject: string;
    intro: string;
    text: string;
    createdAt: string;
}

export async function generateBurnerMailbox(): Promise<{
    address: string;
    sessionRef: string;
    expiresAt: number;
    mode?: string;
    securityDisclosure?: string;
}> {
    const pow = await acquirePowHeaders();
    const res = await fetch(`${apiBase()}/mail/generate`, {
        method: "POST",
        headers: {
            ...authHeaders(),
            ...pow,
        },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.error || "could not create disposable inbox");
    }
    return data;
}

export async function getBurnerInbox(
    sessionRef: string
): Promise<{
    messages: BurnerMailMessage[];
    mode?: string;
    securityDisclosure?: string;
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
    return data;
}

export async function simulateBurnerEmail(
    sessionRef: string
): Promise<{ message: BurnerMailMessage }> {
    const res = await fetch(
        `${apiBase()}/mail/${encodeURIComponent(sessionRef)}/simulate`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                ...authHeaders(),
            },
            body: JSON.stringify({}),
        }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.error || "could not deliver test email");
    }
    return data;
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
    dataUrl: string
): Promise<{ success: boolean; roomId: string }> {
    const pow = await acquirePowHeaders();
    const res = await fetch(`${apiBase()}/board/snapshot`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            ...authHeaders(),
            ...pow,
        },
        body: JSON.stringify({ roomId, state: dataUrl }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.error || "could not save board snapshot");
    }
    return data;
}

export async function loadBoardSnapshot(roomId: string): Promise<{
    roomId: string;
    dataUrl: string | null;
}> {
    const res = await fetch(
        `${apiBase()}/board/snapshot/${encodeURIComponent(roomId.trim())}`,
        {
            headers: {
                ...authHeaders(),
            },
        }
    );
    const data = await res.json().catch(() => ({ state: null }));
    if (!res.ok) {
        return { roomId, dataUrl: null };
    }
    return {
        roomId,
        dataUrl: typeof data.state === "string" ? data.state : null,
    };
}
