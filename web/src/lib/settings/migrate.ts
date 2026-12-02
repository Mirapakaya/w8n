// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import type {
    PartialSettings,
    AllPartialSettingsWithSchema,
} from "$lib/types/settings";

export const migrate = (settings: AllPartialSettingsWithSchema): PartialSettings => {
    return {
        ...settings,
        schemaVersion: 6,
    } as PartialSettings;
};
