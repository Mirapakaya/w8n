import { p as prevent_snippet_stringification, s as store_get, u as unsubscribe_stores, e as escape_html, a as attr, i as ensure_array_like, c as attr_class } from "../../../../chunks/index2.js";
import "qrcode";
import { t } from "../../../../chunks/translations.js";
import { F as FILENAME } from "../../../../chunks/constants.js";
import "../../../../chunks/settings.js";
import "../../../../chunks/dialogs.js";
import { S as SettingsCategory } from "../../../../chunks/SettingsCategory.js";
import { S as Switcher } from "../../../../chunks/Switcher.js";
import { A as ActionButton } from "../../../../chunks/ActionButton.js";
import { D as Download } from "../../../../chunks/download2.js";
import { p as push_element, a as pop_element } from "../../../../chunks/Icon.js";
_page[FILENAME] = "src/routes/tools/qr/+page.svelte";
function _page($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      let qrInput = "https://w8n.pw";
      let ecLevel = "M";
      const downloadPng = async () => {
        return;
      };
      SettingsCategory($$renderer2, {
        sectionId: "qr",
        title: store_get($$store_subs ??= {}, "$t", t)("tools.page.qr"),
        children: prevent_snippet_stringification(($$renderer3) => {
          $$renderer3.push(`<div class="subtext">`);
          push_element($$renderer3, "div", 45, 4);
          $$renderer3.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("tools.qr.description"))}</div>`);
          pop_element();
          $$renderer3.push(` <div class="qr-stack svelte-179bq78">`);
          push_element($$renderer3, "div", 47, 4);
          $$renderer3.push(`<input class="qr-input svelte-179bq78"${attr("value", qrInput)} placeholder="enter link, text, or wi-fi string..." maxlength="1024" spellcheck="false"/>`);
          push_element($$renderer3, "input", 48, 8);
          pop_element();
          $$renderer3.push(` <div class="qr-controls svelte-179bq78">`);
          push_element($$renderer3, "div", 56, 8);
          Switcher($$renderer3, {
            description: "error correction level",
            children: prevent_snippet_stringification(($$renderer4) => {
              $$renderer4.push(`<!--[-->`);
              const each_array = ensure_array_like(["L", "M", "Q", "H"]);
              for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
                let lvl = each_array[$$index];
                $$renderer4.push(`<button${attr_class("button", void 0, { "active": ecLevel === lvl })}>`);
                push_element($$renderer4, "button", 59, 20);
                $$renderer4.push(`${escape_html(lvl)}</button>`);
                pop_element();
              }
              $$renderer4.push(`<!--]-->`);
            }),
            $$slots: { default: true }
          });
          $$renderer3.push(`<!----> `);
          ActionButton($$renderer3, {
            id: "download-qr",
            click: downloadPng,
            children: prevent_snippet_stringification(($$renderer4) => {
              Download($$renderer4, {});
              $$renderer4.push(`<!----> <span>`);
              push_element($$renderer4, "span", 74, 16);
              $$renderer4.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("button.download"))} png</span>`);
              pop_element();
            }),
            $$slots: { default: true }
          });
          $$renderer3.push(`<!----></div>`);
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
