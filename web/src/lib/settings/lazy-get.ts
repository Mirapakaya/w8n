// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import defaults from "$lib/settings/defaults";
import type { AppSettings } from "$lib/types/settings";

export default function lazySettingGetter(settings: AppSettings) {
    return <
        Context extends Exclude<keyof AppSettings, 'schemaVersion'>,
        Id extends keyof AppSettings[Context]
    >(context: Context, key: Id) => {
        if (defaults[context][key] !== settings[context][key]) {
            return settings[context][key];
        }
    };
}
