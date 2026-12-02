import { c as attr_class, d as bind_props, s as store_get, a as attr, b as stringify, e as escape_html, u as unsubscribe_stores, h as slot } from "./index2.js";
import { f as fallback } from "./utils2.js";
import { F as FILENAME } from "./constants.js";
import { s as settings } from "./settings.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { p as page } from "./stores.js";
import { S as SectionHeading } from "./SectionHeading.js";
Toggle[FILENAME] = "src/components/misc/Toggle.svelte";
function Toggle($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let enabled = $$props["enabled"];
      $$renderer2.push(`<div${attr_class("toggle svelte-gdlr51", void 0, { "enabled": enabled })}>`);
      push_element($$renderer2, "div", 4, 0);
      $$renderer2.push(`<div class="toggle-switcher svelte-gdlr51">`);
      push_element($$renderer2, "div", 5, 4);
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
      push_element($$renderer2, "div", 20, 0);
      $$renderer2.push(`<button class="button toggle-container svelte-b2cp39" role="switch"${attr("aria-checked", isEnabled)}${attr("disabled", disabled, true)}>`);
      push_element($$renderer2, "button", 27, 4);
      $$renderer2.push(`<h4 class="toggle-title">`);
      push_element($$renderer2, "h4", 41, 8);
      $$renderer2.push(`${escape_html(title)}</h4>`);
      pop_element();
      $$renderer2.push(` `);
      Toggle($$renderer2, { enabled: isEnabled });
      $$renderer2.push(`<!----></button>`);
      pop_element();
      $$renderer2.push(` `);
      if (description) {
        $$renderer2.push(`<!--[0--><div class="subtext toggle-description">`);
        push_element($$renderer2, "div", 46, 8);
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
SettingsCategory[FILENAME] = "src/components/settings/SettingsCategory.svelte";
function SettingsCategory($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      let hash;
      let title = $$props["title"];
      let sectionId = $$props["sectionId"];
      let disabled = fallback($$props["disabled"], false);
      let beta = fallback($$props["beta"], false);
      let focus = false;
      hash = store_get($$store_subs ??= {}, "$page", page).url.hash.replace("#", "");
      if (hash === sectionId) {
        focus = true;
      }
      $$renderer2.push(`<section${attr("id", sectionId)}${attr_class("settings-content svelte-buakoz", void 0, { "focus": focus, "disabled": disabled })}${attr("aria-hidden", disabled)}>`);
      push_element($$renderer2, "section", 20, 0);
      SectionHeading($$renderer2, { title, sectionId, beta });
      $$renderer2.push(`<!----> <!--[-->`);
      slot($$renderer2, $$props, "default", {});
      $$renderer2.push(`<!--]--></section>`);
      pop_element();
      if ($$store_subs) unsubscribe_stores($$store_subs);
      bind_props($$props, { title, sectionId, disabled, beta });
    },
    SettingsCategory
  );
}
SettingsCategory.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  SettingsCategory as S,
  SettingsToggle as a
};
//# sourceMappingURL=SettingsCategory.js.map
