import { p as prevent_snippet_stringification, s as store_get, u as unsubscribe_stores, e as escape_html } from "../../../../chunks/index2.js";
import { o as onDestroy } from "../../../../chunks/index-server.js";
import { t } from "../../../../chunks/translations.js";
import { F as FILENAME } from "../../../../chunks/constants.js";
import "../../../../chunks/settings.js";
import "../../../../chunks/dialogs.js";
import { S as SettingsCategory } from "../../../../chunks/SettingsCategory.js";
import { A as ActionButton } from "../../../../chunks/ActionButton.js";
import { D as Device_desktop } from "../../../../chunks/device-desktop.js";
import { p as push_element, a as pop_element } from "../../../../chunks/Icon.js";
_page[FILENAME] = "src/routes/tools/screen/+page.svelte";
function _page($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      let statusText = "ready to capture screen or window";
      const startCapture = async () => {
        return;
      };
      onDestroy(() => {
      });
      SettingsCategory($$renderer2, {
        sectionId: "screen",
        title: store_get($$store_subs ??= {}, "$t", t)("tools.page.screen"),
        children: prevent_snippet_stringification(($$renderer3) => {
          $$renderer3.push(`<div class="subtext">`);
          push_element($$renderer3, "div", 120, 4);
          $$renderer3.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("tools.screen.description"))}</div>`);
          pop_element();
          $$renderer3.push(` <div class="screen-stack svelte-g7c6fh">`);
          push_element($$renderer3, "div", 122, 4);
          $$renderer3.push(`<div class="screen-controls svelte-g7c6fh">`);
          push_element($$renderer3, "div", 123, 8);
          {
            $$renderer3.push("<!--[0-->");
            ActionButton($$renderer3, {
              id: "start-screen",
              click: startCapture,
              children: prevent_snippet_stringification(($$renderer4) => {
                Device_desktop($$renderer4, {});
                $$renderer4.push(`<!----> <span>`);
                push_element($$renderer4, "span", 127, 20);
                $$renderer4.push(`record screen</span>`);
                pop_element();
              }),
              $$slots: { default: true }
            });
          }
          $$renderer3.push(`<!--]--> `);
          {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--></div>`);
          pop_element();
          $$renderer3.push(` <div class="subtext">`);
          push_element($$renderer3, "div", 148, 8);
          $$renderer3.push(`${escape_html(statusText)}</div>`);
          pop_element();
          $$renderer3.push(` `);
          {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--></div>`);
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
