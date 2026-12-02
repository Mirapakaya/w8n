import { r as readable, d as derived } from "./index.js";
import { merge } from "ts-deepmerge";
import { d as defaultLocale } from "./translations.js";
const app = {
  is: {
    installed: false
  }
};
const device = {
  is: {
    iPhone: false,
    iPad: false,
    iOS: false,
    android: false,
    mobile: false
  },
  browser: {
    chrome: false,
    webkit: false
  },
  prefers: {
    language: "en",
    reducedMotion: false,
    reducedTransparency: false
  },
  supports: {
    share: false,
    directDownload: false,
    haptics: false,
    defaultLocalProcessing: false,
    multithreading: false
  },
  userAgent: "sveltekit server"
};
const defaultSettings = {
  schemaVersion: 6,
  advanced: {
    debug: false,
    useWebCodecs: false
  },
  appearance: {
    theme: "auto",
    language: defaultLocale,
    autoLanguage: true,
    hideRemuxTab: false
  },
  accessibility: {
    reduceMotion: false,
    reduceTransparency: false,
    disableHaptics: false,
    dontAutoOpenQueue: false
  },
  save: {
    alwaysProxy: false,
    localProcessing: device.supports.defaultLocalProcessing ? "preferred" : "disabled",
    audioBitrate: "128",
    audioFormat: "mp3",
    disableMetadata: false,
    downloadMode: "auto",
    filenameStyle: "basic",
    savingMethod: "download",
    allowH265: false,
    tiktokFullAudio: false,
    convertGif: true,
    videoQuality: "1080",
    subtitleLang: "none",
    youtubeVideoCodec: "h264",
    youtubeVideoContainer: "auto",
    youtubeDubLang: "original",
    youtubeHLS: false,
    youtubeBetterAudio: false
  },
  privacy: {
    disableAnalytics: false
  },
  processing: {
    customInstanceURL: "",
    customApiKey: "",
    enableCustomInstances: false,
    enableCustomApiKey: false,
    seenCustomWarning: false
  }
};
const languages = [
  // most popular languages are first, according to
  // https://en.wikipedia.org/wiki/List_of_languages_by_number_of_native_speakers
  "en",
  "es",
  "pt",
  "fr",
  "ru",
  "zh",
  "vi",
  "hi",
  "bn",
  "ja",
  "af",
  "am",
  "ar",
  "as",
  "az",
  "be",
  "bg",
  "bs",
  "ca",
  "cs",
  "da",
  "de",
  "el",
  "et",
  "eu",
  "fa",
  "fi",
  "fil",
  "gl",
  "gu",
  "hr",
  "hu",
  "hy",
  "id",
  "is",
  "it",
  "iw",
  "ka",
  "kk",
  "ko",
  "km",
  "kn",
  "ky",
  "lo",
  "lt",
  "lv",
  "mk",
  "ml",
  "mn",
  "mr",
  "ms",
  "my",
  "no",
  "ne",
  "nl",
  "or",
  "pa",
  "pl",
  "ro",
  "si",
  "sk",
  "sl",
  "sq",
  "sr",
  "sv",
  "sw",
  "ta",
  "te",
  "th",
  "tr",
  "uk",
  "ur",
  "uz",
  "zh-Hans",
  "zh-Hant",
  "zh-CN",
  "zh-HK",
  "zh-TW",
  "zu"
];
const youtubeDubLanguages = ["original", ...languages];
const subtitleLanguages = ["none", ...languages];
const namedLanguages = (languages2, t) => {
  return languages2.reduce((obj, lang) => {
    let name;
    switch (lang) {
      case "original":
        name = t("settings.youtube.dub.original");
        break;
      case "none":
        name = t("settings.subtitles.none");
        break;
      default: {
        let intlName;
        try {
          intlName = new Intl.DisplayNames([lang], { type: "language" }).of(lang);
        } catch {
        }
        name = `${intlName || "unknown"} (${lang})`;
        break;
      }
    }
    return {
      ...obj,
      [lang]: name
    };
  }, {});
};
const namedYoutubeDubLanguages = (t) => {
  return namedLanguages(youtubeDubLanguages, t);
};
const namedSubtitleLanguages = (t) => {
  return namedLanguages(subtitleLanguages, t);
};
const getBrowserLanguage = () => {
  if (typeof navigator !== "undefined") {
    const browserLanguage = navigator.language;
    if (youtubeDubLanguages.includes(browserLanguage)) {
      return browserLanguage;
    }
    const shortened = browserLanguage.split("-")[0];
    if (youtubeDubLanguages.includes(shortened)) {
      return shortened;
    }
  }
  return "original";
};
const migrations = {
  [3]: (settings2) => {
    const out = settings2;
    out.schemaVersion = 3;
    if (settings2?.save && "youtubeDubBrowserLang" in settings2.save) {
      if (settings2.save.youtubeDubBrowserLang) {
        out.save.youtubeDubLang = getBrowserLanguage();
      }
      delete settings2.save.youtubeDubBrowserLang;
    }
    return out;
  },
  [4]: (settings2) => {
    const out = settings2;
    out.schemaVersion = 4;
    if (settings2?.processing) {
      if ("allowDefaultOverride" in settings2.processing) {
        delete settings2.processing.allowDefaultOverride;
      }
      if ("seenOverrideWarning" in settings2.processing) {
        delete settings2.processing.seenOverrideWarning;
      }
    }
    return out;
  },
  [5]: (settings2) => {
    const out = settings2;
    out.schemaVersion = 5;
    if (settings2?.save) {
      if ("tiktokH265" in settings2.save) {
        out.save.allowH265 = settings2.save.tiktokH265;
        delete settings2.save.tiktokH265;
      }
      if ("twitterGif" in settings2.save) {
        out.save.convertGif = settings2.save.twitterGif;
        delete settings2.save.twitterGif;
      }
    }
    if (settings2?.privacy) {
      if ("alwaysProxy" in settings2.privacy) {
        out.save ??= {};
        out.save.alwaysProxy = settings2.privacy.alwaysProxy;
        delete settings2.privacy.alwaysProxy;
      }
    }
    if (settings2?.appearance) {
      if ("reduceMotion" in settings2.appearance) {
        out.accessibility ??= {};
        out.accessibility.reduceMotion = settings2.appearance.reduceMotion;
        delete settings2.appearance.reduceMotion;
      }
      if ("reduceTransparency" in settings2.appearance) {
        out.accessibility ??= {};
        out.accessibility.reduceTransparency = settings2.appearance.reduceTransparency;
        delete settings2.appearance.reduceTransparency;
      }
    }
    return out;
  },
  [6]: (settings2) => {
    const out = settings2;
    out.schemaVersion = 6;
    if (settings2?.save) {
      if ("localProcessing" in settings2.save) {
        out.save.localProcessing = settings2.save.localProcessing ? "preferred" : "disabled";
      }
    }
    return out;
  }
};
const migrate = (settings2) => {
  return Object.keys(migrations).map(Number).filter((version) => version > settings2.schemaVersion).reduce((settings22, migrationVersion) => {
    return migrations[migrationVersion](settings22);
  }, settings2);
};
const updatePlausiblePreference = (settings2) => {
  if (settings2.privacy?.disableAnalytics) {
    localStorage.setItem("plausible_ignore", "true");
  } else if (localStorage.getItem("plausible_ignore") !== null) {
    localStorage.removeItem("plausible_ignore");
  }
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
  const parsed = JSON.parse(settings2);
  if (parsed.schemaVersion < defaultSettings.schemaVersion) {
    return writeToStorage(migrate(parsed));
  }
  return parsed;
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
    updatePlausiblePreference(partial);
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
  app as a,
  defaultSettings as b,
  storedSettings as c,
  device as d,
  namedSubtitleLanguages as e,
  loadFromString as l,
  namedYoutubeDubLanguages as n,
  resetSettings as r,
  settings as s,
  updateSetting as u,
  youtubeDubLanguages as y
};
//# sourceMappingURL=settings.js.map
