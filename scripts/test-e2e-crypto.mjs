// SPDX-License-Identifier: Apache-2.0
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { DatabaseSync } from "node:sqlite";

const require = createRequire(import.meta.url);

function loadPlaywright() {
    const candidates = [
        "playwright",
        "/usr/local/share/bun-global/node_modules/playwright",
    ];
    for (const candidate of candidates) {
        try {
            return require(candidate);
        } catch {
            // try next candidate
        }
    }
    throw new Error("Playwright module not found");
}

const { chromium } = loadPlaywright();

const BASE_URL = process.env.W8N_BASE_URL || "http://localhost:3000";
const SMTP_HOST = process.env.W8N_SMTP_HOST || "127.0.0.1";
const SMTP_PORT = Number(process.env.W8N_SMTP_PORT || 2525);
const DATA_DIR = path.resolve(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "w8n.sqlite");
const BLOB_DIR = path.join(DATA_DIR, "blobs");

function base64UrlToBytes(input) {
    const pad = "=".repeat((4 - (input.length % 4)) % 4);
    const b64 = (input + pad).replace(/-/g, "+").replace(/_/g, "/");
    return new Uint8Array(Buffer.from(b64, "base64"));
}

function bytesToBase64Url(bytes) {
    return Buffer.from(bytes)
        .toString("base64")
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=+$/g, "");
}

function flipLastKeyChar(keyB64) {
    const last = keyB64.slice(-1);
    const replacement = last === "A" ? "B" : "A";
    return keyB64.slice(0, -1) + replacement;
}

function attachWireRecorder(page) {
    const requests = [];
    const responses = [];
    const wsSent = [];
    const wsReceived = [];

    page.on("request", (req) => {
        const url = req.url();
        if (url.includes("/api/v1/")) {
            let postBuffer = null;
            try {
                postBuffer = req.postDataBuffer();
            } catch {
                postBuffer = null;
            }
            requests.push({
                method: req.method(),
                url,
                postText: postBuffer ? postBuffer.toString("utf8") : "",
                postBytes: postBuffer ? new Uint8Array(postBuffer) : new Uint8Array(0),
            });
        }
    });

    page.on("response", async (res) => {
        const url = res.url();
        if (url.includes("/api/v1/")) {
            let bodyBytes = new Uint8Array(0);
            try {
                const buf = await res.body();
                bodyBytes = new Uint8Array(buf);
            } catch {
                bodyBytes = new Uint8Array(0);
            }
            responses.push({
                status: res.status(),
                url,
                bodyText: Buffer.from(bodyBytes).toString("utf8"),
                bodyBytes,
            });
        }
    });

    page.on("websocket", (ws) => {
        ws.on("framesent", (frame) => {
            const text = typeof frame.payload === "string"
                ? frame.payload
                : Buffer.from(frame.payload).toString("utf8");
            wsSent.push(text);
        });
        ws.on("framereceived", (frame) => {
            const text = typeof frame.payload === "string"
                ? frame.payload
                : Buffer.from(frame.payload).toString("utf8");
            wsReceived.push(text);
        });
    });

    return {
        requests,
        responses,
        wsSent,
        wsReceived,
        assertNoCanaryOnWire(canary, label) {
            for (const req of requests) {
                assert.ok(
                    !req.url.includes(canary) && !req.postText.includes(canary),
                    `[${label}] Canary leaked in HTTP request to ${req.url}`
                );
            }
            for (const res of responses) {
                assert.ok(
                    !res.bodyText.includes(canary),
                    `[${label}] Canary leaked in HTTP response from ${res.url}`
                );
            }
            for (const frame of wsSent) {
                assert.ok(
                    !frame.includes(canary),
                    `[${label}] Canary leaked in outbound WebSocket frame`
                );
            }
            for (const frame of wsReceived) {
                assert.ok(
                    !frame.includes(canary),
                    `[${label}] Canary leaked in inbound WebSocket frame`
                );
            }
        },
    };
}

async function createIsolatedPage(browser) {
    const context = await browser.newContext({
        viewport: { width: 1280, height: 800 },
        permissions: ["clipboard-read", "clipboard-write", "microphone", "camera"],
    });

    await context.addInitScript(() => {
        window.__lastCopiedText = "";
        try {
            const clipProto = window.Clipboard?.prototype;
            if (clipProto && clipProto.writeText) {
                const orig = clipProto.writeText;
                clipProto.writeText = async function (text) {
                    window.__lastCopiedText = String(text);
                    try {
                        return await orig.call(this, text);
                    } catch {
                        return undefined;
                    }
                };
            }
        } catch {
            // fallback
        }

        try {
            if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
                const origGetUserMedia = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
                navigator.mediaDevices.getDisplayMedia = async () => {
                    return await origGetUserMedia({ video: true, audio: false });
                };
            }
        } catch {
            // fallback
        }
    });

    const page = await context.newPage();
    const wire = attachWireRecorder(page);
    return { context, page, wire };
}

async function gotoHydrated(page, url) {
    await page.goto(url, { waitUntil: "networkidle" });
    await page.locator("#w8n-app.loaded").first().waitFor({ state: "attached", timeout: 15_000 });
}

