import { h as slot } from "./index2.js";
import "./OuterLink.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
AboutPageWrapper[FILENAME] = "src/components/misc/AboutPageWrapper.svelte";
function AboutPageWrapper($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      $$renderer2.push(`<div class="long-text about">`);
      push_element($$renderer2, "div", 6, 0);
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
  AboutPageWrapper as A
};
//# sourceMappingURL=AboutPageWrapper.js.map
