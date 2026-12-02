import { f as sanitize_props, t as rest_props, q as attributes, b as stringify, d as bind_props } from "./index2.js";
import { f as fallback } from "./utils2.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
Skeleton[FILENAME] = "src/components/misc/Skeleton.svelte";
function Skeleton($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  const $$restProps = rest_props($$sanitized_props, ["width", "height", "hidden", "class"]);
  $$renderer.component(
    ($$renderer2) => {
      let style;
      let width = fallback($$props["width"], void 0);
      let height = fallback($$props["height"], void 0);
      let hidden = fallback($$props["hidden"], void 0);
      let _class = fallback($$props["class"], "");
      style = [width && `width: ${width}`, height && `height: ${height}`].filter((a) => a).join(";");
      if (hidden !== true) {
        $$renderer2.push(`<!--[0--><div${attributes(
          {
            class: `skeleton ${stringify(_class)}`,
            style,
            ...$$restProps
          },
          "svelte-zfi59y"
        )}>`);
        push_element($$renderer2, "div", 13, 0);
        $$renderer2.push(`</div>`);
        pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]-->`);
      bind_props($$props, { width, height, hidden, class: _class });
    },
    Skeleton
  );
}
Skeleton.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  Skeleton as S
};
//# sourceMappingURL=Skeleton.js.map
