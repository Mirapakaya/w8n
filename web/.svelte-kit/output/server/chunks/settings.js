import { r as readable, d as derived } from "./index.js";
import { merge } from "ts-deepmerge";
import { d as defaultLocale } from "./translations.js";
const defaultSettings = {
  schemaVersion: 6,
  advanced: {
    debug: false,
    useWebCodecs: false
  },
  appearance: {
    theme: "auto",
    language: defaultLocale,
    autoLanguage: true
  },
  accessibility: {
    reduceMotion: false,
    reduceTransparency: false,
    disableHaptics: false,
    dontAutoOpenQueue: false
  },
  save: {
    defaultExpiry: "1d",
    burnAfterReading: false,
    savingMethod: "download"
  },
  privacy: {
    disableAnalytics: true
  },
  processing: {
    customInstanceURL: "",
    customApiKey: "",
    enableCustomInstances: false,
    enableCustomApiKey: false,
    seenCustomWarning: false
  }
};
const migrate = (settings2) => {
  return {
    ...settings2,
    schemaVersion: 6
  };
};
const writeToStorage = (settings2) => {
  localStorage.setItem(
    "settings",
    JSON.stringify(settings2)
  );
  return settings2;
};
const loadFromStorage = () => {
  return {};
};
const loadFromString = (settings2) => {
  try {
    const parsed = JSON.parse(settings2);
    if (parsed.schemaVersion < defaultSettings.schemaVersion) {
      return writeToStorage(migrate(parsed));
    }
    return parsed;
  } catch {
    return {};
  }
};
let update;
const mergeWithDefaults = (partial) => {
  return merge(defaultSettings, partial);
};
const storedSettings = readable(
  loadFromStorage(),
  (_, _update) => {
    update = _update;
  }
);
function updateSetting(partial) {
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
function resetSettings() {
  update(() => {
    localStorage.removeItem("settings");
    return {};
  });
}
const settings = derived(
  storedSettings,
  ($settings) => mergeWithDefaults($settings)
);
export {
  storedSettings as a,
  defaultSettings as d,
  loadFromString as l,
  resetSettings as r,
  settings as s,
  updateSetting as u
};
