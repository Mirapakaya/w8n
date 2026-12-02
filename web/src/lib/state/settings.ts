// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import { derived, readable, type Updater } from 'svelte/store';
import { browser } from '$app/environment';
import { merge } from 'ts-deepmerge';
import type {
    PartialSettings,
    AllPartialSettingsWithSchema,
    AppSettings
} from '../types/settings';
import defaultSettings from '../settings/defaults';
import { migrate } from '$lib/settings/migrate';

const writeToStorage = (settings: PartialSettings) => {
    localStorage.setItem(
        "settings",
        JSON.stringify(settings)
    );

    return settings;
};

const loadFromStorage = () => {
    if (!browser)
        return {};

    const settings = localStorage.getItem('settings');
    if (!settings) {
        return {};
    }

    return loadFromString(settings);
};

export const loadFromString = (settings: string): PartialSettings => {
    try {
        const parsed = JSON.parse(settings) as AllPartialSettingsWithSchema;
        if (parsed.schemaVersion < defaultSettings.schemaVersion) {
            return writeToStorage(migrate(parsed));
        }

        return parsed as PartialSettings;
    } catch {
        return {};
    }
};

let update: (_: Updater<PartialSettings>) => void;

const mergeWithDefaults = (partial: PartialSettings) => {
    return merge(defaultSettings, partial) as AppSettings;
};

export const storedSettings = readable<PartialSettings>(
    loadFromStorage(),
    (_, _update) => { update = _update; }
);

export function updateSetting(partial: PartialSettings) {
    update((current) => {
        const updated = writeToStorage(
            merge(
                current,
                partial,
                { schemaVersion: defaultSettings.schemaVersion }
            )
        );

        return updated;
    });
}

export function resetSettings() {
    update(() => {
        localStorage.removeItem('settings');
        return {};
    });
}

export default derived(
    storedSettings,
    $settings => mergeWithDefaults($settings)
);
