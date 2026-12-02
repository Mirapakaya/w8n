import { p as prevent_snippet_stringification, s as store_get, u as unsubscribe_stores, e as escape_html } from "../../../../chunks/index2.js";
import { t } from "../../../../chunks/translations.js";
import { S as SettingsCategory } from "../../../../chunks/SettingsCategory.js";
import { F as FILENAME } from "../../../../chunks/constants.js";
import { p as push_element, a as pop_element } from "../../../../chunks/Icon.js";
_page[FILENAME] = "src/routes/tools/screen/+page.svelte";
function _page($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      SettingsCategory($$renderer2, {
        sectionId: "screen",
        title: store_get($$store_subs ??= {}, "$t", t)("tools.page.screen"),
        children: prevent_snippet_stringification(($$renderer3) => {
          $$renderer3.push(`<div class="subtext">`);
          push_element($$renderer3, "div", 7, 4);
          $$renderer3.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("tools.screen.description"))}</div>`);
          pop_element();
        }),
        $$slots: { default: true }
      });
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
