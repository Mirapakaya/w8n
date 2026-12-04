#!/usr/bin/env bash
set -euo pipefail

# Fail if any tracked or non-ignored workspace file exceeds 5 MB (5242880 bytes)
# or if web/.svelte-kit/output is present.

if [ -d "web/.svelte-kit/output" ]; then
  echo "[check-large-files] FAIL: web/.svelte-kit/output exists and must not be committed" >&2
  exit 1
fi

if [ -f "bun.lock" ]; then
  echo "[check-large-files] FAIL: bun.lock exists; pnpm-lock.yaml is the single lockfile" >&2
  exit 1
fi

LARGE_FILES=$(find . \
  -path ./node_modules -prune -o \
  -path ./web/node_modules -prune -o \
  -path ./web/build -prune -o \
  -path ./web/.svelte-kit -prune -o \
  -path ./.git -prune -o \
  -path ./.aistudio -prune -o \
  -path ./data -prune -o \
  -type f -size +5242880c -print)

if [ -n "${LARGE_FILES}" ]; then
  echo "[check-large-files] FAIL: Found file(s) larger than 5 MB:" >&2
  echo "${LARGE_FILES}" >&2
  exit 1
fi

echo "check-large-files passed (no tracked file > 5 MB, no tracked web/.svelte-kit output)."
