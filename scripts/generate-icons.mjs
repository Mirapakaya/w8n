// SPDX-License-Identifier: Apache-2.0
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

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

const STATIC_DIR = path.resolve(process.cwd(), "web/static");
const MASKABLE_DIR = path.join(STATIC_DIR, "icons/maskable");

const WATERMELON_PATHS = `
    <path d="M1 3C1 9.62742 5.92487 15 12 15C18.0751 15 23 9.62742 23 3H20.2C20.2 8.08102 16.5287 12.2 12 12.2C7.47126 12.2 3.8 8.08102 3.8 3H1Z" />
    <path d="M5.5 3C5.5 6.86599 8.41015 10 12 10C15.5899 10 18.5 6.86599 18.5 3H5.5ZM9.2 5.5C9.75228 5.5 10.2 5.94772 10.2 6.5C10.2 7.05228 9.75228 7.5 9.2 7.5C8.64772 7.5 8.2 7.05228 8.2 6.5C8.2 5.94772 8.64772 5.5 9.2 5.5ZM12 6.8C12.5523 6.8 13 7.24772 13 7.8C13 8.35228 12.5523 8.8 12 8.8C11.4477 8.8 11 8.35228 11 7.8C11 7.24772 11.4477 6.8 12 6.8ZM14.8 5.5C15.3523 5.5 15.8 5.94772 15.8 6.5C15.8 7.05228 15.3523 7.5 14.8 7.5C14.2477 7.5 13.8 7.05228 13.8 6.5C13.8 5.94772 14.2477 5.5 14.8 5.5Z" />
`;

/**
 * Builds a multi-resolution Windows ICO buffer from an array of { size, pngBuffer } entries.
 */
function buildIcoBuffer(entries) {
    const count = entries.length;
    const headerSize = 6 + count * 16;
    const header = Buffer.alloc(headerSize);
    header.writeUInt16LE(0, 0); // Reserved
    header.writeUInt16LE(1, 2); // Type 1 = ICO
    header.writeUInt16LE(count, 4);

    let offset = headerSize;
    const payloadBuffers = [header];

    entries.forEach((entry, idx) => {
        const dirOffset = 6 + idx * 16;
        const dim = entry.size >= 256 ? 0 : entry.size;
        header.writeUInt8(dim, dirOffset + 0); // Width
        header.writeUInt8(dim, dirOffset + 1); // Height
        header.writeUInt8(0, dirOffset + 2);   // Color palette
        header.writeUInt8(0, dirOffset + 3);   // Reserved
        header.writeUInt16LE(1, dirOffset + 4); // Color planes
        header.writeUInt16LE(32, dirOffset + 6); // Bits per pixel
        header.writeUInt32LE(entry.pngBuffer.length, dirOffset + 8);
        header.writeUInt32LE(offset, dirOffset + 12);
        offset += entry.pngBuffer.length;
        payloadBuffers.push(entry.pngBuffer);
    });

    return Buffer.concat(payloadBuffers);
}

async function renderSvgToPng(browser, width, height, svgMarkup) {
    const context = await browser.newContext({
        viewport: { width, height },
        deviceScaleFactor: 1,
    });
    const page = await context.newPage();
    await page.setContent(
        `<!DOCTYPE html><html><head><style>*{margin:0;padding:0;}html,body{width:${width}px;height:${height}px;overflow:hidden;background:transparent;}</style></head><body>${svgMarkup}</body></html>`,
        { waitUntil: "load" }
    );
    const pngBuffer = await page.screenshot({
        type: "png",
        clip: { x: 0, y: 0, width, height },
        omitBackground: true,
    });
    await context.close();
    return pngBuffer;
}

