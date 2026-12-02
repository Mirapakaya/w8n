import { c as attr_class, h as slot, e as escape_html, d as bind_props, s as store_get, a as attr, b as stringify, u as unsubscribe_stores } from "./index2.js";
import { f as fallback } from "./utils2.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
import { s as settings } from "./settings.js";
Switcher[FILENAME] = "src/components/buttons/Switcher.svelte";
function Switcher($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let big = fallback($$props["big"], false);
      let description = fallback($$props["description"], "");
      $$renderer2.push(`<div class="switcher-parent svelte-15vshmj">`);
      push_element($$renderer2, "div", 5, 0);
      $$renderer2.push(`<div${attr_class("switcher svelte-15vshmj", void 0, { "big": big })} role="listbox">`);
      push_element($$renderer2, "div", 6, 4);
      $$renderer2.push(`<!--[-->`);
      slot($$renderer2, $$props, "default", {});
      $$renderer2.push(`<!--]--></div>`);
      pop_element();
      $$renderer2.push(` `);
      if (description) {
        $$renderer2.push(`<!--[0--><div class="settings-content-description subtext">`);
        push_element($$renderer2, "div", 10, 8);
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
SettingsButton[FILENAME] = "src/components/buttons/SettingsButton.svelte";
function SettingsButton($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      let setting, isActive;
      let settingContext = $$props["settingContext"];
      let settingId = $$props["settingId"];
      let settingValue = $$props["settingValue"];
      setting = store_get($$store_subs ??= {}, "$settings", settings)[settingContext][settingId];
      isActive = setting === settingValue;
      $$renderer2.push(`<button${attr("id", `setting-button-${stringify(settingContext)}-${String(settingId)}-${stringify(settingValue)}`)}${attr_class("button", void 0, { "active": isActive })}${attr("aria-pressed", isActive)}>`);
      push_element($$renderer2, "button", 17, 0);
      $$renderer2.push(`<!--[-->`);
      slot($$renderer2, $$props, "default", {});
      $$renderer2.push(`<!--]--></button>`);
      pop_element();
      if ($$store_subs) unsubscribe_stores($$store_subs);
      bind_props($$props, { settingContext, settingId, settingValue });
    },
    SettingsButton
  );
}
SettingsButton.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  Switcher as S,
  SettingsButton as a
};
//# sourceMappingURL=SettingsButton.js.map
