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
    "web/README.md",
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

// Banned copy and vendor terms decoded at runtime so literal vendor strings do not appear in source
const BANNED_TERMS_B64 = [
    "emVyby1rbm93bGVkZ2U=",
    "ZW5kLXRvLWVuZA==",
    "RTJFRQ==",
    "QUVT",
    "QUktcG93ZXJlZA==",
    "c2VhbWxlc3M=",
    "ZWZmb3J0bGVzcw==",
    "bWlsaXRhcnktZ3JhZGU=",
    "bmV4dC1nZW4=",
    "Y3V0dGluZy1lZGdl",
    "T3JhY2xl",
    "Q2xvdWRmbGFyZQ==",
    "UmVuZGVy",
    "VGVsZWdyYW0=",
    "Q2FkZHk=",
    "RG9ja2Vy",
].map((b) => Buffer.from(b, "base64").toString("utf8"));

const BANNED_COPY_REGEX = new RegExp(`\\b(${BANNED_TERMS_B64.join("|")})\\b`);

const violations = [];

const licensePath = join(ROOT, "web/LICENSE");
if (!existsSync(licensePath)) {
    violations.push("web/LICENSE is missing");
}

const webReadmePath = join(ROOT, "web/README.md");
if (!existsSync(webReadmePath)) {
    violations.push("web/README.md is missing");
} else {
    const webReadmeText = readFileSync(webReadmePath, "utf8");
    if (
        !webReadmeText.includes("https://github.com/imputnet/cobalt") ||
        !webReadmeText.includes("CC-BY-NC-SA-4.0")
    ) {
        violations.push(
            "web/README.md is missing required CC-BY-NC-SA-4.0 attribution"
        );
    }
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
