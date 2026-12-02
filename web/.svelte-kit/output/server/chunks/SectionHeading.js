import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification, h as slot, c as attr_class, d as bind_props, a as attr, b as stringify, e as escape_html, s as store_get, u as unsubscribe_stores } from "./index2.js";
import "./client.js";
import { I as Icon, p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
import "./settings.js";
import { t } from "./translations.js";
import "./dialogs.js";
import { L as Link } from "./link.js";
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
      push_element($$renderer2, "div", 9, 0);
      $$renderer2.push(`<div class="icon-copy svelte-15dlakh">`);
      push_element($$renderer2, "div", 10, 4);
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
      push_element($$renderer2, "div", 17, 4);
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
SectionHeading[FILENAME] = "src/components/misc/SectionHeading.svelte";
function SectionHeading($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      let {
        title,
        sectionId,
        beta = false,
        nolink = false,
        copyData = ""
      } = $$props;
      let copied = false;
      $$renderer2.push(`<div class="heading-container svelte-1nssi4q">`);
      push_element($$renderer2, "div", 12, 0);
      $$renderer2.push(`<h3${attr("id", `${stringify(sectionId)}-title`)} class="content-title">`);
      push_element($$renderer2, "h3", 13, 4);
      $$renderer2.push(`${escape_html(title)}</h3>`);
      pop_element();
      $$renderer2.push(` `);
      if (beta) {
        $$renderer2.push(`<!--[0--><div class="beta-label svelte-1nssi4q">`);
        push_element($$renderer2, "div", 18, 8);
        $$renderer2.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("general.beta"))}</div>`);
        pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (!nolink) {
        $$renderer2.push(`<!--[0--><button class="link-copy svelte-1nssi4q"${attr("aria-label", store_get($$store_subs ??= {}, "$t", t)(`button.copy${copyData ? "" : ".section"}`))}>`);
        push_element($$renderer2, "button", 24, 8);
        CopyIcon($$renderer2, { check: copied, regularIcon: !!copyData });
        $$renderer2.push(`<!----></button>`);
        pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      pop_element();
      if ($$store_subs) unsubscribe_stores($$store_subs);
    },
    SectionHeading
  );
}
SectionHeading.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  CopyIcon as C,
  SectionHeading as S,
  Check as a
};
