import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification, h as slot, c as attr_class, d as bind_props } from "./index2.js";
import { L as Link } from "./link.js";
import { I as Icon, p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
import { f as fallback } from "./utils2.js";
Copy[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/copy.svelte";
function Copy($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        [
          "path",
          {
            "d": "M7 7m0 2.667a2.667 2.667 0 0 1 2.667 -2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1 -2.667 2.667h-8.666a2.667 2.667 0 0 1 -2.667 -2.667z"
          }
        ],
        [
          "path",
          {
            "d": "M4.012 16.737a2.005 2.005 0 0 1 -1.012 -1.737v-10c0 -1.1 .9 -2 2 -2h10c.75 0 1.158 .385 1.5 1"
          }
        ]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "copy" },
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
    Copy
  );
}
Copy.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Check[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/check.svelte";
function Check($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [["path", { "d": "M5 12l5 5l10 -10" }]];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "check" },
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
    Check
  );
}
Check.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
CopyIcon[FILENAME] = "src/components/misc/CopyIcon.svelte";
function CopyIcon($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let check = fallback($$props["check"], false);
      let regularIcon = fallback($$props["regularIcon"], false);
      $$renderer2.push(`<div${attr_class("copy-animation svelte-15dlakh", void 0, { "check": check })}>`);
      push_element($$renderer2, "div", 8, 0);
      $$renderer2.push(`<div class="icon-copy svelte-15dlakh">`);
      push_element($$renderer2, "div", 9, 4);
      if (regularIcon) {
        $$renderer2.push("<!--[0-->");
        Copy($$renderer2, {});
      } else {
        $$renderer2.push("<!--[-1-->");
        Link($$renderer2, {});
      }
      $$renderer2.push(`<!--]--></div>`);
      pop_element();
      $$renderer2.push(` <div class="icon-check svelte-15dlakh">`);
      push_element($$renderer2, "div", 16, 4);
      Check($$renderer2, {});
      $$renderer2.push(`<!----></div>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      bind_props($$props, { check, regularIcon });
    },
    CopyIcon
  );
}
CopyIcon.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  CopyIcon as C,
  Check as a
};
//# sourceMappingURL=CopyIcon.js.map
