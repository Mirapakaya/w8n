import { a as attr, c as attr_class, h as slot, d as bind_props, f as sanitize_props, g as spread_props, p as prevent_snippet_stringification, e as escape_html, s as store_get, u as unsubscribe_stores } from "../../../../chunks/index2.js";
import { t } from "../../../../chunks/translations.js";
import { t as themeOptions, e as expiryOptions, s as savingMethodOptions, S as SettingsToggle } from "../../../../chunks/SettingsToggle.js";
import { S as SettingsCategory } from "../../../../chunks/SettingsCategory.js";
import { d as downloadFile } from "../../../../chunks/download.js";
import { c as createDialog } from "../../../../chunks/dialogs.js";
import { d as defaultSettings, r as resetSettings, a as storedSettings, l as loadFromString, u as updateSetting } from "../../../../chunks/settings.js";
import { f as fallback } from "../../../../chunks/utils2.js";
import { p as push_element, a as pop_element, I as Icon } from "../../../../chunks/Icon.js";
import { F as FILENAME } from "../../../../chunks/constants.js";
import { F as File_import } from "../../../../chunks/file-import.js";
import { e as clearQueue, g as clearFileStorage } from "../../../../chunks/queue2.js";
function validateTypes(input, reference = defaultSettings) {
  if (typeof input === "undefined")
    return true;
  if (typeof input !== typeof reference)
    return false;
  if (typeof reference !== "object")
    return true;
  if (reference === null || input === null)
    return input === reference;
  if (Array.isArray(reference)) {
    return true;
  }
  if (typeof input !== "object")
    return false;
  const keys = /* @__PURE__ */ new Set([
    ...Object.keys(input),
    ...Object.keys(reference)
  ]);
  for (const key of keys) {
    const _input = input;
    const _reference = reference;
    if (!validateTypes(_input[key], _reference[key])) {
      return false;
    }
  }
  return true;
}
function validateLiteral(value, allowed) {
  return value === void 0 || allowed.includes(value);
}
function validateLiterals(literals) {
  for (const [value, allowed] of literals) {
    if (!validateLiteral(value, allowed))
      return false;
  }
  return true;
}
function validateSettings(settings) {
  if (!settings?.schemaVersion) {
    return false;
  }
  return validateTypes(settings) && validateLiterals([
    [settings?.appearance?.theme, themeOptions],
    [settings?.save?.defaultExpiry, expiryOptions],
    [settings?.save?.savingMethod, savingMethodOptions]
  ]);
}
DataSettingsButton[FILENAME] = "src/components/settings/DataSettingsButton.svelte";
function DataSettingsButton($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let id = $$props["id"];
      let click = $$props["click"];
      let danger = fallback($$props["danger"], false);
      $$renderer2.push(`<button${attr("id", id)}${attr_class("button data-button svelte-1bvzgnf", void 0, { "danger": danger })}>`);
      push_element($$renderer2, "button", 7, 0);
      $$renderer2.push(`<!--[-->`);
      slot($$renderer2, $$props, "default", {});
      $$renderer2.push(`<!--]--></button>`);
      pop_element();
      bind_props($$props, { id, click, danger });
    },
    DataSettingsButton
  );
}
DataSettingsButton.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Restore[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/restore.svelte";
function Restore($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        ["path", { "d": "M3.06 13a9 9 0 1 0 .49 -4.087" }],
        ["path", { "d": "M3 4.001v5h5" }],
        ["path", { "d": "M12 12m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "restore" },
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
    Restore
  );
}
Restore.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
ResetSettingsButton[FILENAME] = "src/components/settings/ResetSettingsButton.svelte";
function ResetSettingsButton($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      const resetDialog = () => {
        createDialog({
          id: "wipe-confirm",
          type: "small",
          icon: "warn-red",
          title: store_get($$store_subs ??= {}, "$t", t)("dialog.reset_settings.title"),
          bodyText: store_get($$store_subs ??= {}, "$t", t)("dialog.reset_settings.body"),
          buttons: [
            {
              text: store_get($$store_subs ??= {}, "$t", t)("button.cancel"),
              main: false,
              action: () => {
              }
            },
            {
              text: store_get($$store_subs ??= {}, "$t", t)("button.reset"),
              color: "red",
              main: true,
              timeout: 2e3,
              action: () => resetSettings()
            }
          ]
        });
      };
      DataSettingsButton($$renderer2, {
        id: "reset-settings",
        click: resetDialog,
        danger: true,
        children: prevent_snippet_stringification(($$renderer3) => {
          Restore($$renderer3, {});
          $$renderer3.push(`<!----> ${escape_html(store_get($$store_subs ??= {}, "$t", t)("button.reset"))}`);
        }),
        $$slots: { default: true }
      });
      if ($$store_subs) unsubscribe_stores($$store_subs);
    },
    ResetSettingsButton
  );
}
ResetSettingsButton.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
File_export[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/file-export.svelte";
function File_export($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        ["path", { "d": "M14 3v4a1 1 0 0 0 1 1h4" }],
        [
          "path",
          {
            "d": "M11.5 21h-4.5a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v5m-5 6h7m-3 -3l3 3l-3 3"
          }
        ]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "file-export" },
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
    File_export
  );
}
File_export.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
ManageSettings[FILENAME] = "src/components/settings/ManageSettings.svelte";
function ManageSettings($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      const updateSettings = (reader) => {
        try {
          const data = reader.result?.toString();
          if (!data) throw store_get($$store_subs ??= {}, "$t", t)("error.import.no_data");
          const loadedSettings = loadFromString(data);
          if (!validateSettings(loadedSettings)) throw store_get($$store_subs ??= {}, "$t", t)("error.import.invalid");
          createDialog({
            id: "import-confirm",
            type: "small",
            icon: "warn-red",
            title: store_get($$store_subs ??= {}, "$t", t)("dialog.safety.title"),
            bodyText: store_get($$store_subs ??= {}, "$t", t)("dialog.import.body"),
            buttons: [
              {
                text: store_get($$store_subs ??= {}, "$t", t)("button.cancel"),
                main: false,
                action: () => {
                }
              },
              {
                text: store_get($$store_subs ??= {}, "$t", t)("button.import"),
                color: "red",
                main: true,
                timeout: 5e3,
                action: () => updateSetting(loadFromString(data))
              }
            ]
          });
        } catch (e) {
          let message = store_get($$store_subs ??= {}, "$t", t)("error.import.no_data");
          if (e instanceof Error) {
            message = store_get($$store_subs ??= {}, "$t", t)("error.import.unknown", { value: e.message });
          } else if (typeof e === "string") {
            message = e;
          }
          createDialog({
            id: "settings-import-error",
            type: "small",
            mascot: "error",
            bodyText: message,
            buttons: [
              {
                text: store_get($$store_subs ??= {}, "$t", t)("button.gotit"),
                main: true,
                action: () => {
                }
              }
            ]
          });
        }
      };
      const importSettings = () => {
        const pseudoinput = document.createElement("input");
        pseudoinput.type = "file";
        pseudoinput.accept = ".json";
        pseudoinput.onchange = (e) => {
          const target = e.target;
          const reader = new FileReader();
          reader.onload = () => updateSettings(reader);
          if (target.files?.length === 1) {
            reader.readAsText(target.files[0]);
          }
        };
        pseudoinput.click();
      };
      const exportSettings = async () => {
        return await downloadFile({
          file: new File(
            [
              JSON.stringify(store_get($$store_subs ??= {}, "$storedSettings", storedSettings), null, 4)
            ],
            "settings.json",
            { type: "application/json" }
          )
        });
      };
      $$renderer2.push(`<div class="button-row svelte-a55c6w" id="settings-data-transfer">`);
      push_element($$renderer2, "div", 85, 0);
      DataSettingsButton($$renderer2, {
        id: "import-settings",
        click: importSettings,
        children: prevent_snippet_stringification(($$renderer3) => {
          File_import($$renderer3, {});
          $$renderer3.push(`<!----> ${escape_html(store_get($$store_subs ??= {}, "$t", t)("button.import"))}`);
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----> `);
      if (store_get($$store_subs ??= {}, "$storedSettings", storedSettings).schemaVersion) {
        $$renderer2.push("<!--[0-->");
        DataSettingsButton($$renderer2, {
          id: "export-settings",
          click: exportSettings,
          children: prevent_snippet_stringification(($$renderer3) => {
            File_export($$renderer3, {});
            $$renderer3.push(`<!----> ${escape_html(store_get($$store_subs ??= {}, "$t", t)("button.export"))}`);
          }),
          $$slots: { default: true }
        });
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (store_get($$store_subs ??= {}, "$storedSettings", storedSettings).schemaVersion) {
        $$renderer2.push("<!--[0-->");
        ResetSettingsButton($$renderer2);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      pop_element();
      if ($$store_subs) unsubscribe_stores($$store_subs);
    },
    ManageSettings
  );
}
ManageSettings.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
File_shredder[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/file-shredder.svelte";
function File_shredder($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        ["path", { "d": "M14 3v4a1 1 0 0 0 1 1h4" }],
        ["path", { "d": "M5 12v-7a2 2 0 0 1 2 -2h7l5 5v4" }],
        ["path", { "d": "M3 12l18 0" }],
        ["path", { "d": "M6 16l0 2" }],
        ["path", { "d": "M10 16l0 6" }],
        ["path", { "d": "M14 16l0 2" }],
        ["path", { "d": "M18 16l0 4" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "file-shredder" },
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
    File_shredder
  );
}
File_shredder.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
ClearStorageButton[FILENAME] = "src/components/settings/ClearStorageButton.svelte";
function ClearStorageButton($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      const clearDialog = () => {
        createDialog({
          id: "wipe-confirm",
          type: "small",
          icon: "warn-red",
          title: store_get($$store_subs ??= {}, "$t", t)("dialog.clear_cache.title"),
          bodyText: store_get($$store_subs ??= {}, "$t", t)("dialog.clear_cache.body"),
          buttons: [
            {
              text: store_get($$store_subs ??= {}, "$t", t)("button.cancel"),
              main: false,
              action: () => {
              }
            },
            {
              text: store_get($$store_subs ??= {}, "$t", t)("button.clear"),
              color: "red",
              main: true,
              timeout: 2e3,
              action: async () => {
                clearQueue();
                resetSettings();
                localStorage.clear();
                sessionStorage.clear();
                await clearFileStorage();
                if ("indexedDB" in window && "databases" in indexedDB) {
                  const dbs = await indexedDB.databases();
                  for (const db of dbs) {
                    if (db.name) indexedDB.deleteDatabase(db.name);
                  }
                }
                if ("caches" in window) {
                  const keys = await caches.keys();
                  await Promise.all(keys.map((key) => caches.delete(key)));
                }
              }
            }
          ]
        });
      };
      DataSettingsButton($$renderer2, {
        id: "clear-cache",
        click: clearDialog,
        danger: true,
        children: prevent_snippet_stringification(($$renderer3) => {
          File_shredder($$renderer3, {});
          $$renderer3.push(`<!----> ${escape_html(store_get($$store_subs ??= {}, "$t", t)("button.clear_cache"))}`);
        }),
        $$slots: { default: true }
      });
      if ($$store_subs) unsubscribe_stores($$store_subs);
    },
    ClearStorageButton
  );
}
ClearStorageButton.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
_page[FILENAME] = "src/routes/settings/accessibility/+page.svelte";
function _page($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      SettingsCategory($$renderer2, {
        sectionId: "visual",
        title: store_get($$store_subs ??= {}, "$t", t)("settings.accessibility.visual"),
        children: prevent_snippet_stringification(($$renderer3) => {
          SettingsToggle($$renderer3, {
            settingContext: "accessibility",
            settingId: "reduceMotion",
            title: store_get($$store_subs ??= {}, "$t", t)("settings.accessibility.motion.title"),
            description: store_get($$store_subs ??= {}, "$t", t)("settings.accessibility.motion.description")
          });
          $$renderer3.push(`<!----> `);
          SettingsToggle($$renderer3, {
            settingContext: "accessibility",
            settingId: "reduceTransparency",
            title: store_get($$store_subs ??= {}, "$t", t)("settings.accessibility.transparency.title"),
            description: store_get($$store_subs ??= {}, "$t", t)("settings.accessibility.transparency.description")
          });
          $$renderer3.push(`<!---->`);
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----> `);
      SettingsCategory($$renderer2, {
        sectionId: "behavior",
        title: store_get($$store_subs ??= {}, "$t", t)("settings.accessibility.behavior"),
        children: prevent_snippet_stringification(($$renderer3) => {
          SettingsToggle($$renderer3, {
            settingContext: "accessibility",
            settingId: "dontAutoOpenQueue",
            title: store_get($$store_subs ??= {}, "$t", t)("settings.accessibility.auto_queue.title"),
            description: store_get($$store_subs ??= {}, "$t", t)("settings.accessibility.auto_queue.description")
          });
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----> `);
      {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      SettingsCategory($$renderer2, {
        sectionId: "storage",
        title: store_get($$store_subs ??= {}, "$t", t)("settings.advanced.local_storage"),
        children: prevent_snippet_stringification(($$renderer3) => {
          ClearStorageButton($$renderer3);
          $$renderer3.push(`<!----> `);
          ManageSettings($$renderer3);
          $$renderer3.push(`<!---->`);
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
