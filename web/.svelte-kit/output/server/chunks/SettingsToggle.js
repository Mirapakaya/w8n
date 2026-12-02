import { c as attr_class, d as bind_props, s as store_get, a as attr, b as stringify, e as escape_html, u as unsubscribe_stores } from "./index2.js";
import { f as fallback } from "./utils2.js";
import { F as FILENAME } from "./constants.js";
import { s as settings } from "./settings.js";
import { p as push_element, a as pop_element } from "./Icon.js";
const themeOptions = ["auto", "light", "dark"];
const expiryOptions = ["1h", "1d", "4d", "7d"];
const savingMethodOptions = ["ask", "download", "share", "copy"];
Toggle[FILENAME] = "src/components/misc/Toggle.svelte";
function Toggle($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let enabled = $$props["enabled"];
      $$renderer2.push(`<div${attr_class("toggle svelte-gdlr51", void 0, { "enabled": enabled })}>`);
      push_element($$renderer2, "div", 5, 0);
      $$renderer2.push(`<div class="toggle-switcher svelte-gdlr51">`);
      push_element($$renderer2, "div", 6, 4);
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      bind_props($$props, { enabled });
    },
    Toggle
  );
}
Toggle.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
SettingsToggle[FILENAME] = "src/components/buttons/SettingsToggle.svelte";
function SettingsToggle($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      let setting, isEnabled;
      let settingId = $$props["settingId"];
      let settingContext = $$props["settingContext"];
      let title = $$props["title"];
      let description = fallback($$props["description"], "");
      let disabled = fallback($$props["disabled"], false);
      let disabledOpacity = fallback($$props["disabledOpacity"], false);
      setting = store_get($$store_subs ??= {}, "$settings", settings)[settingContext][settingId];
      isEnabled = !!setting;
      $$renderer2.push(`<div${attr("id", `setting-toggle-${stringify(settingContext)}-${String(settingId)}`)}${attr_class("toggle-parent svelte-b2cp39", void 0, { "disabled": disabled, "faded": disabledOpacity })}${attr("aria-hidden", disabled)}>`);
      push_element($$renderer2, "div", 21, 0);
      $$renderer2.push(`<button class="button toggle-container svelte-b2cp39" role="switch"${attr("aria-checked", isEnabled)}${attr("disabled", disabled, true)}>`);
      push_element($$renderer2, "button", 28, 4);
      $$renderer2.push(`<h4 class="toggle-title">`);
      push_element($$renderer2, "h4", 42, 8);
      $$renderer2.push(`${escape_html(title)}</h4>`);
      pop_element();
      $$renderer2.push(` `);
      Toggle($$renderer2, { enabled: isEnabled });
      $$renderer2.push(`<!----></button>`);
      pop_element();
      $$renderer2.push(` `);
      if (description) {
        $$renderer2.push(`<!--[0--><div class="subtext toggle-description">`);
        push_element($$renderer2, "div", 47, 8);
        $$renderer2.push(`${escape_html(description)}</div>`);
        pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      pop_element();
      if ($$store_subs) unsubscribe_stores($$store_subs);
      bind_props($$props, {
        settingId,
        settingContext,
        title,
        description,
        disabled,
        disabledOpacity
      });
    },
    SettingsToggle
  );
}
SettingsToggle.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  SettingsToggle as S,
  expiryOptions as e,
  savingMethodOptions as s,
  themeOptions as t
};
