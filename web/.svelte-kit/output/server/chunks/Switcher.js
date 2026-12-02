import { c as attr_class, h as slot, e as escape_html, d as bind_props } from "./index2.js";
import { f as fallback } from "./utils2.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
Switcher[FILENAME] = "src/components/buttons/Switcher.svelte";
function Switcher($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let big = fallback($$props["big"], false);
      let description = fallback($$props["description"], "");
      $$renderer2.push(`<div class="switcher-parent svelte-15vshmj">`);
      push_element($$renderer2, "div", 6, 0);
      $$renderer2.push(`<div${attr_class("switcher svelte-15vshmj", void 0, { "big": big })} role="listbox">`);
      push_element($$renderer2, "div", 7, 4);
      $$renderer2.push(`<!--[-->`);
      slot($$renderer2, $$props, "default", {});
      $$renderer2.push(`<!--]--></div>`);
      pop_element();
      $$renderer2.push(` `);
      if (description) {
        $$renderer2.push(`<!--[0--><div class="settings-content-description subtext">`);
        push_element($$renderer2, "div", 11, 8);
        $$renderer2.push(`${escape_html(description)}</div>`);
        pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      pop_element();
      bind_props($$props, { big, description });
    },
    Switcher
  );
}
Switcher.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  Switcher as S
};
