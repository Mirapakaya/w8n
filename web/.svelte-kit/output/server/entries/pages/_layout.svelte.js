import { s as store_get, a as attr, b as stringify, c as attr_class, e as escape_html, u as unsubscribe_stores, d as bind_props, f as sanitize_props, g as spread_props, p as prevent_snippet_stringification, h as slot, i as ensure_array_like, r as rest_props, j as attributes, k as derived$1, l as attr_style, m as store_set, n as head } from "../../chunks/index2.js";
import { p as page } from "../../chunks/stores.js";
import "../../chunks/client.js";
import { v as variables } from "../../chunks/env.js";
import { l as locale } from "../../chunks/locale.js";
import { s as settings } from "../../chunks/settings.js";
import { t } from "../../chunks/translations.js";
import { d as device } from "../../chunks/device.js";
import { r as readable, d as derived } from "../../chunks/index.js";
import { F as FILENAME } from "../../chunks/constants.js";
import { p as push_element, a as pop_element, I as Icon } from "../../chunks/Icon.js";
import { f as fallback } from "../../chunks/utils2.js";
import { N as Notes } from "../../chunks/notes.js";
import { M as Messages } from "../../chunks/messages.js";
import { M as Mail } from "../../chunks/mail.js";
import { R as Repeat, q as queueVisible, g as getProgress } from "../../chunks/queue.js";
import { d as dialogs } from "../../chunks/dialogs.js";
import { M as Mascot } from "../../chunks/Mascot.js";
import { o as onDestroy, L as Loader_2, X } from "../../chunks/loader-2.js";
import { c as copyURL } from "../../chunks/download.js";
import { C as CopyIcon, a as Check, S as SectionHeading } from "../../chunks/SectionHeading.js";
import { c as currentTasks, f as formatFileSize, q as queue } from "../../chunks/queue2.js";
const browser = false;
const defaultNavPage = (page2) => {
  switch (page2) {
    case "settings":
      return "/settings/appearance";
    case "about":
      return "/about/general";
    case "tools":
      return "/tools/links";
  }
};
const browserPreference = () => {
  {
    return "light";
  }
};
const browserPreferenceReadable = readable(
  browserPreference(),
  (_set) => {
  }
);
const currentTheme = derived(
  [settings, browserPreferenceReadable],
  ([$settings, $browserPref]) => {
    if ($settings.appearance.theme !== "auto") {
      return $settings.appearance.theme;
    }
    return $browserPref;
  },
  browserPreference()
);
const statusBarColors = {
  desktop: {
    dark: "#131313",
    light: "#f4f4f4"
  }
};
Watermelon[FILENAME] = "src/components/icons/Watermelon.svelte";
function Watermelon($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      $$renderer2.push(`<svg width="24" height="16" viewBox="0 0 24 16" fill="none" xmlns="http://www.w3.org/2000/svg">`);
      push_element($$renderer2, "svg", 2, 0);
      $$renderer2.push(`<path d="M1 3C1 9.62742 5.92487 15 12 15C18.0751 15 23 9.62742 23 3H20.2C20.2 8.08102 16.5287 12.2 12 12.2C7.47126 12.2 3.8 8.08102 3.8 3H1Z">`);
      push_element($$renderer2, "path", 9, 4);
      $$renderer2.push(`</path>`);
      pop_element();
      $$renderer2.push(`<path d="M5.5 3C5.5 6.86599 8.41015 10 12 10C15.5899 10 18.5 6.86599 18.5 3H5.5ZM9.2 5.5C9.75228 5.5 10.2 5.94772 10.2 6.5C10.2 7.05228 9.75228 7.5 9.2 7.5C8.64772 7.5 8.2 7.05228 8.2 6.5C8.2 5.94772 8.64772 5.5 9.2 5.5ZM12 6.8C12.5523 6.8 13 7.24772 13 7.8C13 8.35228 12.5523 8.8 12 8.8C11.4477 8.8 11 8.35228 11 7.8C11 7.24772 11.4477 6.8 12 6.8ZM14.8 5.5C15.3523 5.5 15.8 5.94772 15.8 6.5C15.8 7.05228 15.3523 7.5 14.8 7.5C14.2477 7.5 13.8 7.05228 13.8 6.5C13.8 5.94772 14.2477 5.5 14.8 5.5Z">`);
      push_element($$renderer2, "path", 12, 4);
      $$renderer2.push(`</path>`);
      pop_element();
      $$renderer2.push(`</svg>`);
      pop_element();
    },
    Watermelon
  );
}
Watermelon.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
AppLogo[FILENAME] = "src/components/sidebar/AppLogo.svelte";
function AppLogo($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      $$renderer2.push(`<div id="app-logo" class="svelte-1pc09dj">`);
      push_element($$renderer2, "div", 6, 0);
      Watermelon($$renderer2);
      $$renderer2.push(`<!----></div>`);
      pop_element();
    },
    AppLogo
  );
}
AppLogo.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
SidebarTab[FILENAME] = "src/components/sidebar/SidebarTab.svelte";
function SidebarTab($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      let currentTab, baseTabPath, isTabActive;
      let name = $$props["name"];
      let path = $$props["path"];
      let icon = $$props["icon"];
      let beta = fallback($$props["beta"], false);
      currentTab = store_get($$store_subs ??= {}, "$page", page).url.pathname.split("/")[1];
      baseTabPath = path.split("/")[1];
      isTabActive = currentTab === baseTabPath;
      $$renderer2.push(`<a${attr("id", `sidebar-tab-${stringify(name)}`)}${attr_class("sidebar-tab svelte-y3bn2e", void 0, { "active": isTabActive })}${attr("href", path)} role="tab"${attr("aria-selected", isTabActive)}>`);
      push_element($$renderer2, "a", 27, 0);
      if (beta) {
        $$renderer2.push(`<!--[0--><div class="beta-sign svelte-y3bn2e"${attr("aria-label", store_get($$store_subs ??= {}, "$t", t)("general.beta"))}>`);
        push_element($$renderer2, "div", 38, 8);
        $$renderer2.push(`β</div>`);
        pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (icon) {
        $$renderer2.push("<!--[-->");
        icon($$renderer2, {});
        $$renderer2.push("<!--]-->");
      } else {
        $$renderer2.push("<!--[!-->");
        $$renderer2.push("<!--]-->");
      }
      $$renderer2.push(` <span class="tab-title svelte-y3bn2e">`);
      push_element($$renderer2, "span", 42, 4);
      $$renderer2.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)(`tabs.${name}`))}</span>`);
      pop_element();
      $$renderer2.push(`</a>`);
      pop_element();
      if ($$store_subs) unsubscribe_stores($$store_subs);
      bind_props($$props, { name, path, icon, beta });
    },
    SidebarTab
  );
}
SidebarTab.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Share_2[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/share-2.svelte";
function Share_2($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        [
          "path",
          {
            "d": "M8 9h-1a2 2 0 0 0 -2 2v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-8a2 2 0 0 0 -2 -2h-1"
          }
        ],
        ["path", { "d": "M12 14v-11" }],
        ["path", { "d": "M9 6l3 -3l3 3" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "share-2" },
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
    Share_2
  );
}
Share_2.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Tools[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/tools.svelte";
function Tools($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        [
          "path",
          { "d": "M3 21h4l13 -13a1.5 1.5 0 0 0 -4 -4l-13 13v4" }
        ],
        ["path", { "d": "M14.5 5.5l4 4" }],
        ["path", { "d": "M12 8l-5 -5l-4 4l5 5" }],
        ["path", { "d": "M7 8l-1.5 1.5" }],
        ["path", { "d": "M16 12l5 5l-4 4l-5 -5" }],
        ["path", { "d": "M16 17l-1.5 1.5" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "tools" },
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
    Tools
  );
}
Tools.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Settings[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/settings.svelte";
function Settings($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        [
          "path",
          {
            "d": "M10.325 4.317c.426 -1.756 2.924 -1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543 -.94 3.31 .826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756 .426 1.756 2.924 0 3.35a1.724 1.724 0 0 0 -1.066 2.573c.94 1.543 -.826 3.31 -2.37 2.37a1.724 1.724 0 0 0 -2.572 1.065c-.426 1.756 -2.924 1.756 -3.35 0a1.724 1.724 0 0 0 -2.573 -1.066c-1.543 .94 -3.31 -.826 -2.37 -2.37a1.724 1.724 0 0 0 -1.065 -2.572c-1.756 -.426 -1.756 -2.924 0 -3.35a1.724 1.724 0 0 0 1.066 -2.573c-.94 -1.543 .826 -3.31 2.37 -2.37c1 .608 2.296 .07 2.572 -1.065z"
          }
        ],
        ["path", { "d": "M9 12a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "settings" },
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
    Settings
  );
}
Settings.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Info_circle[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/info-circle.svelte";
function Info_circle($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        ["path", { "d": "M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0" }],
        ["path", { "d": "M12 9h.01" }],
        ["path", { "d": "M11 12h1v4h1" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "info-circle" },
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
    Info_circle
  );
}
Info_circle.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Sidebar[FILENAME] = "src/components/sidebar/Sidebar.svelte";
function Sidebar($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      let settingsLink = defaultNavPage("settings");
      let aboutLink = defaultNavPage("about");
      let toolsLink = defaultNavPage("tools");
      settingsLink = defaultNavPage("settings"), aboutLink = defaultNavPage("about"), toolsLink = defaultNavPage("tools");
      $$renderer2.push(`<nav id="sidebar"${attr("aria-label", store_get($$store_subs ??= {}, "$t", t)("a11y.tabs.tab_panel"))} class="svelte-l14y5r">`);
      push_element($$renderer2, "nav", 26, 0);
      AppLogo($$renderer2);
      $$renderer2.push(`<!----> <div id="sidebar-tabs" role="tablist" class="svelte-l14y5r">`);
      push_element($$renderer2, "div", 28, 4);
      $$renderer2.push(`<div id="sidebar-actions" class="sidebar-inner-container svelte-l14y5r">`);
      push_element($$renderer2, "div", 29, 8);
      SidebarTab($$renderer2, { name: "share", path: "/", icon: Share_2 });
      $$renderer2.push(`<!----> `);
      SidebarTab($$renderer2, { name: "notes", path: "/notes", icon: Notes });
      $$renderer2.push(`<!----> `);
      SidebarTab($$renderer2, { name: "chat", path: "/chat", icon: Messages });
      $$renderer2.push(`<!----> `);
      SidebarTab($$renderer2, { name: "mail", path: "/mail", icon: Mail });
      $$renderer2.push(`<!----> `);
      SidebarTab($$renderer2, { name: "convert", path: "/convert", icon: Repeat });
      $$renderer2.push(`<!----> `);
      SidebarTab($$renderer2, { name: "tools", path: toolsLink, icon: Tools });
      $$renderer2.push(`<!----></div>`);
      pop_element();
      $$renderer2.push(` <div id="sidebar-info" class="sidebar-inner-container svelte-l14y5r">`);
      push_element($$renderer2, "div", 37, 8);
      SidebarTab($$renderer2, { name: "settings", path: settingsLink, icon: Settings });
      $$renderer2.push(`<!----> `);
      SidebarTab($$renderer2, { name: "about", path: aboutLink, icon: Info_circle });
      $$renderer2.push(`<!----></div>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(`</nav>`);
      pop_element();
      if ($$store_subs) unsubscribe_stores($$store_subs);
    },
    Sidebar
  );
}
Sidebar.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
DialogBackdropClose[FILENAME] = "src/components/dialog/DialogBackdropClose.svelte";
function DialogBackdropClose($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let closeFunc = $$props["closeFunc"];
      $$renderer2.push(`<div id="dialog-backdrop-close" aria-hidden="true" class="svelte-1mw9fmf">`);
      push_element($$renderer2, "div", 5, 0);
      $$renderer2.push(`</div>`);
      pop_element();
      bind_props($$props, { closeFunc });
    },
    DialogBackdropClose
  );
}
DialogBackdropClose.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
DialogContainer[FILENAME] = "src/components/dialog/DialogContainer.svelte";
function DialogContainer($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let id = $$props["id"];
      let dismissable = fallback($$props["dismissable"], true);
      let open = false;
      let closing = false;
      const close = () => {
      };
      $$renderer2.push(`<dialog${attr("id", `dialog-${stringify(id)}`)}${attr_class("", void 0, { "closing": closing, "open": open })}>`);
      push_element($$renderer2, "dialog", 32, 0);
      $$renderer2.push(`<!--[-->`);
      slot($$renderer2, $$props, "default", {});
      $$renderer2.push(`<!--]--> `);
      DialogBackdropClose($$renderer2, { closeFunc: dismissable ? close : () => {
      } });
      $$renderer2.push(`<!----></dialog>`);
      pop_element();
      bind_props($$props, { id, dismissable, close });
    },
    DialogContainer
  );
}
DialogContainer.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
DialogButton[FILENAME] = "src/components/dialog/DialogButton.svelte";
function DialogButton($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let button = $$props["button"];
      let closeFunc = $$props["closeFunc"];
      let disabled = false;
      let seconds = 0;
      if (button.timeout) {
        disabled = true;
        seconds = Math.round(button.timeout / 1e3);
        let interval = setInterval(
          () => {
            seconds--;
            if (seconds <= 0) {
              clearInterval(interval);
              disabled = false;
            }
          },
          1e3
        );
        onDestroy(() => clearInterval(interval));
      }
      if (button.link) {
        $$renderer2.push(`<!--[0--><a${attr_class("button elevated link-button svelte-1203axx", void 0, { "color": button.color, "active": button.main })}${attr("href", button.link)}>`);
        push_element($$renderer2, "a", 21, 4);
        $$renderer2.push(`${escape_html(button.text)}</a>`);
        pop_element();
      } else {
        $$renderer2.push(`<!--[-1--><button${attr_class(`button elevated popup-button ${stringify(button.color)}`, "svelte-1203axx", { "color": button.color, "active": button.main })}${attr("disabled", disabled, true)}>`);
        push_element($$renderer2, "button", 30, 4);
        $$renderer2.push(`${escape_html(button.text)}${escape_html(seconds ? ` (${seconds})` : "")}</button>`);
        pop_element();
      }
      $$renderer2.push(`<!--]-->`);
      bind_props($$props, { button, closeFunc });
    },
    DialogButton
  );
}
DialogButton.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
DialogButtons[FILENAME] = "src/components/dialog/DialogButtons.svelte";
function DialogButtons($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let buttons = $$props["buttons"];
      let closeFunc = $$props["closeFunc"];
      $$renderer2.push(`<div class="popup-buttons svelte-b32oae">`);
      push_element($$renderer2, "div", 7, 0);
      $$renderer2.push(`<!--[-->`);
      const each_array = ensure_array_like(buttons);
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let button = each_array[$$index];
        DialogButton($$renderer2, { button, closeFunc });
      }
      $$renderer2.push(`<!--]--></div>`);
      pop_element();
      bind_props($$props, { buttons, closeFunc });
    },
    DialogButtons
  );
}
DialogButtons.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Alert_triangle[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/alert-triangle.svelte";
function Alert_triangle($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        ["path", { "d": "M12 9v4" }],
        [
          "path",
          {
            "d": "M10.363 3.591l-8.106 13.534a1.914 1.914 0 0 0 1.636 2.871h16.214a1.914 1.914 0 0 0 1.636 -2.87l-8.106 -13.536a1.914 1.914 0 0 0 -3.274 0z"
          }
        ],
        ["path", { "d": "M12 16h.01" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "alert-triangle" },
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
    Alert_triangle
  );
}
Alert_triangle.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
SmallDialog[FILENAME] = "src/components/dialog/SmallDialog.svelte";
function SmallDialog($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let id = $$props["id"];
      let mascot = fallback($$props["mascot"], void 0);
      let icon = fallback($$props["icon"], void 0);
      let title = fallback($$props["title"], "");
      let bodyText = fallback($$props["bodyText"], "");
      let bodySubText = fallback($$props["bodySubText"], "");
      let buttons = fallback($$props["buttons"], void 0);
      let dismissable = fallback($$props["dismissable"], true);
      let leftAligned = fallback($$props["leftAligned"], false);
      let close;
      if (mascot === "error") {
        setTimeout(
          () => {
          },
          150
        );
      }
      let $$settled = true;
      let $$inner_renderer;
      function $$render_inner($$renderer3) {
        DialogContainer($$renderer3, {
          id,
          dismissable,
          get close() {
            return close;
          },
          set close($$value) {
            close = $$value;
            $$settled = false;
          },
          children: prevent_snippet_stringification(($$renderer4) => {
            $$renderer4.push(`<div${attr_class("dialog-body small-dialog svelte-dj4ea0", void 0, { "mascot-visible": mascot, "align-left": leftAligned })}>`);
            push_element($$renderer4, "div", 25, 4);
            if (mascot) {
              $$renderer4.push(`<!--[0--><div class="mascot-container svelte-dj4ea0">`);
              push_element($$renderer4, "div", 31, 12);
              Mascot($$renderer4, { mood: mascot, forceLoaded: id === "nojs-dialog" });
              $$renderer4.push(`<!----></div>`);
              pop_element();
            } else {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]--> <div class="dialog-inner-container svelte-dj4ea0">`);
            push_element($$renderer4, "div", 38, 8);
            if (title || icon) {
              $$renderer4.push(`<!--[0--><div class="popup-header svelte-dj4ea0">`);
              push_element($$renderer4, "div", 40, 16);
              if (icon === "warn-red") {
                $$renderer4.push(`<!--[0--><div${attr_class(`popup-icon ${stringify(icon)}`, "svelte-dj4ea0")}>`);
                push_element($$renderer4, "div", 42, 24);
                Alert_triangle($$renderer4, {});
                $$renderer4.push(`<!----></div>`);
                pop_element();
              } else {
                $$renderer4.push("<!--[-1-->");
              }
              $$renderer4.push(`<!--]--> `);
              if (title) {
                $$renderer4.push(`<!--[0--><h2 class="popup-title svelte-dj4ea0" tabindex="-1">`);
                push_element($$renderer4, "h2", 47, 24);
                $$renderer4.push(`${escape_html(title)}</h2>`);
                pop_element();
              } else {
                $$renderer4.push("<!--[-1-->");
              }
              $$renderer4.push(`<!--]--></div>`);
              pop_element();
            } else {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]--> `);
            if (bodyText) {
              $$renderer4.push(`<!--[0--><div class="body-text svelte-dj4ea0" tabindex="-1">`);
              push_element($$renderer4, "div", 52, 16);
              $$renderer4.push(`${escape_html(bodyText)}</div>`);
              pop_element();
            } else {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]--> `);
            if (bodySubText) {
              $$renderer4.push(`<!--[0--><div class="subtext popup-subtext svelte-dj4ea0">`);
              push_element($$renderer4, "div", 55, 16);
              $$renderer4.push(`${escape_html(bodySubText)}</div>`);
              pop_element();
            } else {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]--></div>`);
            pop_element();
            $$renderer4.push(` `);
            if (buttons) {
              $$renderer4.push("<!--[0-->");
              DialogButtons($$renderer4, { buttons, closeFunc: close });
            } else {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]--></div>`);
            pop_element();
          }),
          $$slots: { default: true }
        });
      }
      do {
        $$settled = true;
        $$inner_renderer = $$renderer2.copy();
        $$render_inner($$inner_renderer);
      } while (!$$settled);
      $$renderer2.subsume($$inner_renderer);
      bind_props($$props, {
        id,
        mascot,
        icon,
        title,
        bodyText,
        bodySubText,
        buttons,
        dismissable,
        leftAligned
      });
    },
    SmallDialog
  );
}
SmallDialog.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Skeleton[FILENAME] = "src/components/misc/Skeleton.svelte";
function Skeleton($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  const $$restProps = rest_props($$sanitized_props, ["width", "height", "hidden", "class"]);
  $$renderer.component(
    ($$renderer2) => {
      let style;
      let width = fallback($$props["width"], void 0);
      let height = fallback($$props["height"], void 0);
      let hidden = fallback($$props["hidden"], void 0);
      let _class = fallback($$props["class"], "");
      style = [width && `width: ${width}`, height && `height: ${height}`].filter((a) => a).join(";");
      if (hidden !== true) {
        $$renderer2.push(`<!--[0--><div${attributes(
          {
            class: `skeleton ${stringify(_class)}`,
            style,
            ...$$restProps
          },
          "svelte-zfi59y"
        )}>`);
        push_element($$renderer2, "div", 14, 0);
        $$renderer2.push(`</div>`);
        pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]-->`);
      bind_props($$props, { width, height, hidden, class: _class });
    },
    Skeleton
  );
}
Skeleton.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Movie[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/movie.svelte";
function Movie($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        [
          "path",
          {
            "d": "M4 4m0 2a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2z"
          }
        ],
        ["path", { "d": "M8 4l0 16" }],
        ["path", { "d": "M16 4l0 16" }],
        ["path", { "d": "M4 8l4 0" }],
        ["path", { "d": "M4 16l4 0" }],
        ["path", { "d": "M4 12l16 0" }],
        ["path", { "d": "M16 8l4 0" }],
        ["path", { "d": "M16 16l4 0" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "movie" },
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
    Movie
  );
}
Movie.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Photo[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/photo.svelte";
function Photo($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        ["path", { "d": "M15 8h.01" }],
        [
          "path",
          {
            "d": "M3 6a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v12a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3v-12z"
          }
        ],
        ["path", { "d": "M3 16l5 -5c.928 -.893 2.072 -.893 3 0l5 5" }],
        [
          "path",
          { "d": "M14 14l1 -1c.928 -.893 2.072 -.893 3 0l3 3" }
        ]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "photo" },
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
    Photo
  );
}
Photo.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Gif[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/gif.svelte";
function Gif($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        [
          "path",
          { "d": "M8 8h-2a2 2 0 0 0 -2 2v4a2 2 0 0 0 2 2h2v-4h-1" }
        ],
        ["path", { "d": "M12 8v8" }],
        ["path", { "d": "M16 12h3" }],
        ["path", { "d": "M20 8h-4v8" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "gif" },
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
    Gif
  );
}
Gif.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
PickerItem[FILENAME] = "src/components/dialog/PickerItem.svelte";
function PickerItem($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      const { item, number } = $$props;
      const itemType = derived$1(() => item.type ?? "photo");
      let hideSkeleton = false;
      $$renderer2.push(`<button class="picker-item svelte-1ihjwzg">`);
      push_element($$renderer2, "button", 31, 0);
      $$renderer2.push(`<div class="picker-type svelte-1ihjwzg">`);
      push_element($$renderer2, "div", 42, 4);
      if (itemType() === "video") {
        $$renderer2.push("<!--[0-->");
        Movie($$renderer2, {});
      } else if (itemType() === "gif") {
        $$renderer2.push("<!--[1-->");
        Gif($$renderer2, {});
      } else {
        $$renderer2.push("<!--[-1-->");
        Photo($$renderer2, {});
      }
      $$renderer2.push(`<!--]--></div>`);
      pop_element();
      $$renderer2.push(` <img${attr_class("picker-image svelte-1ihjwzg", void 0, {
        "loading": true,
        "video-thumbnail": ["video", "gif"].includes(itemType())
      })}${attr("src", item.thumb ?? item.url)}${attr("alt", `${stringify(store_get($$store_subs ??= {}, "$t", t)(`a11y.dialog.picker.item.${itemType()}`))} ${stringify(number)}`)} onload="this.__e=event"/>`);
      push_element($$renderer2, "img", 52, 4);
      pop_element();
      $$renderer2.push(` `);
      Skeleton($$renderer2, { class: "picker-image elevated", hidden: hideSkeleton });
      $$renderer2.push(`<!----></button>`);
      pop_element();
      if ($$store_subs) unsubscribe_stores($$store_subs);
    },
    PickerItem
  );
}
PickerItem.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Box_multiple[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/box-multiple.svelte";
function Box_multiple($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        [
          "path",
          {
            "d": "M7 3m0 2a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2z"
          }
        ],
        [
          "path",
          {
            "d": "M17 17v2a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-10a2 2 0 0 1 2 -2h2"
          }
        ]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "box-multiple" },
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
    Box_multiple
  );
}
Box_multiple.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
PickerDialog[FILENAME] = "src/components/dialog/PickerDialog.svelte";
function PickerDialog($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      let id = $$props["id"];
      let items = fallback($$props["items"], void 0);
      let buttons = fallback($$props["buttons"], void 0);
      let dismissable = fallback($$props["dismissable"], true);
      let dialogDescription = "dialog.picker.description.";
      {
        dialogDescription += "desktop";
      }
      let close;
      let $$settled = true;
      let $$inner_renderer;
      function $$render_inner($$renderer3) {
        DialogContainer($$renderer3, {
          id,
          dismissable,
          get close() {
            return close;
          },
          set close($$value) {
            close = $$value;
            $$settled = false;
          },
          children: prevent_snippet_stringification(($$renderer4) => {
            $$renderer4.push(`<div${attr_class("dialog-body picker-dialog svelte-anet33", void 0, { "three-columns": items && items.length <= 3 })}>`);
            push_element($$renderer4, "div", 26, 4);
            $$renderer4.push(`<div class="popup-header svelte-anet33">`);
            push_element($$renderer4, "div", 30, 8);
            $$renderer4.push(`<div class="popup-title-container svelte-anet33">`);
            push_element($$renderer4, "div", 31, 12);
            Box_multiple($$renderer4, {});
            $$renderer4.push(`<!----> <h2 class="popup-title svelte-anet33" tabindex="-1">`);
            push_element($$renderer4, "h2", 33, 16);
            $$renderer4.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("dialog.picker.title"))}</h2>`);
            pop_element();
            $$renderer4.push(`</div>`);
            pop_element();
            $$renderer4.push(` <div class="subtext popup-description svelte-anet33">`);
            push_element($$renderer4, "div", 37, 12);
            $$renderer4.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)(dialogDescription))}</div>`);
            pop_element();
            $$renderer4.push(`</div>`);
            pop_element();
            $$renderer4.push(` <div class="picker-body svelte-anet33">`);
            push_element($$renderer4, "div", 41, 8);
            if (items) {
              $$renderer4.push(`<!--[0--><!--[-->`);
              const each_array = ensure_array_like(items);
              for (let i = 0, $$length = each_array.length; i < $$length; i++) {
                let item = each_array[i];
                if (item?.url) {
                  $$renderer4.push("<!--[0-->");
                  PickerItem($$renderer4, { item, number: i + 1 });
                } else {
                  $$renderer4.push("<!--[-1-->");
                }
                $$renderer4.push(`<!--]-->`);
              }
              $$renderer4.push(`<!--]-->`);
            } else {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]--></div>`);
            pop_element();
            $$renderer4.push(` `);
            if (buttons) {
              $$renderer4.push("<!--[0-->");
              DialogButtons($$renderer4, { buttons, closeFunc: close });
            } else {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]--></div>`);
            pop_element();
          }),
          $$slots: { default: true }
        });
      }
      do {
        $$settled = true;
        $$inner_renderer = $$renderer2.copy();
        $$render_inner($$inner_renderer);
      } while (!$$settled);
      $$renderer2.subsume($$inner_renderer);
      if ($$store_subs) unsubscribe_stores($$store_subs);
      bind_props($$props, { id, items, buttons, dismissable });
    },
    PickerDialog
  );
}
PickerDialog.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
VerticalActionButton[FILENAME] = "src/components/buttons/VerticalActionButton.svelte";
function VerticalActionButton($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let id = $$props["id"];
      let click = fallback($$props["click"], () => {
        alert("no function assigned");
      });
      let fill = fallback($$props["fill"], false);
      let elevated = fallback($$props["elevated"], false);
      let ariaLabel = fallback($$props["ariaLabel"], "");
      $$renderer2.push(`<button${attr("id", `button-${stringify(id)}`)}${attr_class("button vertical svelte-1xqblq2", void 0, { "fill": fill, "elevated": elevated })}${attr("aria-label", ariaLabel)}>`);
      push_element($$renderer2, "button", 11, 0);
      $$renderer2.push(`<!--[-->`);
      slot($$renderer2, $$props, "default", {});
      $$renderer2.push(`<!--]--></button>`);
      pop_element();
      bind_props($$props, { id, click, fill, elevated, ariaLabel });
    },
    VerticalActionButton
  );
}
VerticalActionButton.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Download[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/download.svelte";
function Download($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        [
          "path",
          { "d": "M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2" }
        ],
        ["path", { "d": "M7 11l5 5l5 -5" }],
        ["path", { "d": "M12 4l0 12" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "download" },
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
    Download
  );
}
Download.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
File_download[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/file-download.svelte";
function File_download($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        ["path", { "d": "M14 3v4a1 1 0 0 0 1 1h4" }],
        [
          "path",
          {
            "d": "M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z"
          }
        ],
        ["path", { "d": "M12 17v-6" }],
        ["path", { "d": "M9.5 14.5l2.5 2.5l2.5 -2.5" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "file-download" },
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
    File_download
  );
}
File_download.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
SavingDialog[FILENAME] = "src/components/dialog/SavingDialog.svelte";
function SavingDialog($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      let id = $$props["id"];
      let dismissable = fallback($$props["dismissable"], true);
      let bodyText = fallback($$props["bodyText"], "");
      let url = fallback($$props["url"], "");
      let file = fallback($$props["file"], void 0);
      let urlType = fallback($$props["urlType"], void 0);
      let close;
      let copied = false;
      if (copied) {
        setTimeout(
          () => {
            copied = false;
          },
          1500
        );
      }
      let $$settled = true;
      let $$inner_renderer;
      function $$render_inner($$renderer3) {
        DialogContainer($$renderer3, {
          id,
          dismissable,
          get close() {
            return close;
          },
          set close($$value) {
            close = $$value;
            $$settled = false;
          },
          children: prevent_snippet_stringification(($$renderer4) => {
            $$renderer4.push(`<div class="dialog-body popup-body svelte-z622zf">`);
            push_element($$renderer4, "div", 30, 4);
            $$renderer4.push(`<div class="mascot-container svelte-z622zf">`);
            push_element($$renderer4, "div", 31, 8);
            Mascot($$renderer4, { mood: "question" });
            $$renderer4.push(`<!----></div>`);
            pop_element();
            $$renderer4.push(` <div class="dialog-inner-container svelte-z622zf">`);
            push_element($$renderer4, "div", 35, 8);
            $$renderer4.push(`<div class="popup-header svelte-z622zf">`);
            push_element($$renderer4, "div", 36, 12);
            File_download($$renderer4, {});
            $$renderer4.push(`<!----> <h2 class="popup-title svelte-z622zf" tabindex="-1">`);
            push_element($$renderer4, "h2", 38, 16);
            $$renderer4.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("dialog.saving.title"))}</h2>`);
            pop_element();
            $$renderer4.push(`</div>`);
            pop_element();
            $$renderer4.push(` <div class="action-buttons svelte-z622zf">`);
            push_element($$renderer4, "div", 43, 12);
            {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]--> `);
            {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]--> `);
            if (!file) {
              $$renderer4.push("<!--[0-->");
              VerticalActionButton($$renderer4, {
                id: "save-copy",
                fill: true,
                elevated: true,
                click: async () => {
                  if (!copied) {
                    copyURL(url);
                    copied = true;
                  }
                },
                ariaLabel: copied ? store_get($$store_subs ??= {}, "$t", t)("button.copied") : "",
                children: prevent_snippet_stringification(($$renderer5) => {
                  CopyIcon($$renderer5, { check: copied });
                  $$renderer5.push(`<!----> ${escape_html(store_get($$store_subs ??= {}, "$t", t)("button.copy"))}`);
                }),
                $$slots: { default: true }
              });
            } else {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]--></div>`);
            pop_element();
            $$renderer4.push(` `);
            if (bodyText) {
              $$renderer4.push(`<!--[0--><div class="body-text svelte-z622zf">`);
              push_element($$renderer4, "div", 101, 16);
              $$renderer4.push(`${escape_html(bodyText)}</div>`);
              pop_element();
            } else {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]--></div>`);
            pop_element();
            $$renderer4.push(` `);
            DialogButtons($$renderer4, {
              buttons: [
                {
                  text: store_get($$store_subs ??= {}, "$t", t)("button.done"),
                  main: true,
                  action: () => {
                  }
                }
              ],
              closeFunc: close
            });
            $$renderer4.push(`<!----></div>`);
            pop_element();
          }),
          $$slots: { default: true }
        });
      }
      do {
        $$settled = true;
        $$inner_renderer = $$renderer2.copy();
        $$render_inner($$inner_renderer);
      } while (!$$settled);
      $$renderer2.subsume($$inner_renderer);
      if ($$store_subs) unsubscribe_stores($$store_subs);
      bind_props($$props, { id, dismissable, bodyText, url, file, urlType });
    },
    SavingDialog
  );
}
SavingDialog.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
NoScriptDialog[FILENAME] = "src/components/dialog/NoScriptDialog.svelte";
function NoScriptDialog($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      {
        $$renderer2.push(`<!--[0--><noscript style="display: contents">`);
        push_element($$renderer2, "noscript", 7, 4);
        $$renderer2.push(`<div id="nojs-ack">`);
        push_element($$renderer2, "div", 8, 8);
        SmallDialog($$renderer2, {
          id: "nojs-dialog",
          mascot: "error",
          bodyText: "w8n uses javascript for local cryptography and ui interactions, but it's not available in your browser. you can still read the pages around w8n, but tools won't work.",
          buttons: [
            {
              text: "got it",
              main: true,
              action: () => {
              },
              link: "#nojs-ack"
            }
          ]
        });
        $$renderer2.push(`<!----> <div id="nojs-dialog-backdrop" class="svelte-lav8kx">`);
        push_element($$renderer2, "div", 25, 12);
        $$renderer2.push(`</div>`);
        pop_element();
        $$renderer2.push(`</div>`);
        pop_element();
        $$renderer2.push(`</noscript>`);
        pop_element();
      }
      $$renderer2.push(`<!--]-->`);
    },
    NoScriptDialog
  );
}
NoScriptDialog.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
DialogHolder[FILENAME] = "src/components/dialog/DialogHolder.svelte";
function DialogHolder($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      let backdropVisible;
      backdropVisible = store_get($$store_subs ??= {}, "$dialogs", dialogs).length > 0;
      $$renderer2.push(`<div id="dialog-holder" class="svelte-1g9nerf">`);
      push_element($$renderer2, "div", 14, 0);
      NoScriptDialog($$renderer2);
      $$renderer2.push(`<!----> <!--[-->`);
      const each_array = ensure_array_like(store_get($$store_subs ??= {}, "$dialogs", dialogs));
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let dialog = each_array[$$index];
        if (dialog.type === "small") {
          $$renderer2.push("<!--[0-->");
          SmallDialog($$renderer2, spread_props([dialog]));
        } else if (dialog.type === "picker") {
          $$renderer2.push("<!--[1-->");
          PickerDialog($$renderer2, spread_props([dialog]));
        } else if (dialog.type === "saving") {
          $$renderer2.push("<!--[2-->");
          SavingDialog($$renderer2, spread_props([dialog]));
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]-->`);
      }
      $$renderer2.push(`<!--]--> <div id="dialog-backdrop"${attr_class("svelte-1g9nerf", void 0, { "visible": backdropVisible })}>`);
      push_element($$renderer2, "div", 25, 4);
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      if ($$store_subs) unsubscribe_stores($$store_subs);
    },
    DialogHolder
  );
}
DialogHolder.render = function() {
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
      push_element($$renderer2, "div", 14, 0);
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
Arrow_down[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/arrow-down.svelte";
function Arrow_down($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        ["path", { "d": "M12 5l0 14" }],
        ["path", { "d": "M18 13l-6 6" }],
        ["path", { "d": "M6 13l6 6" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "arrow-down" },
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
    Arrow_down
  );
}
Arrow_down.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
ProcessingStatus[FILENAME] = "src/components/queue/ProcessingStatus.svelte";
function ProcessingStatus($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      let { indeterminate = false, progress = 0, expandAction } = $$props;
      let progressStroke = derived$1(() => `${progress}, 100`);
      const indeterminateStroke = "15, 5";
      let ariaState = derived$1(() => progress > 0 && progress < 100 ? "ongoing" : progress >= 100 ? "completed" : "default");
      $$renderer2.push(`<button id="processing-status"${attr_class("button svelte-d3zafj", void 0, { "completed": progress >= 100 })}${attr("aria-label", store_get($$store_subs ??= {}, "$t", t)(`a11y.queue.status.${ariaState()}`))}>`);
      push_element($$renderer2, "button", 14, 0);
      $$renderer2.push(`<svg id="progress-ring"${attr_class("svelte-d3zafj", void 0, {
        "indeterminate": indeterminate,
        "progressive": progress > 0 && !indeterminate
      })}>`);
      push_element($$renderer2, "svg", 21, 4);
      $$renderer2.push(`<circle cx="19" cy="19" r="16" fill="none"${attr("stroke-dasharray", indeterminate ? indeterminateStroke : progressStroke())} class="svelte-d3zafj">`);
      push_element($$renderer2, "circle", 26, 8);
      $$renderer2.push(`</circle>`);
      pop_element();
      $$renderer2.push(`</svg>`);
      pop_element();
      $$renderer2.push(` <div class="icon-holder svelte-d3zafj">`);
      push_element($$renderer2, "div", 36, 4);
      Arrow_down($$renderer2, {});
      $$renderer2.push(`<!----></div>`);
      pop_element();
      $$renderer2.push(`</button>`);
      pop_element();
      if ($$store_subs) unsubscribe_stores($$store_subs);
      bind_props($$props, { progress });
    },
    ProcessingStatus
  );
}
ProcessingStatus.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
ProgressBar[FILENAME] = "src/components/queue/ProgressBar.svelte";
function ProgressBar($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let { percentage = 0, workerId, pipelineResults } = $$props;
      $$renderer2.push(`<div class="file-progress svelte-hdujsc">`);
      push_element($$renderer2, "div", 6, 0);
      if (percentage) {
        $$renderer2.push(`<!--[0--><div class="progress svelte-hdujsc"${attr_style(`width: ${stringify(Math.min(100, percentage))}%`)}>`);
        push_element($$renderer2, "div", 8, 8);
        $$renderer2.push(`</div>`);
        pop_element();
      } else if (pipelineResults[workerId]) {
        $$renderer2.push(`<!--[1--><div class="progress svelte-hdujsc" style="width: 100%">`);
        push_element($$renderer2, "div", 13, 8);
        $$renderer2.push(`</div>`);
        pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
        Skeleton($$renderer2, {
          height: "6px",
          width: "100%",
          class: "elevated indeterminate-progress"
        });
      }
      $$renderer2.push(`<!--]--></div>`);
      pop_element();
    },
    ProgressBar
  );
}
ProgressBar.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Exclamation_circle[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/exclamation-circle.svelte";
function Exclamation_circle($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        [
          "path",
          { "d": "M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" }
        ],
        ["path", { "d": "M12 9v4" }],
        ["path", { "d": "M12 16v.01" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "exclamation-circle" },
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
    Exclamation_circle
  );
}
Exclamation_circle.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
File$1[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/file.svelte";
function File$1($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        ["path", { "d": "M14 3v4a1 1 0 0 0 1 1h4" }],
        [
          "path",
          {
            "d": "M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z"
          }
        ]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "file" },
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
    File$1
  );
}
File$1.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Music[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/music.svelte";
function Music($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        ["path", { "d": "M3 17a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" }],
        ["path", { "d": "M13 17a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" }],
        ["path", { "d": "M9 17v-13h10v13" }],
        ["path", { "d": "M9 8h10" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "music" },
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
    Music
  );
}
Music.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
ProcessingQueueItem[FILENAME] = "src/components/queue/ProcessingQueueItem.svelte";
function ProcessingQueueItem($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      const itemIcons = {
        file: File$1,
        video: Movie,
        audio: Music,
        image: Photo
      };
      let { id, info } = $$props;
      let retrying = false;
      let downloading = false;
      const generateStatusText = ({ info: info2, retrying: retrying2, currentTasks: currentTasks2 }) => {
        switch (info2.state) {
          case "running": {
            const progress = getProgress(info2, currentTasks2);
            const runningWorkers = info2.pipeline.filter((w) => w.workerId in currentTasks2);
            const running = new Set(runningWorkers.map((task) => task.worker));
            const progresses = runningWorkers.map((w) => currentTasks2[w.workerId]).map((t2) => t2.progress).filter((p) => p);
            let totalSize = progresses.reduce((s, p) => s + (p?.size ?? 0), 0);
            if (running.size === 1 && running.has("fetch")) {
              totalSize += Object.values(info2.pipelineResults).reduce((s, p) => s + (p?.size ?? 0), 0);
            }
            const runningText = [...running].map((task) => store_get($$store_subs ??= {}, "$t", t)(`queue.state.running.${task}`)).join(", ");
            if (runningWorkers.length && totalSize > 0) {
              const formattedSize = formatFileSize(totalSize);
              return `${runningText}: ${Math.floor(progress * 100)}%, ${formattedSize}`;
            }
            const firstUnstarted = info2.pipeline.find((w) => {
              if (info2.pipelineResults[w.workerId]) return false;
              const task = currentTasks2[w.workerId];
              if (!task || !task.progress) {
                return true;
              }
            });
            if (firstUnstarted) {
              return store_get($$store_subs ??= {}, "$t", t)(`queue.state.starting.${firstUnstarted.worker}`);
            }
            return runningText;
          }
          case "done":
            return formatFileSize(info2.resultFile?.size);
          case "error":
            return !retrying2 ? store_get($$store_subs ??= {}, "$t", t)(`error.${info2.errorCode}`) : store_get($$store_subs ??= {}, "$t", t)("queue.state.retrying");
          case "waiting":
            return store_get($$store_subs ??= {}, "$t", t)("queue.state.waiting");
        }
      };
      const getWorkerProgress = (item, workerId) => {
        if (item.state === "running" && item.pipelineResults[workerId]) {
          return 100;
        }
        const workerIndex = item.pipeline.findIndex((w) => w.workerId === workerId);
        if (workerIndex === -1) {
          return;
        }
        const worker = item.pipeline[workerIndex];
        const task = store_get($$store_subs ??= {}, "$currentTasks", currentTasks)[worker.workerId];
        if (task?.progress?.percentage) {
          return Math.max(0, Math.min(100, task.progress.percentage));
        }
      };
      let statusText = derived$1(() => generateStatusText({
        info,
        retrying,
        currentTasks: store_get($$store_subs ??= {}, "$currentTasks", currentTasks)
      }));
      const MediaTypeIcon = derived$1(() => itemIcons[info.mediaType]);
      $$renderer2.push(`<div${attr_class("processing-item svelte-1t14205", void 0, {
        "queue-hidden": !store_get($$store_subs ??= {}, "$queueVisible", queueVisible)
      })} role="listitem"${attr("tabindex", store_get($$store_subs ??= {}, "$queueVisible", queueVisible) ? 0 : -1)}>`);
      push_element($$renderer2, "div", 102, 0);
      $$renderer2.push(`<div class="processing-info svelte-1t14205">`);
      push_element($$renderer2, "div", 108, 4);
      $$renderer2.push(`<div class="file-title svelte-1t14205">`);
      push_element($$renderer2, "div", 109, 8);
      $$renderer2.push(`<div class="processing-type svelte-1t14205">`);
      push_element($$renderer2, "div", 110, 12);
      if (MediaTypeIcon()) {
        $$renderer2.push("<!--[-->");
        MediaTypeIcon()($$renderer2, {});
        $$renderer2.push("<!--]-->");
      } else {
        $$renderer2.push("<!--[!-->");
        $$renderer2.push("<!--]-->");
      }
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(` <span class="filename svelte-1t14205">`);
      push_element($$renderer2, "span", 113, 12);
      $$renderer2.push(`${escape_html(info.filename)}</span>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(` `);
      if (info.state === "running") {
        $$renderer2.push(`<!--[0--><div class="progress-holder svelte-1t14205">`);
        push_element($$renderer2, "div", 119, 12);
        $$renderer2.push(`<!--[-->`);
        const each_array = ensure_array_like(info.pipeline);
        for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
          let task = each_array[$$index];
          ProgressBar($$renderer2, {
            percentage: getWorkerProgress(info, task.workerId) || 0,
            workerId: task.workerId,
            pipelineResults: info.pipelineResults
          });
        }
        $$renderer2.push(`<!--]--></div>`);
        pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> <div${attr_class(`file-status ${stringify(info.state)}`, "svelte-1t14205", { "retrying": retrying })}>`);
      push_element($$renderer2, "div", 130, 8);
      $$renderer2.push(`<div class="status-icon svelte-1t14205">`);
      push_element($$renderer2, "div", 131, 12);
      if (info.state === "done") {
        $$renderer2.push("<!--[0-->");
        Check($$renderer2, {});
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (info.state === "error" && !retrying) {
        $$renderer2.push("<!--[0-->");
        Exclamation_circle($$renderer2, {});
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (info.state === "running" || retrying) {
        $$renderer2.push(`<!--[0--><div class="status-spinner svelte-1t14205">`);
        push_element($$renderer2, "div", 139, 20);
        Loader_2($$renderer2, {});
        $$renderer2.push(`<!----></div>`);
        pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      pop_element();
      $$renderer2.push(` <div class="status-text svelte-1t14205">`);
      push_element($$renderer2, "div", 145, 12);
      $$renderer2.push(`${escape_html(statusText())}</div>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(` <div class="file-actions svelte-1t14205">`);
      push_element($$renderer2, "div", 151, 4);
      if (info.state === "done" && info.resultFile) {
        $$renderer2.push(`<!--[0--><button${attr_class("button action-button svelte-1t14205", void 0, { "downloading": downloading })}${attr("aria-label", store_get($$store_subs ??= {}, "$t", t)("button.download"))}${attr("disabled", downloading, true)}>`);
        push_element($$renderer2, "button", 153, 12);
        {
          $$renderer2.push("<!--[0-->");
          Download($$renderer2, {});
        }
        $$renderer2.push(`<!--]--></button>`);
        pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      {
        $$renderer2.push(`<!--[0--><button class="button action-button svelte-1t14205"${attr("aria-label", store_get($$store_subs ??= {}, "$t", t)(`button.${info.state === "done" ? "delete" : "remove"}`))}${attr("disabled", downloading, true)}>`);
        push_element($$renderer2, "button", 169, 12);
        X($$renderer2, {});
        $$renderer2.push(`<!----></button>`);
        pop_element();
      }
      $$renderer2.push(`<!--]--></div>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      if ($$store_subs) unsubscribe_stores($$store_subs);
    },
    ProcessingQueueItem
  );
}
ProcessingQueueItem.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
ProcessingQueueStub[FILENAME] = "src/components/queue/ProcessingQueueStub.svelte";
function ProcessingQueueStub($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      $$renderer2.push(`<div class="queue-stub svelte-peasku">`);
      push_element($$renderer2, "div", 6, 0);
      Mascot($$renderer2, { mood: "think" });
      $$renderer2.push(`<!----> <span class="subtext stub-text svelte-peasku">`);
      push_element($$renderer2, "span", 8, 4);
      $$renderer2.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("queue.stub", {
        value: store_get($$store_subs ??= {}, "$t", t)("queue.stub")
      }))}</span>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      if ($$store_subs) unsubscribe_stores($$store_subs);
    },
    ProcessingQueueStub
  );
}
ProcessingQueueStub.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
ProcessingQueue[FILENAME] = "src/components/queue/ProcessingQueue.svelte";
function ProcessingQueue($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      const popoverAction = () => {
        store_set(queueVisible, !store_get($$store_subs ??= {}, "$queueVisible", queueVisible));
      };
      let queue$1 = derived$1(() => Object.entries(store_get($$store_subs ??= {}, "$readableQueue", queue)));
      let totalProgress = derived$1(() => queue$1().length ? queue$1().map(([, item]) => getProgress(item, store_get($$store_subs ??= {}, "$currentTasks", currentTasks)) * 100).reduce((a, b) => a + b) / (100 * queue$1().length) : 0);
      let indeterminate = derived$1(() => queue$1().length > 0 && totalProgress() === 0);
      $$renderer2.push(`<div id="processing-queue" class="svelte-1hwji36">`);
      push_element($$renderer2, "div", 36, 0);
      ProcessingStatus($$renderer2, {
        progress: totalProgress() * 100,
        indeterminate: indeterminate(),
        expandAction: popoverAction
      });
      $$renderer2.push(`<!----> `);
      PopoverContainer($$renderer2, {
        id: "processing-popover",
        expanded: store_get($$store_subs ??= {}, "$queueVisible", queueVisible),
        expandStart: "right",
        children: prevent_snippet_stringification(($$renderer3) => {
          $$renderer3.push(`<div id="processing-header" class="svelte-1hwji36">`);
          push_element($$renderer3, "div", 48, 8);
          $$renderer3.push(`<div class="header-top svelte-1hwji36">`);
          push_element($$renderer3, "div", 49, 12);
          SectionHeading($$renderer3, {
            title: store_get($$store_subs ??= {}, "$t", t)("queue.title"),
            sectionId: "queue",
            beta: true,
            nolink: true
          });
          $$renderer3.push(`<!----> <div class="header-buttons svelte-1hwji36">`);
          push_element($$renderer3, "div", 56, 16);
          if (queue$1().length) {
            $$renderer3.push(`<!--[0--><button class="clear-button svelte-1hwji36"${attr("tabindex", !store_get($$store_subs ??= {}, "$queueVisible", queueVisible) ? -1 : void 0)}>`);
            push_element($$renderer3, "button", 58, 24);
            X($$renderer3, {});
            $$renderer3.push(`<!----> ${escape_html(store_get($$store_subs ??= {}, "$t", t)("button.clear"))}</button>`);
            pop_element();
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--></div>`);
          pop_element();
          $$renderer3.push(`</div>`);
          pop_element();
          $$renderer3.push(`</div>`);
          pop_element();
          $$renderer3.push(` <div id="processing-list" role="list" aria-labelledby="queue-title" class="svelte-1hwji36">`);
          push_element($$renderer3, "div", 71, 8);
          $$renderer3.push(`<!--[-->`);
          const each_array = ensure_array_like(queue$1());
          for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
            let [id, item] = each_array[$$index];
            ProcessingQueueItem($$renderer3, { id, info: item });
          }
          $$renderer3.push(`<!--]--> `);
          if (queue$1().length === 0) {
            $$renderer3.push("<!--[0-->");
            ProcessingQueueStub($$renderer3);
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--></div>`);
          pop_element();
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----></div>`);
      pop_element();
      if ($$store_subs) unsubscribe_stores($$store_subs);
    },
    ProcessingQueue
  );
}
ProcessingQueue.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
_layout[FILENAME] = "src/routes/+layout.svelte";
function _layout($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      let reduceMotion, reduceTransparency;
      reduceMotion = store_get($$store_subs ??= {}, "$settings", settings).accessibility.reduceMotion || device.prefers.reducedMotion;
      reduceTransparency = store_get($$store_subs ??= {}, "$settings", settings).accessibility.reduceTransparency || device.prefers.reducedTransparency;
      head("12qhfyh", $$renderer2, ($$renderer3) => {
        $$renderer3.push(`<meta name="description"${attr("content", store_get($$store_subs ??= {}, "$t", t)("general.embed.description"))}/>`);
        push_element($$renderer3, "meta", 33, 4);
        pop_element();
        $$renderer3.push(` <meta property="og:description"${attr("content", store_get($$store_subs ??= {}, "$t", t)("general.embed.description"))}/>`);
        push_element($$renderer3, "meta", 34, 4);
        pop_element();
        $$renderer3.push(` `);
        {
          $$renderer3.push(`<!--[0--><meta property="og:url"${attr("content", `https://${stringify(variables.HOST)}${stringify(store_get($$store_subs ??= {}, "$page", page).url.pathname)}`)}/>`);
          push_element($$renderer3, "meta", 37, 8);
          pop_element();
        }
        $$renderer3.push(`<!--]--> `);
        {
          $$renderer3.push(`<!--[-1--><meta name="theme-color"${attr("content", statusBarColors.desktop[store_get($$store_subs ??= {}, "$currentTheme", currentTheme)])}/>`);
          push_element($$renderer3, "meta", 49, 8);
          pop_element();
        }
        $$renderer3.push(`<!--]-->`);
      });
      $$renderer2.push(`<div style="display: contents"${attr("data-theme", void 0)}${attr("lang", store_get($$store_subs ??= {}, "$locale", locale))}>`);
      push_element($$renderer2, "div", 56, 0);
      $$renderer2.push(`<div id="w8n-app"${attr("data-chrome", device.browser.chrome)}${attr("data-iphone", device.is.iPhone)}${attr("data-mobile", device.is.mobile)}${attr("data-reduce-motion", reduceMotion)}${attr("data-reduce-transparency", reduceTransparency)}${attr_class("svelte-12qhfyh", void 0, { "loaded": browser })}>`);
      push_element($$renderer2, "div", 61, 4);
      {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      DialogHolder($$renderer2);
      $$renderer2.push(`<!----> `);
      Sidebar($$renderer2);
      $$renderer2.push(`<!----> `);
      ProcessingQueue($$renderer2);
      $$renderer2.push(`<!----> <div id="content" class="svelte-12qhfyh">`);
      push_element($$renderer2, "div", 76, 8);
      $$renderer2.push(`<!--[-->`);
      slot($$renderer2, $$props, "default", {});
      $$renderer2.push(`<!--]--></div>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      if ($$store_subs) unsubscribe_stores($$store_subs);
    },
    _layout
  );
}
_layout.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  _layout as default
};
