import { p as prevent_snippet_stringification, s as store_get, u as unsubscribe_stores } from "../../../../chunks/index2.js";
import { d as device } from "../../../../chunks/settings.js";
import { t } from "../../../../chunks/translations.js";
import { S as SettingsCategory, a as SettingsToggle } from "../../../../chunks/SettingsCategory.js";
import { F as FILENAME } from "../../../../chunks/constants.js";
_page[FILENAME] = "src/routes/settings/accessibility/+page.svelte";
function _page($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      SettingsCategory($$renderer2, {
        sectionId: "visual",
        title: store_get($$store_subs ??= {}, "$t", t)("settings.accessibility.visual"),
        children: prevent_snippet_stringification(($$renderer3) => {
          SettingsToggle($$renderer3, {
            settingContext: "accessibility",
            settingId: "reduceMotion",
            title: store_get($$store_subs ??= {}, "$t", t)("settings.accessibility.motion.title"),
            description: store_get($$store_subs ??= {}, "$t", t)("settings.accessibility.motion.description")
          });
          $$renderer3.push(`<!----> `);
          SettingsToggle($$renderer3, {
            settingContext: "accessibility",
            settingId: "reduceTransparency",
            title: store_get($$store_subs ??= {}, "$t", t)("settings.accessibility.transparency.title"),
            description: store_get($$store_subs ??= {}, "$t", t)("settings.accessibility.transparency.description")
          });
          $$renderer3.push(`<!---->`);
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----> `);
      SettingsCategory($$renderer2, {
        sectionId: "behavior",
        title: store_get($$store_subs ??= {}, "$t", t)("settings.accessibility.behavior"),
        children: prevent_snippet_stringification(($$renderer3) => {
          SettingsToggle($$renderer3, {
            settingContext: "accessibility",
            settingId: "dontAutoOpenQueue",
            title: store_get($$store_subs ??= {}, "$t", t)("settings.accessibility.auto_queue.title"),
            description: store_get($$store_subs ??= {}, "$t", t)("settings.accessibility.auto_queue.description")
          });
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----> `);
      if (device.supports.haptics) {
        $$renderer2.push("<!--[0-->");
        SettingsCategory($$renderer2, {
          sectionId: "haptics",
          title: store_get($$store_subs ??= {}, "$t", t)("settings.accessibility.haptics"),
          children: prevent_snippet_stringification(($$renderer3) => {
            SettingsToggle($$renderer3, {
              settingContext: "accessibility",
              settingId: "disableHaptics",
              title: store_get($$store_subs ??= {}, "$t", t)("settings.accessibility.haptics.title"),
              description: store_get($$store_subs ??= {}, "$t", t)("settings.accessibility.haptics.description")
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
