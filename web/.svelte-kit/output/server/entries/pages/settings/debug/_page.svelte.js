import { s as store_get, k as ensure_array_like, e as escape_html, u as unsubscribe_stores } from "../../../../chunks/index2.js";
import { o as onDestroy } from "../../../../chunks/index-server.js";
import "../../../../chunks/client.js";
import { v as version } from "../../../../chunks/version.js";
import { d as device, a as app, c as storedSettings, s as settings } from "../../../../chunks/settings.js";
import { S as SectionHeading } from "../../../../chunks/SectionHeading.js";
import { F as FILENAME } from "../../../../chunks/constants.js";
import { p as push_element, a as pop_element } from "../../../../chunks/Icon.js";
_page[FILENAME] = "src/routes/settings/debug/+page.svelte";
function _page($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      let sections;
      const stateSubscribers = {};
      let states = {};
      onDestroy(() => {
        Object.values(stateSubscribers).map((unsub) => unsub());
      });
      sections = [
        { title: "device", data: device },
        { title: "app", data: app },
        {
          title: "settings",
          data: store_get($$store_subs ??= {}, "$storedSettings", storedSettings)
        },
        {
          title: "version",
          data: store_get($$store_subs ??= {}, "$version", version)
        },
        { title: "states", data: states }
      ];
      if (store_get($$store_subs ??= {}, "$settings", settings).advanced.debug) {
        $$renderer2.push(`<!--[0--><div id="debug-page" class="svelte-19r5zji">`);
        push_element($$renderer2, "div", 52, 4);
        $$renderer2.push(`<!--[-->`);
        const each_array = ensure_array_like(sections);
        for (let i = 0, $$length = each_array.length; i < $$length; i++) {
          let { title, data } = each_array[i];
          $$renderer2.push(`<div class="debug-section svelte-19r5zji">`);
          push_element($$renderer2, "div", 54, 12);
          SectionHeading($$renderer2, { sectionId: title, title, copyData: JSON.stringify(data) });
          $$renderer2.push(`<!----> <div class="json-block subtext svelte-19r5zji">`);
          push_element($$renderer2, "div", 60, 16);
          $$renderer2.push(`${escape_html(JSON.stringify(data, null, 2))}</div>`);
          pop_element();
          $$renderer2.push(`</div>`);
          pop_element();
        }
        $$renderer2.push(`<!--]--></div>`);
        pop_element();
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
