// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import { defaultLocale } from "$lib/i18n/translations";
import type { AppSettings } from "$lib/types/settings";

const defaultSettings: AppSettings = {
    schemaVersion: 6,
    advanced: {
        debug: false,
        useWebCodecs: false,
    },
    appearance: {
        theme: "auto",
        language: defaultLocale,
        autoLanguage: true,
    },
    accessibility: {
        reduceMotion: false,
        reduceTransparency: false,
        disableHaptics: false,
        dontAutoOpenQueue: false,
    },
    save: {
        defaultExpiry: "1d",
        burnAfterReading: false,
        savingMethod: "download",
    },
    privacy: {
        disableAnalytics: true,
    },
    processing: {
        customInstanceURL: "",
        customApiKey: "",
        enableCustomInstances: false,
        enableCustomApiKey: false,
        seenCustomWarning: false,
    }
};

export default defaultSettings;
