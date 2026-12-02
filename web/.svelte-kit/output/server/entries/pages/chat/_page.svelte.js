import { n as head, s as store_get, u as unsubscribe_stores, a as attr, b as stringify, e as escape_html } from "../../../chunks/index2.js";
import { t } from "../../../chunks/translations.js";
import { M as Mascot } from "../../../chunks/Mascot.js";
import { B as BulletExplain } from "../../../chunks/BulletExplain.js";
import { M as Messages } from "../../../chunks/messages.js";
import { L as Lock } from "../../../chunks/lock.js";
import { F as Flame } from "../../../chunks/flame.js";
import { p as push_element, a as pop_element } from "../../../chunks/Icon.js";
import { F as FILENAME } from "../../../chunks/constants.js";
_page[FILENAME] = "src/routes/chat/+page.svelte";
function _page($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      head("23dtxz", $$renderer2, ($$renderer3) => {
        $$renderer3.push(`<meta property="og:title"${attr("content", `${stringify(store_get($$store_subs ??= {}, "$t", t)("tabs.chat"))} ~ ${stringify(store_get($$store_subs ??= {}, "$t", t)("general.w8n"))}`)}/>`);
        push_element($$renderer3, "meta", 12, 4);
        pop_element();
        $$renderer3.title(($$renderer4) => {
          $$renderer4.push(`<title>${escape_html(store_get($$store_subs ??= {}, "$t", t)("tabs.chat"))} ~ ${escape_html(store_get($$store_subs ??= {}, "$t", t)("general.w8n"))}</title>`);
        });
      });
      $$renderer2.push(`<div id="chat-page-container" class="center-column-container svelte-23dtxz">`);
      push_element($$renderer2, "div", 18, 0);
      $$renderer2.push(`<main id="chat-main-content" tabindex="-1" data-first-focus="" class="svelte-23dtxz">`);
      push_element($$renderer2, "main", 19, 4);
      Mascot($$renderer2, { mood: "smile" });
      $$renderer2.push(`<!----> <div class="explainer svelte-23dtxz">`);
      push_element($$renderer2, "div", 22, 8);
      BulletExplain($$renderer2, {
        title: store_get($$store_subs ??= {}, "$t", t)("chat.bullet.purpose.title"),
        description: store_get($$store_subs ??= {}, "$t", t)("chat.bullet.purpose.description"),
        icon: Messages
      });
      $$renderer2.push(`<!----> `);
      BulletExplain($$renderer2, {
        title: store_get($$store_subs ??= {}, "$t", t)("chat.bullet.ephemeral.title"),
        description: store_get($$store_subs ??= {}, "$t", t)("chat.bullet.ephemeral.description"),
        icon: Flame
      });
      $$renderer2.push(`<!----> `);
      BulletExplain($$renderer2, {
        title: store_get($$store_subs ??= {}, "$t", t)("chat.bullet.privacy.title"),
        description: store_get($$store_subs ??= {}, "$t", t)("chat.bullet.privacy.description"),
        icon: Lock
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
