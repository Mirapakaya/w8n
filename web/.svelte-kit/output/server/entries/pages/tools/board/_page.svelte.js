import { p as prevent_snippet_stringification, s as store_get, u as unsubscribe_stores, e as escape_html, i as ensure_array_like, c as attr_class } from "../../../../chunks/index2.js";
import { o as onDestroy } from "../../../../chunks/index-server.js";
import "socket.io-client";
import { t } from "../../../../chunks/translations.js";
import { F as FILENAME } from "../../../../chunks/constants.js";
import "../../../../chunks/settings.js";
import "../../../../chunks/dialogs.js";
import { r as randomShortCode } from "../../../../chunks/crypto.js";
import { S as SettingsCategory } from "../../../../chunks/SettingsCategory.js";
import { S as Switcher } from "../../../../chunks/Switcher.js";
import { A as ActionButton } from "../../../../chunks/ActionButton.js";
import { T as Trash } from "../../../../chunks/trash.js";
import { D as Download } from "../../../../chunks/download2.js";
import { p as push_element, a as pop_element } from "../../../../chunks/Icon.js";
_page[FILENAME] = "src/routes/tools/board/+page.svelte";
function _page($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      randomShortCode(6);
      let strokeColor = "#e1394b";
      let strokeSize = 3;
      const colors = [
        { label: "red", hex: "#e1394b" },
        { label: "green", hex: "#39a95b" },
        { label: "blue", hex: "#268bd2" },
        { label: "white", hex: "#e5e5e5" }
      ];
      onDestroy(() => {
      });
      const clearBoard = () => {
      };
      const exportPng = () => {
        return;
      };
      SettingsCategory($$renderer2, {
        sectionId: "board",
        title: store_get($$store_subs ??= {}, "$t", t)("tools.page.board"),
        children: prevent_snippet_stringification(($$renderer3) => {
          $$renderer3.push(`<div class="subtext">`);
          push_element($$renderer3, "div", 124, 4);
          $$renderer3.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("tools.board.description"))}</div>`);
          pop_element();
          $$renderer3.push(` <div class="board-stack svelte-1skbrin">`);
          push_element($$renderer3, "div", 126, 4);
          $$renderer3.push(`<div class="board-toolbar svelte-1skbrin">`);
          push_element($$renderer3, "div", 127, 8);
          Switcher($$renderer3, {
            children: prevent_snippet_stringification(($$renderer4) => {
              $$renderer4.push(`<!--[-->`);
              const each_array = ensure_array_like(colors);
              for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
                let c = each_array[$$index];
                $$renderer4.push(`<button${attr_class("button", void 0, { "active": strokeColor === c.hex })}>`);
                push_element($$renderer4, "button", 130, 20);
                $$renderer4.push(`${escape_html(c.label)}</button>`);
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
              const each_array_1 = ensure_array_like([2, 4, 8]);
              for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
                let sz = each_array_1[$$index_1];
                $$renderer4.push(`<button${attr_class("button", void 0, { "active": strokeSize === sz })}>`);
                push_element($$renderer4, "button", 145, 20);
                $$renderer4.push(`${escape_html(sz)}px</button>`);
                pop_element();
              }
              $$renderer4.push(`<!--]-->`);
            }),
            $$slots: { default: true }
          });
          $$renderer3.push(`<!----> <div class="board-actions svelte-1skbrin">`);
          push_element($$renderer3, "div", 158, 12);
          ActionButton($$renderer3, {
            id: "clear-board",
            click: clearBoard,
            children: prevent_snippet_stringification(($$renderer4) => {
              Trash($$renderer4, {});
              $$renderer4.push(`<!----> <span>`);
              push_element($$renderer4, "span", 161, 20);
              $$renderer4.push(`clear</span>`);
              pop_element();
            }),
            $$slots: { default: true }
          });
          $$renderer3.push(`<!----> `);
          ActionButton($$renderer3, {
            id: "export-board",
            click: exportPng,
            children: prevent_snippet_stringification(($$renderer4) => {
              Download($$renderer4, {});
              $$renderer4.push(`<!----> <span>`);
              push_element($$renderer4, "span", 165, 20);
              $$renderer4.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("button.download"))}</span>`);
              pop_element();
            }),
            $$slots: { default: true }
          });
          $$renderer3.push(`<!----></div>`);
          pop_element();
          $$renderer3.push(`</div>`);
          pop_element();
          $$renderer3.push(` <canvas class="board-canvas svelte-1skbrin" width="640" height="360">`);
          push_element($$renderer3, "canvas", 170, 8);
          $$renderer3.push(`</canvas>`);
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
