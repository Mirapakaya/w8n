// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import { writable } from "svelte/store";
import type { AppDownloadButtonState } from "$lib/types/omnibox";

export const link = writable("");
export const downloadButtonState = writable<AppDownloadButtonState>("idle");
