// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { cwd, exit } from "node:process";

const ROOT = cwd();

const IGNORED_DIRS = new Set([
    ".git",
    ".svelte-kit",
    ".playwright-cli",
    ".aistudio",
    "node_modules",
    "build",
    "dist",
    "storage",
    "data",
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

const BANNED_COPY_REGEX =
    /\b(zero-knowledge|end-to-end|E2EE|AES|AI-powered|seamless|effortless|military-grade|next-gen|cutting-edge|Oracle|Cloudflare|Render|Telegram|Caddy|Docker)\b/;

const violations = [];

// 1. Check web/LICENSE and web/i18n/en/about/credits.md exist and contain attribution
const licensePath = join(ROOT, "web/LICENSE");
if (!existsSync(licensePath)) {
    violations.push("web/LICENSE is missing");
}

const creditsPath = join(ROOT, "web/i18n/en/about/credits.md");
if (!existsSync(creditsPath)) {
    violations.push("web/i18n/en/about/credits.md is missing");
} else {
    const creditsText = readFileSync(creditsPath, "utf8");
    if (
        !creditsText.includes("https://github.com/imputnet/cobalt") ||
        !creditsText.includes("CC-BY-NC-SA-4.0")
    ) {
        violations.push(
            "web/i18n/en/about/credits.md is missing required CC-BY-NC-SA-4.0 attribution"
        );
    }
}

// 2. Walk repository for forbidden brand names, SPDX headers in web/src, and banned copy in web/src & web/i18n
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

        if (
            relPath.startsWith("web/src/") &&
            [".ts", ".js", ".svelte", ".css", ".html"].includes(ext)
        ) {
            if (!content.includes("SPDX-License-Identifier: CC-BY-NC-SA-4.0")) {
                violations.push(
                    `${relPath}: missing SPDX-License-Identifier: CC-BY-NC-SA-4.0 header`
                );
            }
        }

        const checkBannedCopy =
            relPath.startsWith("web/src/") || relPath.startsWith("web/i18n/");

        const lines = content.split("\n");
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            if (line.includes("SPDX-License-Identifier")) {
                continue;
            }
            if (FORBIDDEN_BRAND_REGEX.test(line)) {
                violations.push(`${relPath}:${i + 1}: ${line.trim()}`);
            }
            if (checkBannedCopy && BANNED_COPY_REGEX.test(line)) {
                violations.push(
                    `${relPath}:${i + 1}: banned copy term in "${line.trim()}"`
                );
            }
        }
    }
};

walk(ROOT);

// 3. Check web/build has no .map source map files
const buildDir = join(ROOT, "web/build");
if (existsSync(buildDir)) {
    const checkMaps = (d) => {
        for (const entry of readdirSync(d)) {
            const full = join(d, entry);
            const st = statSync(full);
            if (st.isDirectory()) {
                checkMaps(full);
            } else if (entry.endsWith(".map")) {
                violations.push(
                    `${relative(ROOT, full)}: source map file must not be emitted in web/build`
                );
            }
        }
    };
    checkMaps(buildDir);
}

if (violations.length > 0) {
    console.error("Verification failed! Found violations:");
    for (const v of violations) {
        console.error("  -", v);
    }
    exit(1);
}

console.log(
    "check:branding passed (0 forbidden brand references, all SPDX headers present, 0 banned copy terms, 0 source maps)."
);
