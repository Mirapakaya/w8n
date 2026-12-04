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

// Always-banned marketing hype and vendor terms (decoded at runtime so literal vendor strings do not appear in source)
const ALWAYS_BANNED_TERMS_B64 = [
    "emVyby1rbm93bGVkZ2U=", // zero-knowledge
    "cXVhbnR1bS1wcm9vZg==", // quantum-proof
    "QUktcG93ZXJlZA==", // AI-powered
    "c2VhbWxlc3M=", // seamless
    "ZWZmb3J0bGVzcw==", // effortless
    "bWlsaXRhcnktZ3JhZGU=", // military-grade
    "bmV4dC1nZW4=", // next-gen
    "Y3V0dGluZy1lZGdl", // cutting-edge
    "T3JhY2xl",
    "Q2xvdWRmbGFyZQ==",
    "UmVuZGVy",
    "VGVsZWdyYW0=",
    "Q2FkZHk=",
    "RG9ja2Vy",
].map((b) => Buffer.from(b, "base64").toString("utf8"));

// Technical crypto terms permitted ONLY in web/i18n/en/about/privacy.md and docs/SECURITY.md
const PRIVACY_DOC_ONLY_TERMS_B64 = [
    "cG9zdC1xdWFudHVt", // post-quantum
    "ZW5kLXRvLWVuZA==", // end-to-end
    "RTJFRQ==", // E2EE
    "QUVT", // AES
    "WC1XaW5n", // X-Wing
    "TUwtS0VNLjc2OA==", // ML-KEM-768
    "WENoYUNoYTIwLVBvbHkxMzA1", // XChaCha20-Poly1305
    "QXJnb24yaWQ=", // Argon2id
].map((b) => Buffer.from(b, "base64").toString("utf8"));

const ALWAYS_BANNED_REGEX = new RegExp(`\\b(${ALWAYS_BANNED_TERMS_B64.join("|")})\\b`);
const PRIVACY_DOC_ONLY_REGEX = new RegExp(`\\b(${PRIVACY_DOC_ONLY_TERMS_B64.join("|")})\\b`);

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
        const isPrivacyOrSecurityDoc =
            relPath === "web/i18n/en/about/privacy.md" ||
            relPath === "docs/SECURITY.md";

        const lines = content.split("\n");
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            if (line.includes("SPDX-License-Identifier")) {
                continue;
            }
            if (FORBIDDEN_BRAND_REGEX.test(line)) {
                violations.push(`${relPath}:${i + 1}: ${line.trim()}`);
            }
            if (checkBannedCopy && ALWAYS_BANNED_REGEX.test(line)) {
                violations.push(
                    `${relPath}:${i + 1}: banned copy term in "${line.trim()}"`
                );
            }
            if (
                checkBannedCopy &&
                !isPrivacyOrSecurityDoc &&
                PRIVACY_DOC_ONLY_REGEX.test(line)
            ) {
                violations.push(
                    `${relPath}:${i + 1}: technical algorithm term only permitted in privacy.md / SECURITY.md: "${line.trim()}"`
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