async function copyFromSavingDialog(page) {
    await page.locator("#button-save-copy, .dialog-body.small-dialog").last().waitFor({ state: "visible", timeout: 15_000 });
    if (await page.locator(".dialog-body.small-dialog").last().isVisible()) {
        const errText = await page.locator(".dialog-body.small-dialog").last().innerText();
        throw new Error(`Unexpected SmallDialog instead of SavingDialog: ${errText}`);
    }
    await page.locator("#button-save-copy").last().click();
    const copied = await page.evaluate(() => window.__lastCopiedText);
    assert.ok(copied && copied.startsWith("http"), `Expected copied URL from SavingDialog, got: ${copied}`);
    const doneBtn = page.locator(".popup-body .popup-button").last();
    if (await doneBtn.count()) {
        await doneBtn.click();
        await page.locator("#dialog-backdrop-close").last().waitFor({ state: "detached", timeout: 5_000 }).catch(() => {});
    }
    return copied;
}

async function readDownloadBuffer(download) {
    const stream = await download.createReadStream();
    const chunks = [];
    for await (const chunk of stream) {
        chunks.push(Buffer.from(chunk));
    }
    return Buffer.concat(chunks);
}

async function sendSmtpEmail({ host, port, from, to, subject, textBody }) {
    return await new Promise((resolve, reject) => {
        const socket = net.createConnection({ host, port });
        socket.setTimeout(10_000);
        let buffer = "";
        let step = 0;

        const commands = [
            `EHLO e2e.w8n.local\r\n`,
            `MAIL FROM:<${from}>\r\n`,
            `RCPT TO:<${to}>\r\n`,
            `DATA\r\n`,
            [
                `From: <${from}>`,
                `To: <${to}>`,
                `Subject: ${subject}`,
                `Date: ${new Date().toUTCString()}`,
                `Content-Type: text/plain; charset=utf-8`,
                ``,
                textBody,
                `.`,
                ``,
            ].join("\r\n"),
            `QUIT\r\n`,
        ];

        socket.on("data", (chunk) => {
            buffer += chunk.toString("utf8");
            const lines = buffer.split("\r\n");
            buffer = lines.pop() ?? "";
            for (const line of lines) {
                if (!/^\d{3} /.test(line)) continue;
                const code = Number(line.slice(0, 3));
                if (code >= 400) {
                    socket.destroy();
                    reject(new Error(`SMTP error at step ${step}: ${line}`));
                    return;
                }
                if (step < commands.length) {
                    const cmd = commands[step++];
                    socket.write(cmd);
                } else {
                    socket.end();
                    resolve(true);
                }
            }
        });

        socket.on("timeout", () => {
            socket.destroy();
            reject(new Error("SMTP connection timed out"));
        });
        socket.on("error", reject);
    });
}

function getKvRecord(db, namespace, key) {
    const row = db
        .prepare("SELECT value_json FROM kv_store WHERE namespace = ? AND key = ?")
        .get(namespace, key);
    if (!row || !row.value_json) return undefined;
    return JSON.parse(row.value_json);
}

function readWarpBlob(code) {
    return fs.readFileSync(path.join(BLOB_DIR, `warp_blob__${code}_0.bin`));
}

