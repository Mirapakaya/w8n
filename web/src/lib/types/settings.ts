// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import languages from "$i18n/languages.json";
import type { RecursivePartial } from "$lib/types/generic";

export const themeOptions = ["auto", "light", "dark"] as const;
export const expiryOptions = ["1h", "1d", "4d", "7d"] as const;
export const savingMethodOptions = ["ask", "download", "share", "copy"] as const;

export type ExpiryOption = typeof expiryOptions[number];

export type AppSettings = {
    schemaVersion: 6,
    appearance: {
        theme: typeof themeOptions[number],
        language: keyof typeof languages,
        autoLanguage: boolean,
    },
    accessibility: {
        reduceMotion: boolean,
        reduceTransparency: boolean,
        disableHaptics: boolean,
        dontAutoOpenQueue: boolean,
    },
    save: {
        defaultExpiry: ExpiryOption,
        burnAfterReading: boolean,
        savingMethod: typeof savingMethodOptions[number],
    },
    privacy: {
        disableAnalytics: boolean,
    },
    advanced: {
        debug: boolean,
        useWebCodecs: boolean,
    },
    processing: {
        customInstanceURL: string,
        customApiKey: string,
        enableCustomInstances: boolean,
        enableCustomApiKey: boolean,
        seenCustomWarning: boolean,
    }
};

export type AnyAppSettings = AppSettings;
export type PartialSettings = RecursivePartial<AppSettings>;
export type AllPartialSettingsWithSchema = RecursivePartial<AnyAppSettings> & { schemaVersion: number };
