import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification, h as slot, c as attr_class, a as attr, e as escape_html, i as ensure_array_like, d as bind_props, s as store_get, u as unsubscribe_stores } from "../../../../chunks/index2.js";
import { s as settings } from "../../../../chunks/settings.js";
import { t as themeOptions, e as expiryOptions, S as SettingsToggle } from "../../../../chunks/SettingsToggle.js";
import { t, a as locales } from "../../../../chunks/translations.js";
import { S as Switcher } from "../../../../chunks/Switcher.js";
import { S as SettingsButton } from "../../../../chunks/SettingsButton.js";
import { S as SettingsCategory } from "../../../../chunks/SettingsCategory.js";
import { f as fallback } from "../../../../chunks/utils2.js";
import { F as FILENAME } from "../../../../chunks/constants.js";
import { I as Icon, p as push_element, a as pop_element } from "../../../../chunks/Icon.js";
Selector[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/selector.svelte";
function Selector($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        ["path", { "d": "M8 9l4 -4l4 4" }],
        ["path", { "d": "M16 15l-4 4l-4 -4" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "selector" },
        $$sanitized_props,
        {
          iconNode,
          children: prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<!--[-->`);
            slot($$renderer3, $$props, "default", {});
            $$renderer3.push(`<!--]-->`);
          }),
          $$slots: { default: true }
        }
      ]));
    },
    Selector
  );
}
Selector.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
SettingsDropdown[FILENAME] = "src/components/settings/SettingsDropdown.svelte";
function SettingsDropdown($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let title = $$props["title"];
      let description = fallback($$props["description"], "");
      let items = $$props["items"];
      let settingId = $$props["settingId"];
      let settingContext = $$props["settingContext"];
      let selectedOption = $$props["selectedOption"];
      let selectedTitle = $$props["selectedTitle"];
      let disabled = fallback($$props["disabled"], false);
      $$renderer2.push(`<div${attr_class("selector-parent svelte-1rqx7cy", void 0, { "disabled": disabled })}${attr("aria-hidden", disabled)}>`);
      push_element($$renderer2, "div", 30, 0);
      $$renderer2.push(`<div id="selector" class="selector button svelte-1rqx7cy">`);
      push_element($$renderer2, "div", 31, 4);
      $$renderer2.push(`<div class="selector-info svelte-1rqx7cy">`);
      push_element($$renderer2, "div", 32, 8);
      $$renderer2.push(`<h4 class="selector-title">`);
      push_element($$renderer2, "h4", 33, 12);
      $$renderer2.push(`${escape_html(title)}</h4>`);
      pop_element();
      $$renderer2.push(` <div class="right-side svelte-1rqx7cy">`);
      push_element($$renderer2, "div", 36, 12);
      $$renderer2.push(`<span class="selector-current svelte-1rqx7cy" aria-hidden="true">`);
      push_element($$renderer2, "span", 37, 16);
      $$renderer2.push(`${escape_html(selectedTitle?.split("(", 2)[0])}</span>`);
      pop_element();
      $$renderer2.push(` `);
      Selector($$renderer2, {});
      $$renderer2.push(`<!----></div>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(` <select${attr("disabled", disabled, true)} class="svelte-1rqx7cy">`);
      push_element($$renderer2, "select", 44, 8);
      $$renderer2.push(`<!--[-->`);
      const each_array = ensure_array_like(Object.keys(items));
      for (let i = 0, $$length = each_array.length; i < $$length; i++) {
        let value = each_array[i];
        $$renderer2.option(
          { value, selected: selectedOption === value, class: "" },
          ($$renderer3) => {
            push_element($$renderer3, "option", 50, 16);
            $$renderer3.push(`${escape_html(items[value])}`);
            pop_element();
          },
          "svelte-1rqx7cy"
        );
        $$renderer2.push(` `);
        if (i === 0) {
          $$renderer2.push(`<!--[0--><hr/>`);
          push_element($$renderer2, "hr", 54, 20);
          pop_element();
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]-->`);
      }
      $$renderer2.push(`<!--]--><!></select>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(` `);
      if (description) {
        $$renderer2.push(`<!--[0--><div class="subtext">`);
        push_element($$renderer2, "div", 61, 8);
        $$renderer2.push(`${escape_html(description)}</div>`);
        pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      pop_element();
      bind_props($$props, {
        title,
        description,
        items,
        settingId,
        settingContext,
        selectedOption,
        selectedTitle,
        disabled
      });
    },
    SettingsDropdown
  );
}
SettingsDropdown.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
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
        sectionId: "defaults",
        title: store_get($$store_subs ??= {}, "$t", t)("settings.defaults"),
        children: prevent_snippet_stringification(($$renderer3) => {
          Switcher($$renderer3, {
            big: true,
            description: store_get($$store_subs ??= {}, "$t", t)("settings.defaults.expiry.description"),
            children: prevent_snippet_stringification(($$renderer4) => {
              $$renderer4.push(`<!--[-->`);
              const each_array_1 = ensure_array_like(expiryOptions);
              for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
                let value = each_array_1[$$index_1];
                SettingsButton($$renderer4, {
                  settingContext: "save",
                  settingId: "defaultExpiry",
                  settingValue: value,
                  children: prevent_snippet_stringification(($$renderer5) => {
                    $$renderer5.push(`<!---->${escape_html(store_get($$store_subs ??= {}, "$t", t)(`save.expiry.${value}`))}`);
                  }),
                  $$slots: { default: true }
                });
              }
              $$renderer4.push(`<!--]-->`);
            }),
            $$slots: { default: true }
          });
          $$renderer3.push(`<!----> `);
          SettingsToggle($$renderer3, {
            settingContext: "save",
            settingId: "burnAfterReading",
            title: store_get($$store_subs ??= {}, "$t", t)("settings.defaults.burn.title"),
            description: store_get($$store_subs ??= {}, "$t", t)("settings.defaults.burn.description")
          });
          $$renderer3.push(`<!---->`);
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
