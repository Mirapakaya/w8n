import { s as store_get, a as attr, c as attr_class, h as slot, u as unsubscribe_stores, d as bind_props } from "./index2.js";
import { p as page } from "./stores.js";
import { S as SectionHeading } from "./SectionHeading.js";
import { f as fallback } from "./utils2.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
SettingsCategory[FILENAME] = "src/components/settings/SettingsCategory.svelte";
function SettingsCategory($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      let hash;
      let title = $$props["title"];
      let sectionId = $$props["sectionId"];
      let disabled = fallback($$props["disabled"], false);
      let beta = fallback($$props["beta"], false);
      let focus = false;
      hash = store_get($$store_subs ??= {}, "$page", page).url.hash.replace("#", "");
      if (hash === sectionId) {
        focus = true;
      }
      $$renderer2.push(`<section${attr("id", sectionId)}${attr_class("settings-content svelte-buakoz", void 0, { "focus": focus, "disabled": disabled })}${attr("aria-hidden", disabled)}>`);
      push_element($$renderer2, "section", 21, 0);
      SectionHeading($$renderer2, { title, sectionId, beta });
      $$renderer2.push(`<!----> <!--[-->`);
      slot($$renderer2, $$props, "default", {});
      $$renderer2.push(`<!--]--></section>`);
      pop_element();
      if ($$store_subs) unsubscribe_stores($$store_subs);
      bind_props($$props, { title, sectionId, disabled, beta });
    },
    SettingsCategory
  );
}
SettingsCategory.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  SettingsCategory as S
};
