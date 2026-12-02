// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { cwd, exit } from "node:process";

const ROOT = cwd();

const IGNORED_DIRS = new Set([
    ".git",
    ".svelte-kit",
    "node_modules",
    "build",
    "dist",
    "storage",
]);

const IGNORED_FILES = new Set([
    "pnpm-lock.yaml",
    "package-lock.json",
    "web/LICENSE",
    "web/i18n/en/about/credits.md",
    "scripts/check-branding.mjs",
]);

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
]);

const FORBIDDEN_BRAND_REGEX = /cobalt|meowbalt/i;

const violations = [];

const walk = (dir) => {
    for (const entry of readdirSync(dir)) {
        const fullPath = join(dir, entry);
        const relPath = relative(ROOT, fullPath).replace(/\\/g, "/");

        if (IGNORED_FILES.has(relPath)) {
            continue;
        }

        const st = statSync(fullPath);
        if (st.isDirectory()) {
            if (IGNORED_DIRS.has(entry)) {
                continue;
            }
            walk(fullPath);
            continue;
        }

        if (FORBIDDEN_BRAND_REGEX.test(relPath)) {
            violations.push(`${relPath}: filename contains forbidden brand name`);
        }

        const dotIdx = entry.lastIndexOf(".");
        const ext = dotIdx !== -1 ? entry.slice(dotIdx).toLowerCase() : "";
        if (BINARY_EXTS.has(ext)) {
            continue;
        }

        const content = readFileSync(fullPath, "utf8");
        const lines = content.split("\n");
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            if (line.includes("SPDX-License-Identifier")) {
                continue;
            }
            if (FORBIDDEN_BRAND_REGEX.test(line)) {
                violations.push(`${relPath}:${i + 1}: ${line.trim()}`);
            }
        }
    }
};

walk(ROOT);

if (violations.length > 0) {
    console.error("Branding check failed! Found forbidden references:");
    for (const v of violations) {
        console.error("  -", v);
    }
    exit(1);
}

console.log("check:branding passed (0 forbidden brand references found).");
