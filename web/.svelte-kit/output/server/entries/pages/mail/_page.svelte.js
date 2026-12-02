import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification, h as slot, n as head, e as escape_html, i as ensure_array_like, c as attr_class, s as store_get, u as unsubscribe_stores, k as derived, a as attr, b as stringify } from "../../../chunks/index2.js";
import { I as Icon, p as push_element, a as pop_element } from "../../../chunks/Icon.js";
import { t } from "../../../chunks/translations.js";
import { F as FILENAME } from "../../../chunks/constants.js";
import "../../../chunks/settings.js";
import { M as Mascot } from "../../../chunks/Mascot.js";
import { A as ActionButton } from "../../../chunks/ActionButton.js";
import { B as BulletExplain } from "../../../chunks/BulletExplain.js";
import { M as Mail } from "../../../chunks/mail.js";
import { T as Trash } from "../../../chunks/trash.js";
import { C as Copy } from "../../../chunks/copy.js";
import { R as Refresh } from "../../../chunks/refresh.js";
Clock[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/clock.svelte";
function Clock($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        ["path", { "d": "M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0" }],
        ["path", { "d": "M12 7v5l3 3" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "clock" },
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
    Clock
  );
}
Clock.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Sparkles[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/sparkles.svelte";
function Sparkles($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        [
          "path",
          {
            "d": "M16 18a2 2 0 0 1 2 2a2 2 0 0 1 2 -2a2 2 0 0 1 -2 -2a2 2 0 0 1 -2 2zm0 -12a2 2 0 0 1 2 2a2 2 0 0 1 2 -2a2 2 0 0 1 -2 -2a2 2 0 0 1 -2 2zm-7 12a6 6 0 0 1 6 -6a6 6 0 0 1 -6 -6a6 6 0 0 1 -6 6a6 6 0 0 1 6 6z"
          }
        ]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "sparkles" },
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
    Sparkles
  );
}
Sparkles.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
_page[FILENAME] = "src/routes/mail/+page.svelte";
function _page($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      let mood = "smile";
      let messages = [];
      let selectedId = "";
      let selectedMessage = derived(() => messages.find((m) => m.id === selectedId) || messages[0]);
      const refreshInbox = async () => {
        return;
      };
      const receiveTestCode = async () => {
        return;
      };
      const copyAddress = async () => {
        return;
      };
      const wipeInbox = async () => {
        return;
      };
      head("1vg7u7g", $$renderer2, ($$renderer3) => {
        $$renderer3.push(`<meta property="og:title"${attr("content", `${stringify(store_get($$store_subs ??= {}, "$t", t)("tabs.mail"))} ~ ${stringify(store_get($$store_subs ??= {}, "$t", t)("general.w8n"))}`)}/>`);
        push_element($$renderer3, "meta", 105, 4);
        pop_element();
        $$renderer3.title(($$renderer4) => {
          $$renderer4.push(`<title>${escape_html(store_get($$store_subs ??= {}, "$t", t)("tabs.mail"))} ~ ${escape_html(store_get($$store_subs ??= {}, "$t", t)("general.w8n"))}</title>`);
        });
      });
      $$renderer2.push(`<div id="mail-page-container" class="center-column-container svelte-1vg7u7g">`);
      push_element($$renderer2, "div", 111, 0);
      $$renderer2.push(`<main id="mail-main-content" tabindex="-1" data-first-focus="" class="svelte-1vg7u7g">`);
      push_element($$renderer2, "main", 112, 4);
      Mascot($$renderer2, { mood });
      $$renderer2.push(`<!----> <div class="mail-panel svelte-1vg7u7g">`);
      push_element($$renderer2, "div", 115, 8);
      $$renderer2.push(`<div class="address-bar svelte-1vg7u7g">`);
      push_element($$renderer2, "div", 116, 12);
      $$renderer2.push(`<div class="address-box svelte-1vg7u7g">`);
      push_element($$renderer2, "div", 117, 16);
      $$renderer2.push(`${escape_html("allocating...")}</div>`);
      pop_element();
      $$renderer2.push(` <div class="address-actions svelte-1vg7u7g">`);
      push_element($$renderer2, "div", 118, 16);
      ActionButton($$renderer2, {
        id: "copy-mail",
        click: copyAddress,
        children: prevent_snippet_stringification(($$renderer3) => {
          Copy($$renderer3, {});
          $$renderer3.push(`<!----> <span>`);
          push_element($$renderer3, "span", 121, 24);
          $$renderer3.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("button.copy"))}</span>`);
          pop_element();
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----> `);
      ActionButton($$renderer2, {
        id: "refresh-mail",
        click: refreshInbox,
        children: prevent_snippet_stringification(($$renderer3) => {
          Refresh($$renderer3, {});
          $$renderer3.push(`<!----> <span>`);
          push_element($$renderer3, "span", 125, 24);
          $$renderer3.push(`refresh</span>`);
          pop_element();
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----> `);
      ActionButton($$renderer2, {
        id: "test-mail",
        click: receiveTestCode,
        children: prevent_snippet_stringification(($$renderer3) => {
          Sparkles($$renderer3, {});
          $$renderer3.push(`<!----> <span>`);
          push_element($$renderer3, "span", 129, 24);
          $$renderer3.push(`test code</span>`);
          pop_element();
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----> `);
      ActionButton($$renderer2, {
        id: "wipe-mail",
        click: wipeInbox,
        children: prevent_snippet_stringification(($$renderer3) => {
          Trash($$renderer3, {});
          $$renderer3.push(`<!----> <span>`);
          push_element($$renderer3, "span", 133, 24);
          $$renderer3.push(`new inbox</span>`);
          pop_element();
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----></div>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(` <div class="inbox-grid svelte-1vg7u7g">`);
      push_element($$renderer2, "div", 138, 12);
      $$renderer2.push(`<div class="message-items svelte-1vg7u7g">`);
      push_element($$renderer2, "div", 139, 16);
      $$renderer2.push(`<!--[-->`);
      const each_array = ensure_array_like(messages);
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let item = each_array[$$index];
        $$renderer2.push(`<button${attr_class("button msg-button svelte-1vg7u7g", void 0, { "active": selectedMessage()?.id === item.id })}>`);
        push_element($$renderer2, "button", 141, 24);
        $$renderer2.push(`<span class="msg-subject svelte-1vg7u7g">`);
        push_element($$renderer2, "span", 149, 28);
        $$renderer2.push(`${escape_html(item.subject)}</span>`);
        pop_element();
        $$renderer2.push(` <span class="msg-from svelte-1vg7u7g">`);
        push_element($$renderer2, "span", 150, 28);
        $$renderer2.push(`${escape_html(item.from.address)}</span>`);
        pop_element();
        $$renderer2.push(`</button>`);
        pop_element();
      }
      $$renderer2.push(`<!--]--></div>`);
      pop_element();
      $$renderer2.push(` `);
      if (selectedMessage()) {
        $$renderer2.push(`<!--[0--><div class="message-viewer svelte-1vg7u7g">`);
        push_element($$renderer2, "div", 156, 20);
        $$renderer2.push(`<div class="viewer-subject svelte-1vg7u7g">`);
        push_element($$renderer2, "div", 157, 24);
        $$renderer2.push(`${escape_html(selectedMessage().subject)}</div>`);
        pop_element();
        $$renderer2.push(` <div class="viewer-meta subtext">`);
        push_element($$renderer2, "div", 160, 24);
        $$renderer2.push(`from: ${escape_html(selectedMessage().from.name)} &lt;${escape_html(selectedMessage().from.address)}></div>`);
        pop_element();
        $$renderer2.push(` <div class="viewer-body svelte-1vg7u7g">`);
        push_element($$renderer2, "div", 164, 24);
        $$renderer2.push(`${escape_html(selectedMessage().text)}</div>`);
        pop_element();
        $$renderer2.push(`</div>`);
        pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(` <div class="explainer svelte-1vg7u7g">`);
      push_element($$renderer2, "div", 170, 8);
      BulletExplain($$renderer2, {
        title: store_get($$store_subs ??= {}, "$t", t)("mail.bullet.purpose.title"),
        description: store_get($$store_subs ??= {}, "$t", t)("mail.bullet.purpose.description"),
        icon: Mail
      });
      $$renderer2.push(`<!----> `);
      BulletExplain($$renderer2, {
        title: store_get($$store_subs ??= {}, "$t", t)("mail.bullet.timer.title"),
        description: store_get($$store_subs ??= {}, "$t", t)("mail.bullet.timer.description"),
        icon: Clock
      });
      $$renderer2.push(`<!----> `);
      BulletExplain($$renderer2, {
        title: store_get($$store_subs ??= {}, "$t", t)("mail.bullet.wipe.title"),
        description: store_get($$store_subs ??= {}, "$t", t)("mail.bullet.wipe.description"),
        icon: Trash
      });
      $$renderer2.push(`<!----></div>`);
      pop_element();
      $$renderer2.push(`</main>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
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
