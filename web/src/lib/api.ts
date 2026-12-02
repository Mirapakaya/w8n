// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import { get } from "svelte/store";
import settings from "$lib/state/settings";
import type { ExpiryOption } from "$lib/types/settings";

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

export async function uploadEncryptedShareFiles(params: {
    files: { blob: Blob; name: string }[];
    encrypted: boolean;
    iv?: string;
}): Promise<{
    code: string;
    fileName: string;
    size: number;
    expiresAt: number;
    downloadUrl: string;
}> {
    const form = new FormData();
    for (const item of params.files) {
        form.append("files", item.blob, item.name);
    }
    form.append("encrypted", String(params.encrypted));
    if (params.iv) {
        form.append("iv", params.iv);
    }

    const res = await fetch(`${apiBase()}/share/upload`, {
        method: "POST",
        headers: {
            ...authHeaders(),
        },
        body: form,
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.error || "file upload failed");
    }
    return data;
}

export async function getShareMeta(code: string): Promise<{
    code: string;
    fileName: string;
    size: number;
    mimeType: string;
    encrypted: boolean;
    iv: string | null;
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
    const res = await fetch(`${apiBase()}/ghost/create`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            ...authHeaders(),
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

export async function createTextDrop(params: {
    title: string;
    content: string;
    language: string;
    burnAfterRead: boolean;
    encrypted: boolean;
    iv?: string | null;
}): Promise<{
    code: string;
    burnToken: string;
    expiresAt: number;
}> {
    const res = await fetch(`${apiBase()}/drop`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            ...authHeaders(),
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

export async function shortenUrl(
    url: string,
    customSlug?: string
): Promise<{
    shortUrl: string;
    slug: string;
    targetUrl: string;
    clicks: number;
    expiresAt: number;
}> {
    const res = await fetch(`${apiBase()}/link/shorten`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            ...authHeaders(),
        },
        body: JSON.stringify({ url, customSlug }),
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
}> {
    const res = await fetch(`${apiBase()}/mail/generate`, {
        method: "POST",
        headers: {
            ...authHeaders(),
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
): Promise<{ messages: BurnerMailMessage[] }> {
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
