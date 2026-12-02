import { p as prevent_snippet_stringification, s as store_get, u as unsubscribe_stores, k as ensure_array_like, e as escape_html } from "../../../../chunks/index2.js";
import { v as variables } from "../../../../chunks/env.js";
import { t } from "../../../../chunks/translations.js";
import { l as localProcessingOptions } from "../../../../chunks/v6.js";
import { S as Switcher, a as SettingsButton } from "../../../../chunks/SettingsButton.js";
import { S as SettingsCategory, a as SettingsToggle } from "../../../../chunks/SettingsCategory.js";
import { F as FILENAME } from "../../../../chunks/constants.js";
_page[FILENAME] = "src/routes/settings/local/+page.svelte";
function _page($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      SettingsCategory($$renderer2, {
        sectionId: "media-processing",
        title: store_get($$store_subs ??= {}, "$t", t)("settings.local.saving"),
        beta: true,
        children: prevent_snippet_stringification(($$renderer3) => {
          Switcher($$renderer3, {
            big: true,
            description: store_get($$store_subs ??= {}, "$t", t)("settings.local.saving.description"),
            children: prevent_snippet_stringification(($$renderer4) => {
              $$renderer4.push(`<!--[-->`);
              const each_array = ensure_array_like(localProcessingOptions);
              for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
                let value = each_array[$$index];
                SettingsButton($$renderer4, {
                  settingContext: "save",
                  settingId: "localProcessing",
                  settingValue: value,
                  children: prevent_snippet_stringification(($$renderer5) => {
                    $$renderer5.push(`<!---->${escape_html(store_get($$store_subs ??= {}, "$t", t)(`settings.local.saving.${value}`))}`);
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
      if (variables.ENABLE_WEBCODECS) {
        $$renderer2.push("<!--[0-->");
        SettingsCategory($$renderer2, {
          sectionId: "webcodecs",
          title: store_get($$store_subs ??= {}, "$t", t)("settings.local.webcodecs"),
          beta: true,
          children: prevent_snippet_stringification(($$renderer3) => {
            SettingsToggle($$renderer3, {
              settingContext: "advanced",
              settingId: "useWebCodecs",
              title: store_get($$store_subs ??= {}, "$t", t)("settings.local.webcodecs.title"),
              description: store_get($$store_subs ??= {}, "$t", t)("settings.local.webcodecs.description")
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