function verifyF6Assets() {
    const appHtml = fs.readFileSync(path.resolve(process.cwd(), "web/src/app.html"), "utf8");
    assert.ok(appHtml.includes('name="theme-color"'), "web/src/app.html must include static theme-color meta");
    assert.ok(appHtml.includes('property="og:image"') && appHtml.includes("og.png"), "web/src/app.html must reference og.png in og:image");
    assert.ok(appHtml.includes("favicon.ico") && appHtml.includes("favicon.svg"), "web/src/app.html must link favicon.ico and favicon.svg");

    const icoBuf = fs.readFileSync(path.join(STATIC_DIR, "favicon.ico"));
    assert.equal(icoBuf.readUInt16LE(0), 0, "favicon.ico reserved header must be 0");
    assert.equal(icoBuf.readUInt16LE(2), 1, "favicon.ico type must be 1 (ICO)");
    assert.equal(icoBuf.readUInt16LE(4), 3, "favicon.ico must contain 3 sizes (16, 32, 48)");
    assert.equal(icoBuf.readUInt8(6), 16);
    assert.equal(icoBuf.readUInt8(6 + 16), 32);
    assert.equal(icoBuf.readUInt8(6 + 32), 48);

    const svgIcon = fs.readFileSync(path.join(STATIC_DIR, "favicon.svg"), "utf8");
    assert.ok(svgIcon.includes("<svg") && svgIcon.includes('viewBox="0 0 64 64"'));

    const ogPng = fs.readFileSync(path.join(STATIC_DIR, "og.png"));
    assert.equal(ogPng.readUInt32BE(16), 1200, "og.png width must be 1200");
    assert.equal(ogPng.readUInt32BE(20), 630, "og.png height must be 630");

    const generic512 = fs.readFileSync(path.join(STATIC_DIR, "icons/generic.png"));
    const maskable512 = fs.readFileSync(path.join(MASKABLE_DIR, "512.png"));
    assert.notDeepEqual(maskable512, generic512, "maskable/512.png must have safe-zone inset distinct from generic.png");

    const regular192 = fs.readFileSync(path.join(STATIC_DIR, "icons/android-chrome-192x192.png"));
    const maskable192 = fs.readFileSync(path.join(MASKABLE_DIR, "192.png"));
    assert.notDeepEqual(maskable192, regular192, "maskable/192.png must have safe-zone inset distinct from android-chrome-192x192.png");

    const manifest = JSON.parse(fs.readFileSync(path.join(STATIC_DIR, "manifest.json"), "utf8"));
    assert.equal(manifest.id, "/");
    assert.equal(typeof manifest.description, "string");
    assert.ok(manifest.description.length > 10);
    assert.equal(manifest.theme_color, "#000000");
    assert.equal(manifest.background_color, "#000000");
    assert.equal(manifest.display, "standalone");
    assert.ok(Array.isArray(manifest.shortcuts) && manifest.shortcuts.length === 5);
    console.log("[generate-icons] Verified F6 icons, favicon.ico, favicon.svg, og.png, maskable safe zone, app.html, and manifest.json");
}

async function main() {
    if (process.argv.includes("--check")) {
        verifyF6Assets();
        return;
    }

    const browser = await chromium.launch({ headless: true });

    try {
        // 1. Multi-resolution favicon.ico (16x16, 32x32, 48x48)
        const icoSizes = [16, 32, 48];
        const icoEntries = [];
        for (const size of icoSizes) {
            const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}" fill="none">
                <rect width="64" height="64" rx="14" fill="#000000" />
                <g transform="translate(8, 16) scale(2)" fill="#ffffff">${WATERMELON_PATHS}</g>
            </svg>`;
            const pngBuffer = await renderSvgToPng(browser, size, size, svg);
            icoEntries.push({ size, pngBuffer });
        }
        const icoBuffer = buildIcoBuffer(icoEntries);
        fs.writeFileSync(path.join(STATIC_DIR, "favicon.ico"), icoBuffer);
        console.log(`[generate-icons] Wrote web/static/favicon.ico (${icoBuffer.length} bytes, sizes: 16, 32, 48)`);

        // 2. Maskable icons (48, 72, 96, 128, 192, 384, 512) with strict W3C 80% safe-zone inset
        const maskableSizes = [48, 72, 96, 128, 192, 384, 512];
        fs.mkdirSync(MASKABLE_DIR, { recursive: true });
        for (const size of maskableSizes) {
            const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="${size}" height="${size}" fill="none">
                <rect width="512" height="512" fill="#000000" />
                <g transform="translate(118, 152) scale(11.5)" fill="#ffffff">${WATERMELON_PATHS}</g>
            </svg>`;
            const pngBuffer = await renderSvgToPng(browser, size, size, svg);
            fs.writeFileSync(path.join(MASKABLE_DIR, `${size}.png`), pngBuffer);
            console.log(`[generate-icons] Wrote web/static/icons/maskable/${size}.png (${pngBuffer.length} bytes)`);
        }

        // 3. OpenGraph social card image (1200x630) at web/static/og.png
        const ogSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630" width="1200" height="630" fill="none">
            <rect width="1200" height="630" fill="#000000" />
            <rect x="36" y="36" width="1128" height="558" rx="28" stroke="#222222" stroke-width="3" fill="#080808" />
            <g transform="translate(456, 130) scale(12)" fill="#ffffff">${WATERMELON_PATHS}</g>
            <text x="600" y="420" text-anchor="middle" fill="#ffffff" font-family="monospace" font-size="68" font-weight="700" letter-spacing="-1">w8n</text>
            <text x="600" y="476" text-anchor="middle" fill="#8a8a8a" font-family="monospace" font-size="20" font-weight="500">quick, private tools for files, notes, chat, mail, links, calls, and conversion</text>
        </svg>`;
        const ogBuffer = await renderSvgToPng(browser, 1200, 630, ogSvg);
        fs.writeFileSync(path.join(STATIC_DIR, "og.png"), ogBuffer);
        console.log(`[generate-icons] Wrote web/static/og.png (${ogBuffer.length} bytes, 1200x630)`);
    } finally {
        await browser.close();
    }

    verifyF6Assets();
}

main().catch((err) => {
    console.error("[generate-icons] FAILED:", err);
    process.exit(1);
});
