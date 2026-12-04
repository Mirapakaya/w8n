// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { cwd, exit } from "node:process";

const ROOT = cwd();

const SCAN_DIRS = [
    "web/src",
    "web/i18n",
    "web/build",
    "app/server",
    "packages/core",
    "docs",
];

const BINARY_EXTS = new Set([
    ".png",
    ".jpg",
    ".jpeg",
    ".webp",
    ".gif",
    ".ico",
    ".woff",
    ".woff2",
    ".ttf",
    ".otf",
    ".wasm",
    ".zip",
    ".sqlite",
    ".db",
    ".br",
    ".gz",
]);

// Infrastructure, cloud, proxy, CDN, and third-party vendor names (base64-encoded so literal names do not appear in this script)
const VENDOR_NAMES_B64 = [
    "T3JhY2xl",       // Oracle
    "Q2xvdWRmbGFyZQ==", // Cloudflare
    "VHVyb3N0aWxl",   // Turnstile
    "UmVuZGVy",       // Render
    "VGVsZWdyYW0=",   // Telegram
    "VmVyY2Vs",       // Vercel
    "TmV0bGlmeQ==",   // Netlify
    "SGVyb2t1",       // Heroku
    "RGlnaXRhbE9jZWFu", // DigitalOcean
    "TGlub2Rl",       // Linode
    "QWthbWFp",       // Akamai
    "RmFzdGx5",       // Fastly
    "U3VwYWJhc2U=",   // Supabase
    "RmlyZWJhc2U=",   // Firebase
];

const VENDOR_TERMS = VENDOR_NAMES_B64.map((b) => Buffer.from(b, "base64").toString("utf8"));
const VENDOR_REGEX = new RegExp(`\\b(${VENDOR_TERMS.join("|")})\\b`);

const violations = [];

const scanDirectory = (dirPath) => {
    if (!existsSync(dirPath)) return;
    for (const entry of readdirSync(dirPath)) {
        if (entry === "node_modules" || entry === ".svelte-kit") continue;
        const fullPath = join(dirPath, entry);
        const relPath = relative(ROOT, fullPath).replace(/\\/g, "/");
        const st = statSync(fullPath);

        if (st.isDirectory()) {
            scanDirectory(fullPath);
            continue;
        }

        if (entry.endsWith(".map")) {
            violations.push(`${relPath}: source map file must not exist in build or source`);
            continue;
        }

        const dotIdx = entry.lastIndexOf(".");
        const ext = dotIdx !== -1 ? entry.slice(dotIdx).toLowerCase() : "";
        if (BINARY_EXTS.has(ext)) continue;

        // Skip third-party prebuilt _libav worker bundles when scanning web/build
        if (relPath.startsWith("web/build/_libav/")) continue;

        const content = readFileSync(fullPath, "utf8");
        const lines = content.split("\n");
        for (let i = 0; i < lines.length; i++) {
            const match = lines[i].match(VENDOR_REGEX);
            if (match) {
                violations.push(`${relPath}:${i + 1}: vendor leak "${match[0]}" detected`);
            }
        }
    }
};

for (const dir of SCAN_DIRS) {
    scanDirectory(join(ROOT, dir));
}

if (violations.length > 0) {
    console.error("check:vendors failed! Infrastructure vendor references found:");
    for (const v of violations) {
        console.error("  -", v);
    }
    exit(1);
}

console.log("check:vendors passed (0 infrastructure vendor names in UI, server responses, docs, or build output).");
