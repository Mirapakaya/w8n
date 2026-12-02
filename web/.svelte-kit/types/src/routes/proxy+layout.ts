// @ts-nocheck
// SPDX-License-Identifier: CC-BY-NC-SA-4.0
export const prerender = true;
export const ssr = true;

import { browser } from '$app/environment';

import { get } from 'svelte/store';
import type { Load } from '@sveltejs/kit';

import { loadTranslations, defaultLocale } from '$lib/i18n/translations';

export const load = async ({ url }: Parameters<Load>[0]) => {
    const { pathname } = url;

    let preferredLocale = defaultLocale;

    if (browser) {
        preferredLocale = get((await import('$lib/i18n/locale')).default);
    }

    await loadTranslations(preferredLocale, pathname);
    return {};
}
