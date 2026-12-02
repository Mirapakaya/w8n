import { s as store_get, p as prevent_snippet_stringification, u as unsubscribe_stores, k as ensure_array_like, e as escape_html } from "../../../../chunks/index2.js";
import { n as namedYoutubeDubLanguages, s as settings } from "../../../../chunks/settings.js";
import { t } from "../../../../chunks/translations.js";
import { a as audioFormatOptions, b as audioBitrateOptions } from "../../../../chunks/v2.js";
import { S as SettingsCategory, a as SettingsToggle } from "../../../../chunks/SettingsCategory.js";
import { S as Switcher, a as SettingsButton } from "../../../../chunks/SettingsButton.js";
import { S as SettingsDropdown } from "../../../../chunks/SettingsDropdown.js";
import { F as FILENAME } from "../../../../chunks/constants.js";
_page[FILENAME] = "src/routes/settings/audio/+page.svelte";
function _page($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      const displayLangs = namedYoutubeDubLanguages(store_get($$store_subs ??= {}, "$t", t));
      SettingsCategory($$renderer2, {
        sectionId: "format",
        title: store_get($$store_subs ??= {}, "$t", t)("settings.audio.format"),
        children: prevent_snippet_stringification(($$renderer3) => {
          Switcher($$renderer3, {
            big: true,
            description: store_get($$store_subs ??= {}, "$t", t)("settings.audio.format.description"),
            children: prevent_snippet_stringification(($$renderer4) => {
              $$renderer4.push(`<!--[-->`);
              const each_array = ensure_array_like(audioFormatOptions);
              for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
                let value = each_array[$$index];
                SettingsButton($$renderer4, {
                  settingContext: "save",
                  settingId: "audioFormat",
                  settingValue: value,
                  children: prevent_snippet_stringification(($$renderer5) => {
                    $$renderer5.push(`<!---->${escape_html(store_get($$store_subs ??= {}, "$t", t)(`settings.audio.format.${value}`))}`);
                  }),
                  $$slots: { default: true }
                });
              }
              $$renderer4.push(`<!--]-->`);
            }),
            $$slots: { default: true }
          });
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----> `);
      SettingsCategory($$renderer2, {
        sectionId: "bitrate",
        title: store_get($$store_subs ??= {}, "$t", t)("settings.audio.bitrate"),
        disabled: ["wav", "best"].includes(store_get($$store_subs ??= {}, "$settings", settings).save.audioFormat),
        children: prevent_snippet_stringification(($$renderer3) => {
          Switcher($$renderer3, {
            big: true,
            description: store_get($$store_subs ??= {}, "$t", t)("settings.audio.bitrate.description"),
            children: prevent_snippet_stringification(($$renderer4) => {
              $$renderer4.push(`<!--[-->`);
              const each_array_1 = ensure_array_like(audioBitrateOptions);
              for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
                let value = each_array_1[$$index_1];
                SettingsButton($$renderer4, {
                  settingContext: "save",
                  settingId: "audioBitrate",
                  settingValue: value,
                  children: prevent_snippet_stringification(($$renderer5) => {
                    $$renderer5.push(`<!---->${escape_html(value)}${escape_html(store_get($$store_subs ??= {}, "$t", t)("settings.audio.bitrate.kbps"))}`);
                  }),
                  $$slots: { default: true }
                });
              }
              $$renderer4.push(`<!--]-->`);
            }),
            $$slots: { default: true }
          });
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----> `);
      SettingsCategory($$renderer2, {
        sectionId: "youtube-better-audio",
        title: store_get($$store_subs ??= {}, "$t", t)("settings.audio.youtube.better_audio"),
        children: prevent_snippet_stringification(($$renderer3) => {
          SettingsToggle($$renderer3, {
            settingContext: "save",
            settingId: "youtubeBetterAudio",
            title: store_get($$store_subs ??= {}, "$t", t)("settings.audio.youtube.better_audio.title"),
            description: store_get($$store_subs ??= {}, "$t", t)("settings.audio.youtube.better_audio.description")
          });
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----> `);
      SettingsCategory($$renderer2, {
        sectionId: "youtube-dub",
        title: store_get($$store_subs ??= {}, "$t", t)("settings.audio.youtube.dub"),
        children: prevent_snippet_stringification(($$renderer3) => {
          SettingsDropdown($$renderer3, {
            title: store_get($$store_subs ??= {}, "$t", t)("settings.audio.youtube.dub.title"),
            description: store_get($$store_subs ??= {}, "$t", t)("settings.audio.youtube.dub.description"),
            items: displayLangs,
            settingContext: "save",
            settingId: "youtubeDubLang",
            selectedOption: store_get($$store_subs ??= {}, "$settings", settings).save.youtubeDubLang,
            selectedTitle: displayLangs[store_get($$store_subs ??= {}, "$settings", settings).save.youtubeDubLang]
          });
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----> `);
      SettingsCategory($$renderer2, {
        sectionId: "tiktok",
        title: store_get($$store_subs ??= {}, "$t", t)("settings.audio.tiktok.original"),
        children: prevent_snippet_stringification(($$renderer3) => {
          SettingsToggle($$renderer3, {
            settingContext: "save",
            settingId: "tiktokFullAudio",
            title: store_get($$store_subs ??= {}, "$t", t)("settings.audio.tiktok.original.title"),
            description: store_get($$store_subs ??= {}, "$t", t)("settings.audio.tiktok.original.description")
          });
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!---->`);
      if ($$store_subs) unsubscribe_stores($$store_subs);
    },
    _page
  );
}
_page.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  _page as default
};
//# sourceMappingURL=_page.svelte.js.map
