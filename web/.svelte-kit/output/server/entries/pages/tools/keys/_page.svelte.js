import { p as prevent_snippet_stringification, s as store_get, u as unsubscribe_stores, e as escape_html, i as ensure_array_like, c as attr_class } from "../../../../chunks/index2.js";
import { t } from "../../../../chunks/translations.js";
import { F as FILENAME } from "../../../../chunks/constants.js";
import "../../../../chunks/settings.js";
import { S as SettingsCategory } from "../../../../chunks/SettingsCategory.js";
import { S as Switcher } from "../../../../chunks/Switcher.js";
import { A as ActionButton } from "../../../../chunks/ActionButton.js";
import { R as Refresh } from "../../../../chunks/refresh.js";
import { C as Copy } from "../../../../chunks/copy.js";
import { p as push_element, a as pop_element } from "../../../../chunks/Icon.js";
_page[FILENAME] = "src/routes/tools/keys/+page.svelte";
function _page($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      let mode = "password";
      let length = 32;
      let generated = "";
      const makeSecret = (m, len) => {
        return "";
      };
      const regenerate = () => {
        generated = makeSecret();
      };
      const copySecret = async () => {
        return;
      };
      SettingsCategory($$renderer2, {
        sectionId: "keys",
        title: store_get($$store_subs ??= {}, "$t", t)("tools.page.keys"),
        children: prevent_snippet_stringification(($$renderer3) => {
          $$renderer3.push(`<div class="subtext">`);
          push_element($$renderer3, "div", 91, 4);
          $$renderer3.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("tools.keys.description"))}</div>`);
          pop_element();
          $$renderer3.push(` <div class="keys-stack svelte-124ryfl">`);
          push_element($$renderer3, "div", 93, 4);
          $$renderer3.push(`<div class="output-box svelte-124ryfl">`);
          push_element($$renderer3, "div", 94, 8);
          $$renderer3.push(`<span class="secret-value svelte-124ryfl">`);
          push_element($$renderer3, "span", 95, 12);
          $$renderer3.push(`${escape_html(generated)}</span>`);
          pop_element();
          $$renderer3.push(`</div>`);
          pop_element();
          $$renderer3.push(` <div class="controls-row svelte-124ryfl">`);
          push_element($$renderer3, "div", 98, 8);
          Switcher($$renderer3, {
            children: prevent_snippet_stringification(($$renderer4) => {
              $$renderer4.push(`<!--[-->`);
              const each_array = ensure_array_like(["password", "hex", "base64url", "passphrase"]);
              for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
                let m = each_array[$$index];
                $$renderer4.push(`<button${attr_class("button", void 0, { "active": mode === m })}>`);
                push_element($$renderer4, "button", 101, 20);
                $$renderer4.push(`${escape_html(m)}</button>`);
                pop_element();
              }
              $$renderer4.push(`<!--]-->`);
            }),
            $$slots: { default: true }
          });
          $$renderer3.push(`<!----> `);
          Switcher($$renderer3, {
            children: prevent_snippet_stringification(($$renderer4) => {
              $$renderer4.push(`<!--[-->`);
              const each_array_1 = ensure_array_like([16, 32, 64]);
              for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
                let len = each_array_1[$$index_1];
                $$renderer4.push(`<button${attr_class("button", void 0, { "active": length === len })}>`);
                push_element($$renderer4, "button", 116, 20);
                $$renderer4.push(`${escape_html(len)}</button>`);
                pop_element();
              }
              $$renderer4.push(`<!--]-->`);
            }),
            $$slots: { default: true }
          });
          $$renderer3.push(`<!----> <div class="action-pair svelte-124ryfl">`);
          push_element($$renderer3, "div", 129, 12);
          ActionButton($$renderer3, {
            id: "regen-key",
            click: regenerate,
            children: prevent_snippet_stringification(($$renderer4) => {
              Refresh($$renderer4, {});
              $$renderer4.push(`<!----> <span>`);
              push_element($$renderer4, "span", 132, 20);
              $$renderer4.push(`generate</span>`);
              pop_element();
            }),
            $$slots: { default: true }
          });
          $$renderer3.push(`<!----> `);
          ActionButton($$renderer3, {
            id: "copy-key",
            click: copySecret,
            children: prevent_snippet_stringification(($$renderer4) => {
              Copy($$renderer4, {});
              $$renderer4.push(`<!----> <span>`);
              push_element($$renderer4, "span", 136, 20);
              $$renderer4.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("button.copy"))}</span>`);
              pop_element();
            }),
            $$slots: { default: true }
          });
          $$renderer3.push(`<!----></div>`);
          pop_element();
          $$renderer3.push(`</div>`);
          pop_element();
          $$renderer3.push(`</div>`);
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
