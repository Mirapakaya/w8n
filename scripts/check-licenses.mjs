// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { cwd, exit } from "node:process";

const ROOT = cwd();

const WORKSPACE_PACKAGE_JSONS = [
    "package.json",
    "web/package.json",
    "packages/core/package.json",
    "packages/version-info/package.json",
];

const NODE_MODULES_ROOTS = [
    "node_modules",
    "web/node_modules",
    "packages/core/node_modules",
];

// Only LGPL packages permitted as separate dynamically loaded files
const ALLOWED_LGPL_PACKAGES = new Set([
    "@imput/libav.js-encode-cli",
    "@imput/libav.js-remux-cli",
    "libav.js",
    "libheif-js",
]);

const violations = [];
const seenPackages = new Map();

const checkLicenseString = (pkgName, licenseRaw, sourcePath) => {
    const lic = String(licenseRaw || "").trim();
    if (!lic) return;

    // Detect GPL or AGPL (excluding LGPL)
    const tokens = lic
        .replace(/[()]/g, " ")
        .split(/\s+OR\s+|\s+AND\s+|\s*,\s*|\s*\/\s*/i)
        .map((s) => s.trim())
        .filter(Boolean);

    const hasPermissiveAlternative = tokens.some((tok) =>
        /^(MIT|ISC|BSD|Apache|CC-BY|OFL|0BSD|Unlicense| WTFPL|Python-2\.0|BlueOak)/i.test(
            tok
        )
    );
    if (hasPermissiveAlternative) return;

    for (const tok of tokens) {
        if (/^AGPL/i.test(tok) || /(?<!L)GPL/i.test(tok)) {
            violations.push(
                `${pkgName} (${sourcePath}): forbidden GPL/AGPL license "${lic}"`
            );
            return;
        }
        if (/LGPL/i.test(tok) && !ALLOWED_LGPL_PACKAGES.has(pkgName)) {
            violations.push(
                `${pkgName} (${sourcePath}): unapproved LGPL package "${lic}"`
            );
        }
    }
};

for (const rel of WORKSPACE_PACKAGE_JSONS) {
    const full = join(ROOT, rel);
    if (!existsSync(full)) continue;
    const pkg = JSON.parse(readFileSync(full, "utf8"));
    checkLicenseString(pkg.name || rel, pkg.license, rel);
}

const scanNodeModules = (dir) => {
    if (!existsSync(dir)) return;
    for (const entry of readdirSync(dir)) {
        if (entry.startsWith(".")) continue;
        const full = join(dir, entry);
        let st;
        try {
            st = statSync(full);
        } catch {
            continue;
        }
        if (!st.isDirectory()) continue;

        if (entry.startsWith("@")) {
            scanNodeModules(full);
            continue;
        }

        const pkgJsonPath = join(full, "package.json");
        if (existsSync(pkgJsonPath)) {
            try {
                const pkg = JSON.parse(readFileSync(pkgJsonPath, "utf8"));
                const key = `${pkg.name}@${pkg.version}`;
                if (!seenPackages.has(key)) {
                    const lic =
                        pkg.license ||
                        (Array.isArray(pkg.licenses)
                            ? pkg.licenses.map((l) => l.type || l).join(" OR ")
                            : "");
                    seenPackages.set(key, lic);
                    checkLicenseString(
                        pkg.name || entry,
                        lic,
                        relative(ROOT, pkgJsonPath)
                    );
                }
            } catch {
                // Skip unreadable package.json
            }
        }

        const nestedNm = join(full, "node_modules");
        if (existsSync(nestedNm)) {
            scanNodeModules(nestedNm);
        }
    }
};

for (const nm of NODE_MODULES_ROOTS) {
    scanNodeModules(join(ROOT, nm));
}

// Verify About > Credits explicitly documents the LGPL-2.1 separate-file notice for libav.js
const creditsPath = join(ROOT, "web/i18n/en/about/credits.md");
if (!existsSync(creditsPath)) {
    violations.push("web/i18n/en/about/credits.md is missing");
} else {
    const creditsText = readFileSync(creditsPath, "utf8");
    if (
        !creditsText.includes("LGPL-2.1") ||
        !creditsText.includes("libav.js") ||
        !creditsText.includes("/_libav/")
    ) {
        violations.push(
            "web/i18n/en/about/credits.md is missing required LGPL-2.1 separate-file notice for libav.js"
        );
    }
}

if (violations.length > 0) {
    console.error("check:licenses failed! License violations found:");
    for (const v of violations) {
        console.error("  -", v);
    }
    exit(1);
}

console.log(
    `check:licenses passed (${seenPackages.size} packages audited: 0 GPL/AGPL packages; LGPL-2.1 libav.js isolated and credited).`
);
