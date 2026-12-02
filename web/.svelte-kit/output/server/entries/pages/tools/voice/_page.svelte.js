import { p as prevent_snippet_stringification, s as store_get, u as unsubscribe_stores, e as escape_html } from "../../../../chunks/index2.js";
import { o as onDestroy } from "../../../../chunks/index-server.js";
import { t } from "../../../../chunks/translations.js";
import { F as FILENAME } from "../../../../chunks/constants.js";
import "../../../../chunks/settings.js";
import "../../../../chunks/dialogs.js";
import { S as SettingsCategory } from "../../../../chunks/SettingsCategory.js";
import { A as ActionButton } from "../../../../chunks/ActionButton.js";
import { M as Microphone } from "../../../../chunks/microphone.js";
import { p as push_element, a as pop_element } from "../../../../chunks/Icon.js";
_page[FILENAME] = "src/routes/tools/voice/+page.svelte";
function _page($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      let statusText = "ready to record from microphone";
      const startRecording = async () => {
        return;
      };
      onDestroy(() => {
      });
      SettingsCategory($$renderer2, {
        sectionId: "voice",
        title: store_get($$store_subs ??= {}, "$t", t)("tools.page.voice"),
        children: prevent_snippet_stringification(($$renderer3) => {
          $$renderer3.push(`<div class="subtext">`);
          push_element($$renderer3, "div", 121, 4);
          $$renderer3.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("tools.voice.description"))}</div>`);
          pop_element();
          $$renderer3.push(` <div class="voice-stack svelte-19y90x">`);
          push_element($$renderer3, "div", 123, 4);
          $$renderer3.push(`<div class="voice-controls svelte-19y90x">`);
          push_element($$renderer3, "div", 124, 8);
          {
            $$renderer3.push("<!--[0-->");
            ActionButton($$renderer3, {
              id: "start-voice",
              click: startRecording,
              children: prevent_snippet_stringification(($$renderer4) => {
                Microphone($$renderer4, {});
                $$renderer4.push(`<!----> <span>`);
                push_element($$renderer4, "span", 128, 20);
                $$renderer4.push(`record</span>`);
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
          push_element($$renderer3, "div", 149, 8);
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
