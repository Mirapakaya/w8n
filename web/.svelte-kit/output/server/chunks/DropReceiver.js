import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification, h as slot, a as attr, d as bind_props } from "./index2.js";
import { I as Icon, p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
Upload[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/upload.svelte";
function Upload($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        [
          "path",
          { "d": "M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2" }
        ],
        ["path", { "d": "M7 9l5 -5l5 5" }],
        ["path", { "d": "M12 4l0 12" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "upload" },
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
    Upload
  );
}
Upload.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
DropReceiver[FILENAME] = "src/components/misc/DropReceiver.svelte";
function DropReceiver($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let { id, draggedOver = false, files = void 0, onDrop, children } = $$props;
      $$renderer2.push(`<div${attr("id", id)} role="region">`);
      push_element($$renderer2, "div", 18, 0);
      children?.($$renderer2);
      $$renderer2.push(`<!----></div>`);
      pop_element();
      bind_props($$props, { draggedOver, files });
    },
    DropReceiver
  );
}
DropReceiver.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  DropReceiver as D,
  Upload as U
};
