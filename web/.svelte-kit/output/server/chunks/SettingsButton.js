import { s as store_get, a as attr, b as stringify, c as attr_class, h as slot, u as unsubscribe_stores, d as bind_props } from "./index2.js";
import { F as FILENAME } from "./constants.js";
import { s as settings } from "./settings.js";
import { p as push_element, a as pop_element } from "./Icon.js";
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
      push_element($$renderer2, "button", 18, 0);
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
  SettingsButton as S
};
