import { p as prevent_snippet_stringification, s as store_get, u as unsubscribe_stores, e as escape_html } from "../../../../chunks/index2.js";
import { v as variables } from "../../../../chunks/env.js";
import { t } from "../../../../chunks/translations.js";
import { O as OuterLink } from "../../../../chunks/OuterLink.js";
import { S as SettingsCategory, a as SettingsToggle } from "../../../../chunks/SettingsCategory.js";
import { F as FILENAME } from "../../../../chunks/constants.js";
import { p as push_element, a as pop_element } from "../../../../chunks/Icon.js";
_page[FILENAME] = "src/routes/settings/privacy/+page.svelte";
function _page($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      SettingsCategory($$renderer2, {
        sectionId: "tunnel",
        title: store_get($$store_subs ??= {}, "$t", t)("settings.privacy.tunnel"),
        children: prevent_snippet_stringification(($$renderer3) => {
          SettingsToggle($$renderer3, {
            settingContext: "save",
            settingId: "alwaysProxy",
            title: store_get($$store_subs ??= {}, "$t", t)("settings.privacy.tunnel.title"),
            description: store_get($$store_subs ??= {}, "$t", t)("settings.privacy.tunnel.description")
          });
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----> `);
      if (variables.PLAUSIBLE_ENABLED) {
        $$renderer2.push("<!--[0-->");
        SettingsCategory($$renderer2, {
          sectionId: "analytics",
          title: store_get($$store_subs ??= {}, "$t", t)("settings.privacy.analytics"),
          children: prevent_snippet_stringification(($$renderer3) => {
            SettingsToggle($$renderer3, {
              settingContext: "privacy",
              settingId: "disableAnalytics",
              title: store_get($$store_subs ??= {}, "$t", t)("settings.privacy.analytics.title"),
              description: store_get($$store_subs ??= {}, "$t", t)("settings.privacy.analytics.description")
            });
            $$renderer3.push(`<!----> <div class="subtext learn-more-plausible svelte-wdg5ez">`);
            push_element($$renderer3, "div", 25, 8);
            OuterLink($$renderer3, {
              href: "https://plausible.io/privacy-focused-web-analytics",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->${escape_html(store_get($$store_subs ??= {}, "$t", t)("settings.privacy.analytics.learnmore"))}`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----></div>`);
            pop_element();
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
