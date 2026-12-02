import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification, h as slot, c as attr_class, q as attributes, a as attr, s as store_get, e as escape_html, u as unsubscribe_stores, d as bind_props } from "../../../../chunks/index2.js";
import { s as settings } from "../../../../chunks/settings.js";
import { t } from "../../../../chunks/translations.js";
import { g as get } from "../../../../chunks/index.js";
import "../../../../chunks/dialogs.js";
import { X } from "../../../../chunks/x.js";
import { a as Check } from "../../../../chunks/CopyIcon.js";
import { I as Icon, p as push_element, a as pop_element } from "../../../../chunks/Icon.js";
import { F as FILENAME } from "../../../../chunks/constants.js";
import { f as fallback } from "../../../../chunks/utils2.js";
import { S as SettingsCategory, a as SettingsToggle } from "../../../../chunks/SettingsCategory.js";
Arrow_back[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/arrow-back.svelte";
function Arrow_back($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        ["path", { "d": "M9 11l-4 4l4 4m-4 -4h11a4 4 0 0 0 0 -8h-1" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "arrow-back" },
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
    Arrow_back
  );
}
Arrow_back.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Eye[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/eye.svelte";
function Eye($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        ["path", { "d": "M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" }],
        [
          "path",
          {
            "d": "M21 12c-2.4 4 -5.4 6 -9 6c-3.6 0 -6.6 -2 -9 -6c2.4 -4 5.4 -6 9 -6c3.6 0 6.6 2 9 6"
          }
        ]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "eye" },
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
    Eye
  );
}
Eye.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
SettingsInput[FILENAME] = "src/components/settings/SettingsInput.svelte";
function SettingsInput($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      let inputType;
      let settingId = $$props["settingId"];
      let settingContext = $$props["settingContext"];
      let placeholder = $$props["placeholder"];
      let altText = $$props["altText"];
      let type = fallback($$props["type"], "url");
      let sensitive = fallback($$props["sensitive"], false);
      let showInstanceWarning = fallback($$props["showInstanceWarning"], false);
      let inputValue = String(get(settings)[settingContext][settingId]);
      let inputFocused = false;
      let inputHidden = true;
      inputType = sensitive && inputHidden ? "password" : "text";
      $$renderer2.push(`<div id="settings-input-holder" class="svelte-o5zj8z">`);
      push_element($$renderer2, "div", 76, 0);
      $$renderer2.push(`<div id="input-container" aria-hidden="false"${attr_class("svelte-o5zj8z", void 0, { "focused": inputFocused })}>`);
      push_element($$renderer2, "div", 77, 4);
      $$renderer2.push(`<input${attributes(
        {
          class: "input-box",
          value: inputValue,
          spellcheck: "false",
          autocomplete: "off",
          autocapitalize: "off",
          maxlength: "64",
          "aria-label": altText,
          "aria-hidden": "false",
          "aria-invalid": false,
          ...{ type: inputType }
        },
        "svelte-o5zj8z",
        void 0,
        void 0,
        4
      )}/>`);
      push_element($$renderer2, "input", 78, 8);
      pop_element();
      $$renderer2.push(` `);
      if (inputValue.length > 0) {
        $$renderer2.push(`<!--[0--><button class="button input-inner-button svelte-o5zj8z"${attr("aria-label", store_get($$store_subs ??= {}, "$t", t)("button.clear_input"))}>`);
        push_element($$renderer2, "button", 99, 12);
        X($$renderer2, {});
        $$renderer2.push(`<!----></button>`);
        pop_element();
        $$renderer2.push(` `);
        if (sensitive) {
          $$renderer2.push(`<!--[0--><button class="button input-inner-button svelte-o5zj8z"${attr("aria-label", store_get($$store_subs ??= {}, "$t", t)("button.show_input"))}>`);
          push_element($$renderer2, "button", 111, 16);
          {
            $$renderer2.push("<!--[0-->");
            Eye($$renderer2, {});
          }
          $$renderer2.push(`<!--]--></button>`);
          pop_element();
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]-->`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (inputValue.length === 0) {
        $$renderer2.push(`<!--[0--><span class="input-placeholder svelte-o5zj8z" aria-hidden="true">`);
        push_element($$renderer2, "span", 130, 12);
        $$renderer2.push(`${escape_html(placeholder)}</span>`);
        pop_element();
        $$renderer2.push(` `);
        if (String(store_get($$store_subs ??= {}, "$settings", settings)[settingContext][settingId]).length > 0) {
          $$renderer2.push(`<!--[0--><button class="button input-inner-button svelte-o5zj8z"${attr("aria-label", store_get($$store_subs ??= {}, "$t", t)("button.restore_input"))}>`);
          push_element($$renderer2, "button", 135, 16);
          Arrow_back($$renderer2, {});
          $$renderer2.push(`<!----></button>`);
          pop_element();
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]-->`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      pop_element();
      $$renderer2.push(` <div class="input-outer-buttons svelte-o5zj8z">`);
      push_element($$renderer2, "div", 151, 4);
      $$renderer2.push(`<button class="button settings-input-button svelte-o5zj8z"${attr("aria-label", store_get($$store_subs ??= {}, "$t", t)("button.save"))}${attr("disabled", inputValue === store_get($$store_subs ??= {}, "$settings", settings)[settingContext][settingId] || false, true)}>`);
      push_element($$renderer2, "button", 152, 8);
      Check($$renderer2, {});
      $$renderer2.push(`<!----></button>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      if ($$store_subs) unsubscribe_stores($$store_subs);
      bind_props($$props, {
        settingId,
        settingContext,
        placeholder,
        altText,
        type,
        sensitive,
        showInstanceWarning
      });
    },
    SettingsInput
  );
}
SettingsInput.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
_page[FILENAME] = "src/routes/settings/instances/+page.svelte";
function _page($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      SettingsCategory($$renderer2, {
        sectionId: "community",
        title: store_get($$store_subs ??= {}, "$t", t)("settings.processing.community"),
        children: prevent_snippet_stringification(($$renderer3) => {
          $$renderer3.push(`<div class="category-inside-group svelte-1rnd3vz">`);
          push_element($$renderer3, "div", 12, 4);
          SettingsToggle($$renderer3, {
            settingContext: "processing",
            settingId: "enableCustomInstances",
            title: store_get($$store_subs ??= {}, "$t", t)("settings.processing.enable_custom.title")
          });
          $$renderer3.push(`<!----> `);
          if (store_get($$store_subs ??= {}, "$settings", settings).processing.enableCustomInstances) {
            $$renderer3.push("<!--[0-->");
            SettingsInput($$renderer3, {
              settingContext: "processing",
              settingId: "customInstanceURL",
              placeholder: "https://instance.url.example/",
              showInstanceWarning: true,
              altText: store_get($$store_subs ??= {}, "$t", t)("settings.processing.custom_instance.input.alt_text")
            });
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--></div>`);
          pop_element();
          $$renderer3.push(` <div class="subtext svelte-1rnd3vz">`);
          push_element($$renderer3, "div", 28, 4);
          $$renderer3.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("settings.processing.enable_custom.description"))}</div>`);
          pop_element();
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----> `);
      SettingsCategory($$renderer2, {
        sectionId: "access-key",
        title: store_get($$store_subs ??= {}, "$t", t)("settings.processing.access_key"),
        children: prevent_snippet_stringification(($$renderer3) => {
          $$renderer3.push(`<div class="category-inside-group svelte-1rnd3vz">`);
          push_element($$renderer3, "div", 37, 4);
          SettingsToggle($$renderer3, {
            settingContext: "processing",
            settingId: "enableCustomApiKey",
            title: store_get($$store_subs ??= {}, "$t", t)("settings.processing.access_key.title")
          });
          $$renderer3.push(`<!----> `);
          if (store_get($$store_subs ??= {}, "$settings", settings).processing.enableCustomApiKey) {
            $$renderer3.push("<!--[0-->");
            SettingsInput($$renderer3, {
              settingContext: "processing",
              settingId: "customApiKey",
              placeholder: "00000000-0000-0000-0000-000000000000",
              altText: store_get($$store_subs ??= {}, "$t", t)("settings.processing.access_key.input.alt_text"),
              type: "uuid",
              sensitive: true
            });
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--></div>`);
          pop_element();
          $$renderer3.push(` <div class="subtext svelte-1rnd3vz">`);
          push_element($$renderer3, "div", 54, 4);
          $$renderer3.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("settings.processing.access_key.description"))}</div>`);
          pop_element();
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!---->`);
      if ($$store_subs) unsubscribe_stores($$store_subs);
    },
    _page
  );
}
_page.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  _page as default
};
//# sourceMappingURL=_page.svelte.js.map