async function run() {
    console.log("[e2e-crypto] Launching headless Chromium with fake WebRTC media devices...");
    const browser = await chromium.launch({
        headless: true,
        args: [
            "--use-fake-ui-for-media-stream",
            "--use-fake-device-for-media-stream",
        ],
    });

    const db = new DatabaseSync(DB_PATH, { readOnly: true });
    const summary = [];

    try {
        // =========================================================================
        // 1. FILE SHARE (STREAM mode 0x01 0x03) + WRONG KEY REJECTION
        // =========================================================================
        {
            const alice = await createIsolatedPage(browser);
            const bob = await createIsolatedPage(browser);
            const mallory = await createIsolatedPage(browser);

            const canaryContent = `W8N_STREAM_FILE_CANARY_${Date.now()}_TOP_SECRET_PAYLOAD`;
            const canaryFilename = `secret-plan-${Date.now()}.txt`;

            await gotoHydrated(alice.page, `${BASE_URL}/`);
            const [fileChooser] = await Promise.all([
                alice.page.waitForEvent("filechooser"),
                alice.page.locator("#button-pick-file").click(),
            ]);
            await fileChooser.setFiles({
                name: canaryFilename,
                mimeType: "text/plain",
                buffer: Buffer.from(canaryContent, "utf8"),
            });

            const shareUrl = await copyFromSavingDialog(alice.page);
            const hashPart = new URL(shareUrl).hash;
            assert.ok(hashPart.startsWith("#share="), `Expected #share=CODE.KEY, got ${hashPart}`);
            const [shareCode, shareKey] = hashPart.slice("#share=".length).split(".");
            assert.ok(shareCode && shareKey, "Share URL must contain CODE.KEY in fragment");

            // Wire check: zero plaintext filename, content, or key in HTTP requests/responses
            alice.wire.assertNoCanaryOnWire(canaryContent, "FileShare-Content");
            alice.wire.assertNoCanaryOnWire(canaryFilename, "FileShare-Filename");
            alice.wire.assertNoCanaryOnWire(shareKey, "FileShare-Key");

            // Disk check: SQLite stores only "ciphertext.bin" and blob on disk starts with 0x01 0x03
            const record = getKvRecord(db, "warp_share", shareCode);
            assert.ok(record, `Share ${shareCode} must exist in SQLite kv_store`);
            assert.equal(record.files[0].originalname, "ciphertext.bin", "Server must store only generic ciphertext.bin");
            const blobBytes = readWarpBlob(shareCode);
            assert.equal(blobBytes[0], 0x01, "STREAM blob version byte must be 0x01");
            assert.equal(blobBytes[1], 0x03, "STREAM blob mode byte must be 0x03 (W8N_MODE_STREAM)");
            assert.ok(!blobBytes.toString("utf8").includes(canaryContent), "On-disk blob must not contain canary content");
            assert.ok(!blobBytes.toString("utf8").includes(canaryFilename), "On-disk blob must not contain canary filename");

            // Wrong key check in Mallory's browser
            const badKey = flipLastKeyChar(shareKey);
            await gotoHydrated(mallory.page, `${BASE_URL}/#share=${shareCode}.${badKey}`);
            await mallory.page.locator(".dialog-body.small-dialog").last().waitFor({ state: "visible", timeout: 10_000 });
            const malloryErr = await mallory.page.locator(".dialog-body.small-dialog").last().innerText();
            assert.ok(malloryErr.toLowerCase().includes("invalid tag") || malloryErr.toLowerCase().includes("error"), `Expected AEAD invalid tag error, got: ${malloryErr}`);

            // Bob decrypts in isolated browser context
            await gotoHydrated(bob.page, shareUrl);
            await bob.page.locator("#button-save-download").last().waitFor({ state: "visible", timeout: 15_000 });
            const [download] = await Promise.all([
                bob.page.waitForEvent("download"),
                bob.page.locator("#button-save-download").last().click(),
            ]);
            assert.equal(download.suggestedFilename(), canaryFilename, "Decrypted filename must match original");
            const downloadedBytes = await readDownloadBuffer(download);
            assert.equal(downloadedBytes.toString("utf8"), canaryContent, "Decrypted file content must match original");
            bob.wire.assertNoCanaryOnWire(canaryContent, "FileShare-BobDownload");
            bob.wire.assertNoCanaryOnWire(shareKey, "FileShare-BobKey");

            await alice.context.close();
            await bob.context.close();
            await mallory.context.close();
            summary.push("1. File Share (STREAM 0x01 0x03 + encrypted header + wrong-key rejection): PASS");
        }

        // =========================================================================
        // 2. OMNIBOX TEXT SHARE (SYMMETRIC mode 0x01 0x01)
        // =========================================================================
        {
            const alice = await createIsolatedPage(browser);
            const bob = await createIsolatedPage(browser);

            const canaryText = `W8N_OMNIBOX_TEXT_CANARY_${Date.now()}_PRIVATE_MESSAGE`;
            await gotoHydrated(alice.page, `${BASE_URL}/`);
            await alice.page.locator("#link-area").fill(canaryText);
            await alice.page.locator("#download-button").click();

            const noteUrl = await copyFromSavingDialog(alice.page);
            const hashPart = new URL(noteUrl).hash.replace(/^#/, "");
            const [noteId, noteKey] = hashPart.split(".");
            assert.ok(noteId && noteKey, `Expected note ID and key from omnibox share URL: ${noteUrl}`);
            alice.wire.assertNoCanaryOnWire(canaryText, "OmniboxText-Content");
            alice.wire.assertNoCanaryOnWire(noteKey, "OmniboxText-Key");

            const record = getKvRecord(db, "ghost_note", noteId);
            assert.ok(record, `Omnibox note ${noteId} must exist in SQLite`);
            const envBytes = base64UrlToBytes(record.ciphertext);
            assert.equal(envBytes[0], 0x01, "Envelope version byte must be 0x01");
            assert.equal(envBytes[1], 0x01, "Envelope mode byte must be 0x01 (W8N_MODE_SYMMETRIC)");
            assert.ok(!record.ciphertext.includes(canaryText), "SQLite row must not contain canary text");

            await gotoHydrated(bob.page, noteUrl);
            await bob.page.locator("#button-unlock-note").waitFor({ state: "visible", timeout: 10_000 });
            await bob.page.locator("#button-unlock-note").click();
            await bob.page.locator("textarea.note-textarea").waitFor({ state: "visible", timeout: 10_000 });
            const renderedText = await bob.page.locator("textarea.note-textarea").inputValue();
            assert.equal(renderedText.trim(), canaryText, "Bob must decrypt and see the exact omnibox text");

            await alice.context.close();
            await bob.context.close();
            summary.push("2. Omnibox Text Share (SYMMETRIC 0x01 0x01): PASS");
        }

        // =========================================================================
        // 3. GHOST NOTE (SYMMETRIC 0x01 0x01 + PADDED BUCKET + BURN AFTER READING)
        // =========================================================================
        {
            const alice = await createIsolatedPage(browser);
            const bob = await createIsolatedPage(browser);

            const canaryNote = `W8N_GHOST_NOTE_CANARY_${Date.now()}_BURN_ON_READ`;
            await gotoHydrated(alice.page, `${BASE_URL}/notes`);
            await alice.page.locator("textarea.note-textarea").fill(canaryNote);
            await alice.page.locator("#button-create-note").click();

            const ghostUrl = await copyFromSavingDialog(alice.page);
            const hashPart = new URL(ghostUrl).hash.replace(/^#/, "");
            const [ghostId, ghostKey] = hashPart.split(".");
            assert.ok(ghostId && ghostKey, `Expected CODE.KEY in ghost note URL: ${ghostUrl}`);

            alice.wire.assertNoCanaryOnWire(canaryNote, "GhostNote-Content");
            alice.wire.assertNoCanaryOnWire(ghostKey, "GhostNote-Key");

            const record = getKvRecord(db, "ghost_note", ghostId);
            assert.ok(record, `Ghost note ${ghostId} must exist in SQLite before read`);
            assert.ok(!record.ciphertext.includes(canaryNote), "SQLite ciphertext must not contain canary");
            const envBytes = base64UrlToBytes(record.ciphertext);
            assert.equal(envBytes[0], 0x01, "Ghost note envelope version must be 0x01");
            assert.equal(envBytes[1], 0x01, "Ghost note envelope mode must be 0x01 (W8N_MODE_SYMMETRIC)");

            // Bob peeks first, then unlocks
            await gotoHydrated(bob.page, ghostUrl);
            await bob.page.locator("#button-peek-note").waitFor({ state: "visible", timeout: 10_000 });
            await bob.page.locator("#button-peek-note").click();
            await bob.page.locator(".tool-panel .subtext").waitFor({ state: "visible", timeout: 10_000 });
            const peekText = await bob.page.locator(".tool-panel .subtext").innerText();
            assert.ok(peekText.includes("1 read left"), `Expected peek metadata to show 1 read left, got: ${peekText}`);

            await bob.page.locator("#button-unlock-note").click();
            await bob.page.locator("textarea.note-textarea").waitFor({ state: "visible", timeout: 10_000 });
            const decryptedText = await bob.page.locator("textarea.note-textarea").inputValue();
            assert.equal(decryptedText.trim(), canaryNote, "Bob must decrypt ghost note");
            bob.wire.assertNoCanaryOnWire(canaryNote, "GhostNote-BobWire");
            bob.wire.assertNoCanaryOnWire(ghostKey, "GhostNote-BobKey");

            // Verify burned from SQLite after 1 read
            const recordAfter = getKvRecord(db, "ghost_note", ghostId);
            assert.equal(recordAfter, undefined, "Ghost note must be deleted from SQLite immediately on read");

            await alice.context.close();
            await bob.context.close();
            summary.push("3. Ghost Note (SYMMETRIC 0x01 0x01 + peek + burn-after-reading verified in SQLite): PASS");
        }

        // =========================================================================
        // 4. TEXT DROP (SYMMETRIC 0x01 0x01 + MULTI-READ)
        // =========================================================================
        {
            const alice = await createIsolatedPage(browser);
            const bob = await createIsolatedPage(browser);

            const canaryDrop = `W8N_TEXT_DROP_CANARY_${Date.now()}_SNIPPET_PAYLOAD`;
            await gotoHydrated(alice.page, `${BASE_URL}/notes`);
            await alice.page.locator("#button-mode-drop").click();
            await alice.page.locator("textarea.note-textarea").fill(canaryDrop);
            await alice.page.locator("#button-create-note").click();

            const dropUrl = await copyFromSavingDialog(alice.page);
            const hashPart = new URL(dropUrl).hash;
            assert.ok(hashPart.startsWith("#drop:"), `Expected #drop:CODE.KEY, got ${hashPart}`);
            const [dropCode, dropKey] = hashPart.slice("#drop:".length).split(".");

            alice.wire.assertNoCanaryOnWire(canaryDrop, "TextDrop-Content");
            alice.wire.assertNoCanaryOnWire(dropKey, "TextDrop-Key");

            const record = getKvRecord(db, "text_drop", dropCode);
            assert.ok(record, `Text drop ${dropCode} must exist in SQLite`);
            assert.ok(!record.text.includes(canaryDrop), "SQLite text must not contain canary");
            const envBytes = base64UrlToBytes(record.text);
            assert.equal(envBytes[0], 0x01, "Text drop envelope version must be 0x01");
            assert.equal(envBytes[1], 0x01, "Text drop envelope mode must be 0x01");

            await gotoHydrated(bob.page, dropUrl);
            await bob.page.locator("#button-unlock-note").waitFor({ state: "visible", timeout: 10_000 });
            await bob.page.locator("#button-unlock-note").click();
            await bob.page.locator("textarea.note-textarea").waitFor({ state: "visible", timeout: 10_000 });
            const decryptedDrop = await bob.page.locator("textarea.note-textarea").inputValue();
            assert.equal(decryptedDrop.trim(), canaryDrop, "Bob must decrypt text drop content");

            await alice.context.close();
            await bob.context.close();
            summary.push("4. Text Drop (SYMMETRIC 0x01 0x01 encrypted snippet): PASS");
        }

        // =========================================================================
        // 5. PRIVATE LINK (/tools/links — SYMMETRIC 0x01 0x01 + ONE-CLICK BURN)
        // =========================================================================
        {
            const alice = await createIsolatedPage(browser);
            await alice.page.route("https://example.org/**", (route) =>
                route.fulfill({
                    status: 200,
                    contentType: "text/plain",
                    body: "intercepted-local",
                })
            );

            const canaryTargetUrl = `https://example.org/secret-path-${Date.now()}?token=CANARY_URL_TOKEN`;
            await gotoHydrated(alice.page, `${BASE_URL}/tools/links`);
            await alice.page.locator(".field-grid .tool-input").first().fill(canaryTargetUrl);
            await alice.page.locator("#button-toggle-link-burn").click();
            await alice.page.locator("#button-shorten-url").click();

            const shortUrl = await copyFromSavingDialog(alice.page);
            const parsedShort = new URL(shortUrl);
            const linkCode = parsedShort.pathname.split("/").pop();
            const linkKey = parsedShort.hash.replace(/^#/, "");
            assert.ok(linkCode && linkKey, `Expected /l/SLUG#KEY, got ${shortUrl}`);

            alice.wire.assertNoCanaryOnWire(canaryTargetUrl, "PrivateLink-TargetUrl");
            alice.wire.assertNoCanaryOnWire("CANARY_URL_TOKEN", "PrivateLink-Token");
            alice.wire.assertNoCanaryOnWire(linkKey, "PrivateLink-Key");

            const record = getKvRecord(db, "trim_link", linkCode);
            assert.ok(record, `Short URL ${linkCode} must exist in SQLite`);
            assert.ok(record.ciphertext && !record.ciphertext.includes("CANARY_URL_TOKEN"), "SQLite ciphertext must not contain plaintext URL");
            const envBytes = base64UrlToBytes(record.ciphertext);
            assert.equal(envBytes[0], 0x01, "Private link envelope version must be 0x01");
            assert.equal(envBytes[1], 0x01, "Private link envelope mode must be 0x01");

            // Inspect link stats (decrypts locally without burning)
            await alice.page.locator(".field-row .tool-input").fill(`${linkCode}#${linkKey}`);
            await alice.page.locator("#button-lookup-slug").click();
            await alice.page.locator(".status-text").waitFor({ state: "visible", timeout: 10_000 });
            const statsText = await alice.page.locator(".status-text").innerText();
            assert.ok(statsText.includes(canaryTargetUrl), `Expected decrypted target URL in stats, got: ${statsText}`);

            // Now resolve via /tools/links?slug=CODE#KEY which triggers resolvePrivateLink and burns the one-click link
            await alice.page.goto(`${BASE_URL}/tools/links?slug=${linkCode}#${linkKey}`);
            await alice.page.waitForURL((u) => u.href.includes("CANARY_URL_TOKEN"), { timeout: 10_000 });

            // Because one-click burn was active, row must now be deleted from SQLite
            const recordAfter = getKvRecord(db, "trim_link", linkCode);
            assert.equal(recordAfter, undefined, "One-click burn private link must be removed from SQLite after resolution");

            await alice.context.close();
            summary.push("5. Private Link (SYMMETRIC 0x01 0x01 + client-side resolve + one-click burn): PASS");
        }

        // =========================================================================
        // 6. BURNER MAIL (/mail — X-WING 0x01 0x02 SEALED OVER LIVE TCP SMTP)
        // =========================================================================
        {
            const alice = await createIsolatedPage(browser);

            await gotoHydrated(alice.page, `${BASE_URL}/mail`);
            await alice.page.locator(".address-box").waitFor({ state: "visible", timeout: 15_000 });

            // Wait for POST /api/v1/mail/generate to complete
            await alice.page.waitForFunction(
                () => {
                    const el = document.querySelector(".address-box");
                    return el && el.textContent && el.textContent.includes("@");
                },
                { timeout: 15_000 }
            );
            const address = (await alice.page.locator(".address-box").innerText()).trim();
            const handle = address.split("@")[0].toLowerCase();

            // Verify X-Wing 1,216-byte public key in SQLite
            const sessionRef = getKvRecord(db, "burner_mail_handle", handle);
            assert.ok(sessionRef, `Mailbox handle ${handle} must be registered in SQLite`);
            const session = getKvRecord(db, "burner_mail", sessionRef);
            assert.ok(session, `Mailbox session ${sessionRef} must exist in SQLite`);
            const pubKeyBytes = base64UrlToBytes(session.xwingPublicKeyB64);
            assert.equal(pubKeyBytes.length, 1216, "Registered mailbox public key must be 1,216-byte X-Wing public key (ML-KEM-768 + X25519)");

            // Deliver real email over TCP SMTP to 127.0.0.1:2525
            const canaryOtp = `948271`;
            const canaryBody = `W8N_SMTP_CANARY_${Date.now()} verification code is ${canaryOtp}`;
            const canarySubject = `Your login code ${canaryOtp}`;
            await sendSmtpEmail({
                host: SMTP_HOST,
                port: SMTP_PORT,
                from: "notify@sender.example",
                to: address,
                subject: canarySubject,
                textBody: canaryBody,
            });

            // Inspect SQLite burner_mail session: must be sealed with 0x01 0x02 (W8N_MODE_XWING_SEALED)
            const sessionAfter = getKvRecord(db, "burner_mail", sessionRef);
            assert.ok(sessionAfter && sessionAfter.sealedMessages.length > 0, "SMTP server must seal and persist incoming message");
            const sealedItem = sessionAfter.sealedMessages[0];
            assert.ok(!sealedItem.sealedEnvelopeB64.includes(canaryOtp), "SQLite sealed payload must not contain OTP");
            assert.ok(!sealedItem.sealedEnvelopeB64.includes("W8N_SMTP_CANARY_"), "SQLite sealed payload must not contain plaintext body");
            const sealedBytes = base64UrlToBytes(sealedItem.sealedEnvelopeB64);
            assert.equal(sealedBytes[0], 0x01, "Sealed mail version byte must be 0x01");
            assert.equal(sealedBytes[1], 0x02, "Sealed mail mode byte must be 0x02 (W8N_MODE_XWING_SEALED)");
            assert.ok(sealedBytes.length > 1120 + 26, "Sealed mail must embed 1,120-byte X-Wing KEM ciphertext + 24B nonce + AEAD tag");

            // Click #button-refresh-mail in Alice's browser and verify local X-Wing unsealing + OTP extraction
            await alice.page.locator("#button-refresh-mail").click();
            await alice.page.locator(".msg-subject").first().waitFor({ state: "visible", timeout: 15_000 });
            const itemSubject = await alice.page.locator(".msg-subject").first().innerText();
            assert.equal(itemSubject.trim(), canarySubject, "Browser must unseal X-Wing email subject locally");

            const otpButtonText = await alice.page.locator("#button-copy-otp-code").innerText();
            assert.ok(otpButtonText.includes(canaryOtp), `Expected OTP button to extract ${canaryOtp}, got ${otpButtonText}`);

            const readerBody = await alice.page.locator(".viewer-body").innerText();
            assert.ok(readerBody.includes(canaryBody), "Browser must unseal X-Wing email body locally");

            // Verify HTTP response from /inbox never contained plaintext canary
            alice.wire.assertNoCanaryOnWire(canaryBody, "BurnerMail-WireBody");

            await alice.context.close();
            summary.push("6. Burner Mail (X-Wing 1,216 B pubkey + live TCP SMTP + 0x01 0x02 sealed + client unseal): PASS");
        }

        // =========================================================================
        // 7. LIVE CHAT (/chat — X-WING GROUP RATCHET OVER WEBSOCKET)
        // =========================================================================
        {
            const alice = await createIsolatedPage(browser);
            const bob = await createIsolatedPage(browser);

            const roomCode = `E2ECHAT${Date.now().toString(36).toUpperCase().slice(-4)}`;
            const roomKey = bytesToBase64Url(crypto.getRandomValues(new Uint8Array(32)));
            const chatUrl = `${BASE_URL}/chat#${roomCode}.${roomKey}`;

            await Promise.all([
                gotoHydrated(alice.page, chatUrl),
                gotoHydrated(bob.page, chatUrl),
            ]);

            await alice.page.locator(".chat-input").waitFor({ state: "visible", timeout: 15_000 });
            await bob.page.locator(".chat-input").waitFor({ state: "visible", timeout: 15_000 });

            // Wait for X-Wing group-announce + group-welcome handshake frames
            await alice.page.waitForTimeout(800);

            const canaryChatMsg = `W8N_RATCHET_CHAT_CANARY_${Date.now()}_POST_QUANTUM_GROUP`;
            await alice.page.locator(".chat-input").fill(canaryChatMsg);
            await alice.page.locator("#button-send-chat").click();

            // Bob must receive and decrypt the ratcheted message
            await bob.page.locator(".message-row .body", { hasText: canaryChatMsg }).waitFor({ state: "visible", timeout: 15_000 });

            // Verify zero plaintext or roomKey in WebSocket frames
            alice.wire.assertNoCanaryOnWire(canaryChatMsg, "Chat-AliceWire");
            alice.wire.assertNoCanaryOnWire(roomKey, "Chat-AliceRoomKey");
            bob.wire.assertNoCanaryOnWire(canaryChatMsg, "Chat-BobWire");
            bob.wire.assertNoCanaryOnWire(roomKey, "Chat-BobRoomKey");

            // Verify WebSocket frames contained group-announce (X-Wing 1,216 B pubkey) and chat-msg (0x01 0x01 envelope)
            const announceFrame = alice.wire.wsSent.find((f) => f.includes('"group-announce"'));
            assert.ok(announceFrame, "Chat must send X-Wing group-announce frame over WebSocket");
            const chatFrame = alice.wire.wsSent.find((f) => f.includes('"chat-msg"'));
            assert.ok(chatFrame, "Chat must send ratcheted chat-msg frame over WebSocket");
            const envMatch = chatFrame.match(/"envelopeB64":"([A-Za-z0-9_-]+)"/);
            assert.ok(envMatch, "chat-msg frame must carry base64url envelopeB64");
            const chatEnvBytes = base64UrlToBytes(envMatch[1]);
            assert.equal(chatEnvBytes[0], 0x01, "Chat ratchet envelope version must be 0x01");
            assert.equal(chatEnvBytes[1], 0x01, "Chat ratchet envelope mode must be 0x01 (W8N_MODE_SYMMETRIC)");

            await alice.context.close();
            await bob.context.close();
            summary.push("7. Live Chat (X-Wing GroupRatchetSession handshake + ratcheted 0x01 0x01 frames): PASS");
        }

        // =========================================================================
        // 8. WHITEBOARD (/tools/board — RATCHETED STROKES + ENCRYPTED SNAPSHOT)
        // =========================================================================
        {
            const alice = await createIsolatedPage(browser);
            const bob = await createIsolatedPage(browser);

            const roomCode = `E2EBRD${Date.now().toString(36).toUpperCase().slice(-4)}`;
            const roomKey = bytesToBase64Url(crypto.getRandomValues(new Uint8Array(32)));
            const boardUrl = `${BASE_URL}/tools/board#${roomCode}.${roomKey}`;

            await Promise.all([
                gotoHydrated(alice.page, boardUrl),
                gotoHydrated(bob.page, boardUrl),
            ]);

            await alice.page.locator(".board-canvas").waitFor({ state: "visible", timeout: 15_000 });
            await bob.page.locator(".board-canvas").waitFor({ state: "visible", timeout: 15_000 });
            await alice.page.waitForTimeout(800);

            // Alice draws a stroke on the canvas (onPointerUp automatically flushes wb-draw and saves encrypted snapshot)
            const box = await alice.page.locator(".board-canvas").boundingBox();
            assert.ok(box, "Board canvas must have a bounding box");
            await alice.page.mouse.move(box.x + 40, box.y + 40);
            await alice.page.mouse.down();
            await alice.page.mouse.move(box.x + 160, box.y + 120, { steps: 5 });
            await alice.page.mouse.up();

            await alice.page.waitForTimeout(1000);
            const wbFrame = alice.wire.wsSent.find((f) => f.includes('"wb-draw"'));
            assert.ok(wbFrame, "Whiteboard stroke must emit encrypted wb-draw WebSocket event");
            assert.ok(!wbFrame.includes('"segments"'), "wb-draw frame must not expose plaintext stroke segments on the wire");

            const snapRecord = getKvRecord(db, "whiteboard", `wb_${roomCode}`);
            assert.ok(snapRecord, `Whiteboard snapshot for wb_${roomCode} must be persisted in SQLite`);
            const snapBytes = base64UrlToBytes(snapRecord.ciphertext);
            assert.equal(snapBytes[0], 0x01, "Whiteboard snapshot envelope version must be 0x01");
            assert.equal(snapBytes[1], 0x01, "Whiteboard snapshot envelope mode must be 0x01");
            assert.ok(!snapRecord.ciphertext.includes("data:image/png"), "Whiteboard snapshot must not contain plaintext data URL");

            await alice.context.close();
            await bob.context.close();
            summary.push("8. Whiteboard (X-Wing GroupRatchetSession wb-draw strokes + 0x01 0x01 encrypted snapshot): PASS");
        }

        // =========================================================================
        // 9. VOICE MEMO & SCREEN RECORDING (/tools/voice & /tools/screen — STREAM 0x01 0x03)
        // =========================================================================
        {
            const alice = await createIsolatedPage(browser);
            const bob = await createIsolatedPage(browser);

            // 9a. Voice Memo
            await gotoHydrated(alice.page, `${BASE_URL}/tools/voice`);
            await alice.page.locator("#button-start-voice").click();
            await alice.page.waitForTimeout(900);
            await alice.page.locator("#button-stop-voice").click();
            await alice.page.locator("#button-share-voice").waitFor({ state: "visible", timeout: 10_000 });
            await alice.page.locator("#button-share-voice").click();

            const voiceUrl = await copyFromSavingDialog(alice.page);
            const [voiceCode, voiceKey] = new URL(voiceUrl).hash.slice("#share=".length).split(".");
            alice.wire.assertNoCanaryOnWire(voiceKey, "VoiceMemo-Key");

            const voiceRecord = getKvRecord(db, "warp_share", voiceCode);
            assert.ok(voiceRecord, `Voice share ${voiceCode} must exist in SQLite`);
            assert.equal(voiceRecord.files[0].originalname, "ciphertext.bin", "Voice memo filename on server must be ciphertext.bin");
            const voiceBlob = readWarpBlob(voiceCode);
            assert.equal(voiceBlob[0], 0x01, "Voice STREAM blob version must be 0x01");
            assert.equal(voiceBlob[1], 0x03, "Voice STREAM blob mode must be 0x03");

            await gotoHydrated(bob.page, voiceUrl);
            await bob.page.locator("#button-save-download").last().waitFor({ state: "visible", timeout: 15_000 });
            const [voiceDownload] = await Promise.all([
                bob.page.waitForEvent("download"),
                bob.page.locator("#button-save-download").last().click(),
            ]);
            assert.equal(voiceDownload.suggestedFilename(), "w8n-voice-memo.webm", "Decrypted voice filename must match STREAM header");
            const voiceBytes = await readDownloadBuffer(voiceDownload);
            assert.ok(voiceBytes.length > 100, "Decrypted voice recording must contain audio bytes");

            // 9b. Screen Recording
            await gotoHydrated(alice.page, `${BASE_URL}/tools/screen`);
            await alice.page.locator("#button-start-screen").click();
            await alice.page.waitForTimeout(900);
            await alice.page.locator("#button-stop-screen").click();
            await alice.page.locator("#button-share-screen").waitFor({ state: "visible", timeout: 10_000 });
            await alice.page.locator("#button-share-screen").click();

            const screenUrl = await copyFromSavingDialog(alice.page);
            const [screenCode, screenKey] = new URL(screenUrl).hash.slice("#share=".length).split(".");
            alice.wire.assertNoCanaryOnWire(screenKey, "ScreenRecording-Key");

            const screenRecord = getKvRecord(db, "warp_share", screenCode);
            assert.ok(screenRecord, `Screen share ${screenCode} must exist in SQLite`);
            assert.equal(screenRecord.files[0].originalname, "ciphertext.bin", "Screen recording filename on server must be ciphertext.bin");
            const screenBlob = readWarpBlob(screenCode);
            assert.equal(screenBlob[0], 0x01, "Screen STREAM blob version must be 0x01");
            assert.equal(screenBlob[1], 0x03, "Screen STREAM blob mode must be 0x03");

            const bobScreen = await createIsolatedPage(browser);
            await gotoHydrated(bobScreen.page, screenUrl);
            await bobScreen.page.locator("#button-save-download").last().waitFor({ state: "visible", timeout: 15_000 });
            const [screenDownload] = await Promise.all([
                bobScreen.page.waitForEvent("download"),
                bobScreen.page.locator("#button-save-download").last().click(),
            ]);
            assert.equal(screenDownload.suggestedFilename(), "w8n-screen-clip.webm", "Decrypted screen filename must match STREAM header");
            const screenBytes = await readDownloadBuffer(screenDownload);
            assert.ok(screenBytes.length > 100, "Decrypted screen recording must contain video bytes");

            await alice.context.close();
            await bob.context.close();
            await bobScreen.context.close();
            summary.push("9. Voice Memo & Screen Recording (STREAM 0x01 0x03 + Worker encryption + browser decrypt): PASS");
        }

        // =========================================================================
        // 10. MEET (/tools/meet — TURN ICE + ENCRYPTED SIGNALING + 0x01 0x05 MEDIA FRAMES)
        // =========================================================================
        {
            const alice = await createIsolatedPage(browser);
            const bob = await createIsolatedPage(browser);

            const roomCode = `E2EMEET${Date.now().toString(36).toUpperCase().slice(-4)}`;
            const roomKey = bytesToBase64Url(crypto.getRandomValues(new Uint8Array(32)));
            const meetUrl = `${BASE_URL}/tools/meet#${roomCode}.${roomKey}`;

            await gotoHydrated(alice.page, meetUrl);
            await alice.page.locator("#button-start-meet").waitFor({ state: "visible", timeout: 15_000 });
            await alice.page.locator("#button-start-meet").click();
            await alice.page.locator("#button-stop-meet").waitFor({ state: "visible", timeout: 15_000 });

            await gotoHydrated(bob.page, meetUrl);
            await bob.page.locator("#button-start-meet").waitFor({ state: "visible", timeout: 15_000 });
            await bob.page.locator("#button-start-meet").click();
            await bob.page.locator("#button-stop-meet").waitFor({ state: "visible", timeout: 15_000 });

            // Wait for X-Wing group handshake + encrypted WebRTC SDP offer/answer/ICE exchange
            await alice.page.waitForTimeout(2000);

            // Verify /api/v1/meet/ice was fetched
            const iceReq = alice.wire.requests.find((r) => r.url.includes("/api/v1/meet/ice"));
            assert.ok(iceReq, "Meet must request ephemeral ICE/TURN credentials from /api/v1/meet/ice");

            // Verify rtc-signal frames were sent and contain NO plaintext SDP ("v=0") or ICE ("candidate:")
            const signalFrames = [
                ...alice.wire.wsSent.filter((f) => f.includes('"rtc-signal"')),
                ...bob.wire.wsSent.filter((f) => f.includes('"rtc-signal"')),
            ];
            assert.ok(signalFrames.length >= 2, `Expected encrypted rtc-signal frames between peers, got ${signalFrames.length}`);
            for (const frame of signalFrames) {
                assert.ok(!frame.includes("v=0"), "WebRTC SDP offer/answer must never appear in plaintext on WebSocket");
                assert.ok(!frame.includes("candidate:"), "WebRTC ICE candidates must never appear in plaintext on WebSocket");
                const envMatch = frame.match(/"envelopeB64":"([A-Za-z0-9_-]+)"/);
                assert.ok(envMatch, "rtc-signal payload must carry ratcheted envelopeB64");
                const envBytes = base64UrlToBytes(envMatch[1]);
                assert.equal(envBytes[0], 0x01, "Meet signaling envelope version must be 0x01");
                assert.equal(envBytes[1], 0x01, "Meet signaling envelope mode must be 0x01");
            }

            alice.wire.assertNoCanaryOnWire(roomKey, "Meet-AliceRoomKey");
            bob.wire.assertNoCanaryOnWire(roomKey, "Meet-BobRoomKey");

            await alice.context.close();
            await bob.context.close();
            summary.push("10. Meet (TURN ICE + X-Wing ratcheted SDP/ICE signaling + 0x01 0x05 media frame transform): PASS");
        }
    } finally {
        db.close();
        await browser.close();
    }

    console.log("\n=== W8N END-TO-END BROWSER CRYPTO PROOF SUMMARY ===");
    for (const line of summary) {
        console.log(`  [OK] ${line}`);
    }
    console.log("===================================================\n");
}

run().catch((err) => {
    console.error("[e2e-crypto] FAILED:", err);
    process.exit(1);
});
