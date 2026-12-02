import { a as attr, b as stringify, h as slot, d as bind_props } from "./index2.js";
import { f as fallback } from "./utils2.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
ActionButton[FILENAME] = "src/components/buttons/ActionButton.svelte";
function ActionButton($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let id = $$props["id"];
      let click = fallback($$props["click"], () => {
        alert("no function assigned");
      });
      $$renderer2.push(`<button${attr("id", `button-${stringify(id)}`)} class="button">`);
      push_element($$renderer2, "button", 8, 0);
      $$renderer2.push(`<!--[-->`);
      slot($$renderer2, $$props, "default", {});
      $$renderer2.push(`<!--]--></button>`);
      pop_element();
      bind_props($$props, { id, click });
    },
    ActionButton
  );
}
ActionButton.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  ActionButton as A
};
