import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification, h as slot } from "./index2.js";
import { I as Icon } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
Arrow_right[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/arrow-right.svelte";
function Arrow_right($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        ["path", { "d": "M5 12l14 0" }],
        ["path", { "d": "M13 18l6 -6" }],
        ["path", { "d": "M13 6l6 6" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "arrow-right" },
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
    Arrow_right
  );
}
Arrow_right.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  Arrow_right as A
};
//# sourceMappingURL=arrow-right.js.map
