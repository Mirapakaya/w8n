import { e as escape_html, d as bind_props } from "./index2.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
BulletExplain[FILENAME] = "src/components/misc/BulletExplain.svelte";
function BulletExplain($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let title = $$props["title"];
      let description = $$props["description"];
      let icon = $$props["icon"];
      $$renderer2.push(`<div class="bullet-holder svelte-o6hnx4">`);
      push_element($$renderer2, "div", 7, 0);
      $$renderer2.push(`<div class="bullet-icon svelte-o6hnx4">`);
      push_element($$renderer2, "div", 8, 4);
      if (icon) {
        $$renderer2.push("<!--[-->");
        icon($$renderer2, {});
        $$renderer2.push("<!--]-->");
      } else {
        $$renderer2.push("<!--[!-->");
        $$renderer2.push("<!--]-->");
      }
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(` <div class="bullet-content svelte-o6hnx4">`);
      push_element($$renderer2, "div", 11, 4);
      $$renderer2.push(`<div class="bullet-title svelte-o6hnx4">`);
      push_element($$renderer2, "div", 12, 8);
      $$renderer2.push(`${escape_html(title)}</div>`);
      pop_element();
      $$renderer2.push(` <div class="subtext bullet-description svelte-o6hnx4">`);
      push_element($$renderer2, "div", 15, 8);
      $$renderer2.push(`${escape_html(description)}</div>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      bind_props($$props, { title, description, icon });
    },
    BulletExplain
  );
}
BulletExplain.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  BulletExplain as B
};
