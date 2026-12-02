import { p as prevent_snippet_stringification, s as store_get, u as unsubscribe_stores, k as ensure_array_like, e as escape_html } from "../../../../chunks/index2.js";
import { s as settings, d as device } from "../../../../chunks/settings.js";
import { t as themeOptions } from "../../../../chunks/v2.js";
import { t, a as locales } from "../../../../chunks/translations.js";
import { S as Switcher, a as SettingsButton } from "../../../../chunks/SettingsButton.js";
import { S as SettingsCategory, a as SettingsToggle } from "../../../../chunks/SettingsCategory.js";
import { S as SettingsDropdown } from "../../../../chunks/SettingsDropdown.js";
import { F as FILENAME } from "../../../../chunks/constants.js";
_page[FILENAME] = "src/routes/settings/appearance/+page.svelte";
function _page($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      const dropdownItems = () => {
        return store_get($$store_subs ??= {}, "$locales", locales).reduce(
          (obj, lang) => {
            return {
              ...obj,
              [lang]: store_get($$store_subs ??= {}, "$t", t)(`languages.${lang}`)
            };
          },
          {}
        );
      };
      SettingsCategory($$renderer2, {
        sectionId: "theme",
        title: store_get($$store_subs ??= {}, "$t", t)("settings.theme"),
        children: prevent_snippet_stringification(($$renderer3) => {
          Switcher($$renderer3, {
            big: true,
            description: store_get($$store_subs ??= {}, "$t", t)("settings.theme.description"),
            children: prevent_snippet_stringification(($$renderer4) => {
              $$renderer4.push(`<!--[-->`);
              const each_array = ensure_array_like(themeOptions);
              for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
                let value = each_array[$$index];
                SettingsButton($$renderer4, {
                  settingContext: "appearance",
                  settingId: "theme",
                  settingValue: value,
                  children: prevent_snippet_stringification(($$renderer5) => {
                    $$renderer5.push(`<!---->${escape_html(store_get($$store_subs ??= {}, "$t", t)(`settings.theme.${value}`))}`);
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
        sectionId: "language",
        title: store_get($$store_subs ??= {}, "$t", t)("settings.language"),
        children: prevent_snippet_stringification(($$renderer3) => {
          SettingsToggle($$renderer3, {
            settingContext: "appearance",
            settingId: "autoLanguage",
            title: store_get($$store_subs ??= {}, "$t", t)("settings.language.auto.title"),
            description: store_get($$store_subs ??= {}, "$t", t)("settings.language.auto.description")
          });
          $$renderer3.push(`<!----> `);
          SettingsDropdown($$renderer3, {
            title: store_get($$store_subs ??= {}, "$t", t)("settings.language.preferred.title"),
            description: store_get($$store_subs ??= {}, "$t", t)("settings.language.preferred.description"),
            items: dropdownItems(),
            settingContext: "appearance",
            settingId: "language",
            selectedOption: store_get($$store_subs ??= {}, "$settings", settings).appearance.language,
            selectedTitle: store_get($$store_subs ??= {}, "$t", t)(`languages.${store_get($$store_subs ??= {}, "$settings", settings).appearance.language}`),
            disabled: store_get($$store_subs ??= {}, "$settings", settings).appearance.autoLanguage
          });
          $$renderer3.push(`<!---->`);
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----> `);
      if (device.is.mobile) {
        $$renderer2.push("<!--[0-->");
        SettingsCategory($$renderer2, {
          sectionId: "tabs",
          title: store_get($$store_subs ??= {}, "$t", t)("settings.tabs"),
          children: prevent_snippet_stringification(($$renderer3) => {
            SettingsToggle($$renderer3, {
              settingContext: "appearance",
              settingId: "hideRemuxTab",
              title: store_get($$store_subs ??= {}, "$t", t)("settings.tabs.hide_remux"),
              description: store_get($$store_subs ??= {}, "$t", t)("settings.tabs.hide_remux.description")
            });
          }),
          $$slots: { default: true }
        });
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]-->`);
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
