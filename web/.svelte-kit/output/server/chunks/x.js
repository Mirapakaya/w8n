import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification, h as slot } from "./index2.js";
import { I as Icon } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
X[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/x.svelte";
function X($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        ["path", { "d": "M18 6l-12 12" }],
        ["path", { "d": "M6 6l12 12" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "x" },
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
    X
  );
}
X.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  X
};
//# sourceMappingURL=x.js.map
