import { s as settings, d as device } from "./settings.js";
import { w as writable, d as derived, g as get } from "./index.js";
import "./env.js";
import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification, h as slot, a as attr, c as attr_class, b as stringify, d as bind_props } from "./index2.js";
import { I as Icon, p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
import { f as fallback } from "./utils2.js";
const cachedInfo = writable();
const turnstileSolved = writable(false);
const turnstileCreated = writable(false);
const turnstileEnabled = derived(
  [settings, cachedInfo],
  ([$settings, $cachedInfo]) => {
    return !!$cachedInfo?.info?.cobalt?.turnstileSitekey && !($settings.processing.enableCustomApiKey && $settings.processing.customApiKey.length > 0);
  }
);
const canUseHaptics = () => {
  return device.supports.haptics && !get(settings).accessibility.disableHaptics;
};
const hapticSwitch = () => {
  if (!canUseHaptics()) return;
  try {
    const label = document.createElement("label");
    label.ariaHidden = "true";
    label.style.display = "none";
    const input = document.createElement("input");
    input.type = "checkbox";
    input.setAttribute("switch", "");
    label.appendChild(input);
    document.head.appendChild(label);
    label.click();
    document.head.removeChild(label);
  } catch {
  }
};
const hapticConfirm = () => {
  if (!canUseHaptics()) return;
  hapticSwitch();
  setTimeout(() => hapticSwitch(), 120);
};
const hapticError = () => {
  if (!canUseHaptics()) return;
  hapticSwitch();
  setTimeout(() => hapticSwitch(), 120);
  setTimeout(() => hapticSwitch(), 240);
};
Plus[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/plus.svelte";
function Plus($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        ["path", { "d": "M12 5l0 14" }],
        ["path", { "d": "M5 12l14 0" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "plus" },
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
    Plus
  );
}
Plus.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
PopoverContainer[FILENAME] = "src/components/misc/PopoverContainer.svelte";
function PopoverContainer($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let renderPopover;
      let id = fallback($$props["id"], "");
      let expanded = fallback($$props["expanded"], false);
      let expandStart = fallback($$props["expandStart"], "center");
      renderPopover = false;
      if (expanded && !renderPopover) renderPopover = true;
      $$renderer2.push(`<div${attr("id", id)}${attr_class(`popover ${stringify(expandStart)}`, "svelte-1w8zrcx", { "expanded": expanded })}${attr("aria-hidden", !expanded)}>`);
      push_element($$renderer2, "div", 13, 0);
      if (renderPopover) {
        $$renderer2.push(`<!--[0--><!--[-->`);
        slot($$renderer2, $$props, "default", {});
        $$renderer2.push(`<!--]-->`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      pop_element();
      bind_props($$props, { id, expanded, expandStart });
    },
    PopoverContainer
  );
}
PopoverContainer.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Loader_2[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/loader-2.svelte";
function Loader_2($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [["path", { "d": "M12 3a9 9 0 1 0 9 9" }]];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "loader-2" },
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
    Loader_2
  );
}
Loader_2.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  Loader_2 as L,
  Plus as P,
  hapticConfirm as a,
  PopoverContainer as b,
  turnstileCreated as c,
  cachedInfo as d,
  turnstileSolved as e,
  hapticSwitch as f,
  hapticError as h,
  turnstileEnabled as t
};
//# sourceMappingURL=loader-2.js.map
