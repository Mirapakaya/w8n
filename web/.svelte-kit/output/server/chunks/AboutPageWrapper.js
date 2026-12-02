import { a as attr, h as slot, d as bind_props } from "./index2.js";
import { f as fallback } from "./utils2.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
OuterLink[FILENAME] = "src/components/misc/OuterLink.svelte";
function OuterLink($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let href = $$props["href"];
      let rel = fallback($$props["rel"], "");
      const [target, _rel] = (() => {
        try {
          new URL(href);
          return ["_blank", "noopener noreferrer"];
        } catch {
        }
        return [];
      })();
      $$renderer2.push(`<a${attr("rel", _rel)}${attr("target", target)}${attr("href", href)}>`);
      push_element($$renderer2, "a", 17, 0);
      $$renderer2.push(`<!--[-->`);
      slot($$renderer2, $$props, "default", {});
      $$renderer2.push(`<!--]--></a>`);
      pop_element();
      bind_props($$props, { href, rel });
    },
    OuterLink
  );
}
OuterLink.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
AboutPageWrapper[FILENAME] = "src/components/misc/AboutPageWrapper.svelte";
function AboutPageWrapper($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      $$renderer2.push(`<div class="long-text about">`);
      push_element($$renderer2, "div", 7, 0);
      $$renderer2.push(`<!--[-->`);
      slot($$renderer2, $$props, "default", {});
      $$renderer2.push(`<!--]--></div>`);
      pop_element();
    },
    AboutPageWrapper
  );
}
AboutPageWrapper.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  AboutPageWrapper as A,
  OuterLink as O
};
