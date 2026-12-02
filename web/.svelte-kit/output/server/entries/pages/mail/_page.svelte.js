import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification, h as slot, n as head, s as store_get, u as unsubscribe_stores, a as attr, b as stringify, e as escape_html } from "../../../chunks/index2.js";
import { t } from "../../../chunks/translations.js";
import { M as Mascot } from "../../../chunks/Mascot.js";
import { B as BulletExplain } from "../../../chunks/BulletExplain.js";
import { M as Mail } from "../../../chunks/mail.js";
import { I as Icon, p as push_element, a as pop_element } from "../../../chunks/Icon.js";
import { F as FILENAME } from "../../../chunks/constants.js";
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
Trash[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/trash.svelte";
function Trash($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        ["path", { "d": "M4 7l16 0" }],
        ["path", { "d": "M10 11l0 6" }],
        ["path", { "d": "M14 11l0 6" }],
        [
          "path",
          { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" }
        ],
        ["path", { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "trash" },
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
    Trash
  );
}
Trash.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
_page[FILENAME] = "src/routes/mail/+page.svelte";
function _page($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      head("1vg7u7g", $$renderer2, ($$renderer3) => {
        $$renderer3.push(`<meta property="og:title"${attr("content", `${stringify(store_get($$store_subs ??= {}, "$t", t)("tabs.mail"))} ~ ${stringify(store_get($$store_subs ??= {}, "$t", t)("general.w8n"))}`)}/>`);
        push_element($$renderer3, "meta", 12, 4);
        pop_element();
        $$renderer3.title(($$renderer4) => {
          $$renderer4.push(`<title>${escape_html(store_get($$store_subs ??= {}, "$t", t)("tabs.mail"))} ~ ${escape_html(store_get($$store_subs ??= {}, "$t", t)("general.w8n"))}</title>`);
        });
      });
      $$renderer2.push(`<div id="mail-page-container" class="center-column-container svelte-1vg7u7g">`);
      push_element($$renderer2, "div", 18, 0);
      $$renderer2.push(`<main id="mail-main-content" tabindex="-1" data-first-focus="" class="svelte-1vg7u7g">`);
      push_element($$renderer2, "main", 19, 4);
      Mascot($$renderer2, { mood: "smile" });
      $$renderer2.push(`<!----> <div class="explainer svelte-1vg7u7g">`);
      push_element($$renderer2, "div", 22, 8);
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
