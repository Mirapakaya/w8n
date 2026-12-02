import { d as derived } from "./index.js";
import { l as languages } from "./i18n_languages.json.js";
import { d as device, s as settings } from "./settings.js";
import { I as INTERNAL_locale, d as defaultLocale } from "./translations.js";
const isValid = (lang) => Object.keys(languages).includes(lang);
const locale = derived(
  settings,
  ($settings) => {
    let currentLocale = defaultLocale;
    if ($settings.appearance.autoLanguage) {
      if (isValid(device.prefers.language)) {
        currentLocale = device.prefers.language;
      }
    } else {
      if (isValid($settings.appearance.language)) {
        currentLocale = $settings.appearance.language;
      }
    }
    INTERNAL_locale.set(currentLocale);
    return currentLocale;
  }
);
export {
  locale as l
};
//# sourceMappingURL=locale.js.map
