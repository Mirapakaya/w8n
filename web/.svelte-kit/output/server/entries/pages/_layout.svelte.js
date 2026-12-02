import { s as store_get, a as attr, b as stringify, c as attr_class, e as escape_html, u as unsubscribe_stores, d as bind_props, f as sanitize_props, g as spread_props, p as prevent_snippet_stringification, h as slot, i as head, j as clsx, k as ensure_array_like, l as derived$1, m as attr_style, n as store_set } from "../../chunks/index2.js";
import { p as push_element, a as pop_element, I as Icon } from "../../chunks/Icon.js";
import { p as page, u as updated } from "../../chunks/stores.js";
import "../../chunks/client.js";
import { v as variables } from "../../chunks/env.js";
import { l as locale } from "../../chunks/locale.js";
import { s as settings, d as device, a as app } from "../../chunks/settings.js";
import { t } from "../../chunks/translations.js";
import { F as FILENAME } from "../../chunks/constants.js";
import { h as hapticError, P as Plus, a as hapticConfirm, L as Loader_2, b as PopoverContainer, t as turnstileEnabled, c as turnstileCreated } from "../../chunks/loader-2.js";
import { r as readable, d as derived } from "../../chunks/index.js";
import "clsx";
import { f as fallback } from "../../chunks/utils2.js";
import { R as Repeat, I as Info_circle } from "../../chunks/info-circle.js";
import { C as Comet } from "../../chunks/comet.js";
import { d as dialogs } from "../../chunks/dialogs.js";
import { M as Meowbalt } from "../../chunks/Meowbalt.js";
import { o as onDestroy } from "../../chunks/index-server.js";
import { S as Skeleton } from "../../chunks/Skeleton.js";
import { M as Movie, a as Music } from "../../chunks/music.js";
import { P as Photo, S as Share_2 } from "../../chunks/share-2.js";
import { o as openFile, a as openURL, s as shareFile, b as shareURL, c as copyURL } from "../../chunks/download.js";
import { F as File_download } from "../../chunks/file-download.js";
import { C as CopyIcon, a as Check } from "../../chunks/CopyIcon.js";
import { q as queueVisible, g as getProgress } from "../../chunks/queue.js";
import { c as currentTasks, f as formatFileSize, q as queue } from "../../chunks/queue2.js";
import { S as SectionHeading } from "../../chunks/SectionHeading.js";
import { X } from "../../chunks/x.js";
const browser = false;
const defaultNavPage = (page2) => {
  switch (page2) {
    case "settings":
      return "/settings/appearance";
    case "about":
      return "/about/general";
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
  mobile: {
    dark: "#000000",
    light: "#ffffff"
  },
  desktop: {
    dark: "#131313",
    light: "#f4f4f4"
  }
};
Cobalt[FILENAME] = "src/components/icons/Cobalt.svelte";
function Cobalt($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      $$renderer2.push(`<svg width="24" height="16" viewBox="0 0 24 16" fill="none" xmlns="http://www.w3.org/2000/svg">`);
      push_element($$renderer2, "svg", 1, 0);
      $$renderer2.push(`<path d="M0 15.6363L0 12.8594L9.47552 8.293L0 3.14038L0 0.363525L12.8575 7.4908V9.21862L0 15.6363Z" fill="white">`);
      push_element($$renderer2, "path", 2, 4);
      $$renderer2.push(`</path>`);
      pop_element();
      $$renderer2.push(`<path d="M11.1425 15.6363V12.8594L20.6181 8.293L11.1425 3.14038V0.363525L24 7.4908V9.21862L11.1425 15.6363Z" fill="white">`);
      push_element($$renderer2, "path", 3, 4);
      $$renderer2.push(`</path>`);
      pop_element();
      $$renderer2.push(`</svg>`);
      pop_element();
    },
    Cobalt
  );
}
Cobalt.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
CobaltLogo[FILENAME] = "src/components/sidebar/CobaltLogo.svelte";
function CobaltLogo($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      $$renderer2.push(`<div id="cobalt-logo" class="svelte-jcpmqb">`);
      push_element($$renderer2, "div", 5, 0);
      Cobalt($$renderer2);
      $$renderer2.push(`<!----></div>`);
      pop_element();
    },
    CobaltLogo
  );
}
CobaltLogo.render = function() {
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
      push_element($$renderer2, "a", 26, 0);
      if (beta) {
        $$renderer2.push(`<!--[0--><div class="beta-sign svelte-y3bn2e"${attr("aria-label", store_get($$store_subs ??= {}, "$t", t)("general.beta"))}>`);
        push_element($$renderer2, "div", 37, 8);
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
      push_element($$renderer2, "span", 41, 4);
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
Heart[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/heart.svelte";
function Heart($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        [
          "path",
          {
            "d": "M19.5 12.572l-7.5 7.428l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.572"
          }
        ]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "heart" },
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
    Heart
  );
}
Heart.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Sidebar[FILENAME] = "src/components/sidebar/Sidebar.svelte";
function Sidebar($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      let settingsLink = defaultNavPage("settings");
      let aboutLink = defaultNavPage("about");
      settingsLink = defaultNavPage("settings"), aboutLink = defaultNavPage("about");
      $$renderer2.push(`<nav id="sidebar"${attr("aria-label", store_get($$store_subs ??= {}, "$t", t)("a11y.tabs.tab_panel"))} class="svelte-l14y5r">`);
      push_element($$renderer2, "nav", 22, 0);
      CobaltLogo($$renderer2);
      $$renderer2.push(`<!----> <div id="sidebar-tabs" role="tablist" class="svelte-l14y5r">`);
      push_element($$renderer2, "div", 24, 4);
      $$renderer2.push(`<div id="sidebar-actions" class="sidebar-inner-container svelte-l14y5r">`);
      push_element($$renderer2, "div", 25, 8);
      SidebarTab($$renderer2, { name: "save", path: "/", icon: Download });
      $$renderer2.push(`<!----> `);
      if (!store_get($$store_subs ??= {}, "$settings", settings).appearance.hideRemuxTab) {
        $$renderer2.push("<!--[0-->");
        SidebarTab($$renderer2, { name: "remux", path: "/remux", icon: Repeat, beta: true });
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      pop_element();
      $$renderer2.push(` <div id="sidebar-info" class="sidebar-inner-container svelte-l14y5r">`);
      push_element($$renderer2, "div", 31, 8);
      SidebarTab($$renderer2, { name: "settings", path: settingsLink, icon: Settings });
      $$renderer2.push(`<!----> `);
      SidebarTab($$renderer2, { name: "donate", path: "/donate", icon: Heart });
      $$renderer2.push(`<!----> `);
      SidebarTab($$renderer2, { name: "updates", path: "/updates", icon: Comet });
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
Turnstile[FILENAME] = "src/components/misc/Turnstile.svelte";
function Turnstile($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      head("45ml8x", $$renderer2, ($$renderer3) => {
        $$renderer3.push(`<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" defer=""><\/script>`);
        $$renderer3.push(`<!---->`);
      });
      $$renderer2.push(`<div id="turnstile-container" class="svelte-45ml8x">`);
      push_element($$renderer2, "div", 47, 0);
      $$renderer2.push(`<div id="turnstile-widget">`);
      push_element($$renderer2, "div", 48, 4);
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
    },
    Turnstile
  );
}
Turnstile.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
CobaltSticker[FILENAME] = "src/components/icons/CobaltSticker.svelte";
function CobaltSticker($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      $$renderer2.push(`<svg width="236" height="70" viewBox="0 0 236 70" fill="none" xmlns="http://www.w3.org/2000/svg">`);
      push_element($$renderer2, "svg", 1, 0);
      $$renderer2.push(`<rect width="235.5" height="70" rx="35" fill="black">`);
      push_element($$renderer2, "rect", 2, 0);
      $$renderer2.push(`</rect>`);
      pop_element();
      $$renderer2.push(`<path d="M35 47.5683V42.9981L50.7927 35.4827L35 27.0024V22.4321L56.4293 34.1624V37.0061L35 47.5683Z" fill="white">`);
      push_element($$renderer2, "path", 3, 0);
      $$renderer2.push(`</path>`);
      pop_element();
      $$renderer2.push(`<path d="M53.5713 47.5683V42.9981L69.3639 35.4827L53.5713 27.0024V22.4321L75.0006 34.1624V37.0061L53.5713 47.5683Z" fill="white">`);
      push_element($$renderer2, "path", 4, 0);
      $$renderer2.push(`</path>`);
      pop_element();
      $$renderer2.push(`<path d="M102.105 45.86C100.945 45.86 99.9052 45.67 98.9852 45.29C98.0852 44.91 97.3152 44.37 96.6752 43.67C96.0552 42.97 95.5752 42.12 95.2352 41.12C94.9152 40.12 94.7552 39 94.7552 37.76C94.7552 36.52 94.9152 35.4 95.2352 34.4C95.5752 33.4 96.0552 32.55 96.6752 31.85C97.3152 31.15 98.0852 30.61 98.9852 30.23C99.9052 29.85 100.935 29.66 102.075 29.66C103.675 29.66 104.955 30 105.915 30.68C106.895 31.36 107.625 32.24 108.105 33.32L105.555 34.7C105.275 33.98 104.845 33.41 104.265 32.99C103.705 32.57 102.975 32.36 102.075 32.36C100.835 32.36 99.8752 32.74 99.1952 33.5C98.5152 34.24 98.1752 35.23 98.1752 36.47V39.05C98.1752 40.27 98.5152 41.26 99.1952 42.02C99.8752 42.78 100.855 43.16 102.135 43.16C103.095 43.16 103.875 42.94 104.475 42.5C105.095 42.06 105.585 41.46 105.945 40.7L108.345 42.17C107.845 43.25 107.085 44.14 106.065 44.84C105.045 45.52 103.725 45.86 102.105 45.86ZM119.523 45.86C118.383 45.86 117.353 45.67 116.433 45.29C115.533 44.91 114.763 44.37 114.123 43.67C113.503 42.97 113.023 42.12 112.683 41.12C112.343 40.12 112.173 39 112.173 37.76C112.173 36.52 112.343 35.4 112.683 34.4C113.023 33.4 113.503 32.55 114.123 31.85C114.763 31.15 115.533 30.61 116.433 30.23C117.353 29.85 118.383 29.66 119.523 29.66C120.663 29.66 121.683 29.85 122.583 30.23C123.503 30.61 124.273 31.15 124.893 31.85C125.533 32.55 126.023 33.4 126.363 34.4C126.703 35.4 126.873 36.52 126.873 37.76C126.873 39 126.703 40.12 126.363 41.12C126.023 42.12 125.533 42.97 124.893 43.67C124.273 44.37 123.503 44.91 122.583 45.29C121.683 45.67 120.663 45.86 119.523 45.86ZM119.523 43.28C120.723 43.28 121.673 42.92 122.373 42.2C123.093 41.46 123.453 40.37 123.453 38.93V36.59C123.453 35.15 123.093 34.07 122.373 33.35C121.673 32.61 120.723 32.24 119.523 32.24C118.323 32.24 117.363 32.61 116.643 33.35C115.943 34.07 115.593 35.15 115.593 36.59V38.93C115.593 40.37 115.943 41.46 116.643 42.2C117.363 42.92 118.323 43.28 119.523 43.28ZM130.882 23.3H134.152V32.66H134.332C134.792 31.72 135.402 30.99 136.162 30.47C136.922 29.93 137.872 29.66 139.012 29.66C140.832 29.66 142.282 30.34 143.362 31.7C144.442 33.06 144.982 35.08 144.982 37.76C144.982 40.44 144.442 42.46 143.362 43.82C142.282 45.18 140.832 45.86 139.012 45.86C137.872 45.86 136.922 45.6 136.162 45.08C135.402 44.54 134.792 43.8 134.332 42.86H134.152V45.5H130.882V23.3ZM137.662 43.19C138.902 43.19 139.852 42.81 140.512 42.05C141.192 41.29 141.532 40.28 141.532 39.02V36.5C141.532 35.24 141.192 34.23 140.512 33.47C139.852 32.71 138.902 32.33 137.662 32.33C137.182 32.33 136.732 32.39 136.312 32.51C135.892 32.63 135.522 32.81 135.202 33.05C134.882 33.29 134.622 33.59 134.422 33.95C134.242 34.29 134.152 34.7 134.152 35.18V40.34C134.152 40.82 134.242 41.24 134.422 41.6C134.622 41.94 134.882 42.23 135.202 42.47C135.522 42.71 135.892 42.89 136.312 43.01C136.732 43.13 137.182 43.19 137.662 43.19ZM161.26 45.5C160.32 45.5 159.61 45.26 159.13 44.78C158.67 44.3 158.39 43.67 158.29 42.89H158.14C157.84 43.83 157.29 44.56 156.49 45.08C155.71 45.6 154.71 45.86 153.49 45.86C151.91 45.86 150.65 45.45 149.71 44.63C148.77 43.79 148.3 42.64 148.3 41.18C148.3 39.68 148.85 38.54 149.95 37.76C151.07 36.96 152.78 36.56 155.08 36.56H158.05V35.36C158.05 33.26 156.94 32.21 154.72 32.21C153.72 32.21 152.91 32.41 152.29 32.81C151.67 33.19 151.15 33.7 150.73 34.34L148.78 32.75C149.22 31.91 149.96 31.19 151 30.59C152.04 29.97 153.38 29.66 155.02 29.66C156.98 29.66 158.52 30.13 159.64 31.07C160.76 32.01 161.32 33.37 161.32 35.15V42.92H163.27V45.5H161.26ZM154.42 43.46C155.48 43.46 156.35 43.22 157.03 42.74C157.71 42.26 158.05 41.64 158.05 40.88V38.63H155.14C152.78 38.63 151.6 39.34 151.6 40.76V41.36C151.6 42.06 151.85 42.59 152.35 42.95C152.85 43.29 153.54 43.46 154.42 43.46ZM166.738 42.86H171.868V25.94H166.738V23.3H175.138V42.86H180.268V45.5H166.738V42.86ZM192.407 45.5C191.047 45.5 190.047 45.14 189.407 44.42C188.767 43.68 188.447 42.73 188.447 41.57V32.66H183.677V30.02H187.067C187.647 30.02 188.057 29.91 188.297 29.69C188.537 29.45 188.657 29.03 188.657 28.43V24.56H191.717V30.02H198.317V32.66H191.717V42.86H198.317V45.5H192.407Z" fill="white">`);
      push_element($$renderer2, "path", 5, 0);
      $$renderer2.push(`</path>`);
      pop_element();
      $$renderer2.push(`</svg>`);
      pop_element();
    },
    CobaltSticker
  );
}
CobaltSticker.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
NotchSticker[FILENAME] = "src/components/misc/NotchSticker.svelte";
function NotchSticker($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let safeAreaTop, safeAreaBottom, state;
      const islandValues = [
        53,
        // 16 pro max: larger text
        59,
        // regular & plus: default
        48,
        // regular: larger text
        49,
        // 16: larger text
        51,
        // plus only: larger text
        62
        // 16: regular
      ];
      const xNotch = [44];
      safeAreaTop = 0;
      safeAreaBottom = 0;
      state = "hidden";
      if (safeAreaTop > 20) {
        state = "notch";
        if (islandValues.includes(safeAreaTop)) {
          state = "island";
        }
        if (xNotch.includes(safeAreaTop)) {
          state = "notch x";
        }
        if (safeAreaTop === 48 && safeAreaBottom === 34) {
          state = "notch";
        }
        if (safeAreaTop === 53 && safeAreaBottom === 29) {
          state = "notch sixteen-pro-max";
        }
      }
      if (state !== "hidden") {
        $$renderer2.push(`<!--[0--><div id="cobalt-notch-sticker" aria-hidden="true"${attr_class(clsx(state), "svelte-1lq86ks")}>`);
        push_element($$renderer2, "div", 53, 4);
        CobaltSticker($$renderer2);
        $$renderer2.push(`<!----></div>`);
        pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]-->`);
    },
    NotchSticker
  );
}
NotchSticker.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
DialogBackdropClose[FILENAME] = "src/components/dialog/DialogBackdropClose.svelte";
function DialogBackdropClose($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let closeFunc = $$props["closeFunc"];
      $$renderer2.push(`<div id="dialog-backdrop-close" aria-hidden="true" class="svelte-1mw9fmf">`);
      push_element($$renderer2, "div", 4, 0);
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
      push_element($$renderer2, "dialog", 31, 0);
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
        push_element($$renderer2, "a", 20, 4);
        $$renderer2.push(`${escape_html(button.text)}</a>`);
        pop_element();
      } else {
        $$renderer2.push(`<!--[-1--><button${attr_class(`button elevated popup-button ${stringify(button.color)}`, "svelte-1203axx", { "color": button.color, "active": button.main })}${attr("disabled", disabled, true)}>`);
        push_element($$renderer2, "button", 29, 4);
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
      push_element($$renderer2, "div", 6, 0);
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
      let meowbalt = fallback($$props["meowbalt"], void 0);
      let icon = fallback($$props["icon"], void 0);
      let title = fallback($$props["title"], "");
      let bodyText = fallback($$props["bodyText"], "");
      let bodySubText = fallback($$props["bodySubText"], "");
      let buttons = fallback($$props["buttons"], void 0);
      let dismissable = fallback($$props["dismissable"], true);
      let leftAligned = fallback($$props["leftAligned"], false);
      let close;
      if (meowbalt === "error") {
        setTimeout(
          () => {
            hapticError();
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
            $$renderer4.push(`<div${attr_class("dialog-body small-dialog svelte-dj4ea0", void 0, { "meowbalt-visible": meowbalt, "align-left": leftAligned })}>`);
            push_element($$renderer4, "div", 25, 4);
            if (meowbalt) {
              $$renderer4.push(`<!--[0--><div class="meowbalt-container svelte-dj4ea0">`);
              push_element($$renderer4, "div", 31, 12);
              Meowbalt($$renderer4, { emotion: meowbalt, forceLoaded: id === "nojs-dialog" });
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
        meowbalt,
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
      push_element($$renderer2, "button", 30, 0);
      $$renderer2.push(`<div class="picker-type svelte-1ihjwzg">`);
      push_element($$renderer2, "div", 41, 4);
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
      push_element($$renderer2, "img", 51, 4);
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
      if (device.is.iOS) {
        dialogDescription += "ios";
      } else if (device.is.mobile) {
        dialogDescription += "phone";
      } else {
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
            push_element($$renderer4, "div", 25, 4);
            $$renderer4.push(`<div class="popup-header svelte-anet33">`);
            push_element($$renderer4, "div", 29, 8);
            $$renderer4.push(`<div class="popup-title-container svelte-anet33">`);
            push_element($$renderer4, "div", 30, 12);
            Box_multiple($$renderer4, {});
            $$renderer4.push(`<!----> <h2 class="popup-title svelte-anet33" tabindex="-1">`);
            push_element($$renderer4, "h2", 32, 16);
            $$renderer4.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("dialog.picker.title"))}</h2>`);
            pop_element();
            $$renderer4.push(`</div>`);
            pop_element();
            $$renderer4.push(` <div class="subtext popup-description svelte-anet33">`);
            push_element($$renderer4, "div", 36, 12);
            $$renderer4.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)(dialogDescription))}</div>`);
            pop_element();
            $$renderer4.push(`</div>`);
            pop_element();
            $$renderer4.push(` <div class="picker-body svelte-anet33">`);
            push_element($$renderer4, "div", 40, 8);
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
SavingTutorial[FILENAME] = "src/components/dialog/SavingTutorial.svelte";
function SavingTutorial($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      let tutorialExpanded = false;
      $$renderer2.push(`<div id="saving-tutorial"${attr_class("svelte-aktdr1", void 0, { "expanded": tutorialExpanded })}>`);
      push_element($$renderer2, "div", 9, 0);
      $$renderer2.push(`<button id="tutorial-button" class="button elevated svelte-aktdr1">`);
      push_element($$renderer2, "button", 10, 4);
      $$renderer2.push(`<div class="expand-icon svelte-aktdr1">`);
      push_element($$renderer2, "div", 17, 8);
      Plus($$renderer2, {});
      $$renderer2.push(`<!----></div>`);
      pop_element();
      $$renderer2.push(` ${escape_html(store_get($$store_subs ??= {}, "$t", t)("save.tutorial.title"))}</button>`);
      pop_element();
      $$renderer2.push(` `);
      {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      pop_element();
      if ($$store_subs) unsubscribe_stores($$store_subs);
    },
    SavingTutorial
  );
}
SavingTutorial.render = function() {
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
      push_element($$renderer2, "button", 10, 0);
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
            $$renderer4.push(`<div class="meowbalt-container svelte-z622zf">`);
            push_element($$renderer4, "div", 31, 8);
            Meowbalt($$renderer4, { emotion: "question" });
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
            if (device.supports.directDownload && !(device.is.iOS && urlType === "redirect")) {
              $$renderer4.push("<!--[0-->");
              VerticalActionButton($$renderer4, {
                id: "save-download",
                fill: true,
                elevated: true,
                click: () => {
                  if (file) {
                    return openFile(file);
                  } else if (url) {
                    return openURL(url, true);
                  }
                },
                children: prevent_snippet_stringification(($$renderer5) => {
                  Download($$renderer5, {});
                  $$renderer5.push(`<!----> ${escape_html(store_get($$store_subs ??= {}, "$t", t)("button.download"))}`);
                }),
                $$slots: { default: true }
              });
            } else {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]--> `);
            if (device.supports.share) {
              $$renderer4.push("<!--[0-->");
              VerticalActionButton($$renderer4, {
                id: "save-share",
                fill: true,
                elevated: true,
                click: async () => {
                  if (file) {
                    return await shareFile(file);
                  } else if (url) {
                    return await shareURL(url);
                  }
                },
                children: prevent_snippet_stringification(($$renderer5) => {
                  Share_2($$renderer5, {});
                  $$renderer5.push(`<!----> ${escape_html(store_get($$store_subs ??= {}, "$t", t)("button.share"))}`);
                }),
                $$slots: { default: true }
              });
            } else {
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
                    hapticConfirm();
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
            if (device.is.iOS) {
              $$renderer4.push("<!--[0-->");
              SavingTutorial($$renderer4);
            } else {
              $$renderer4.push("<!--[-1-->");
            }
            $$renderer4.push(`<!--]--> `);
            if (bodyText) {
              $$renderer4.push(`<!--[0--><div class="body-text svelte-z622zf">`);
              push_element($$renderer4, "div", 105, 16);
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
        push_element($$renderer2, "noscript", 6, 4);
        $$renderer2.push(`<div id="nojs-ack">`);
        push_element($$renderer2, "div", 7, 8);
        SmallDialog($$renderer2, {
          id: "nojs-dialog",
          meowbalt: "error",
          bodyText: "cobalt uses javascript for api requests and ui interactions, but it's not available in your browser. you can still navigate around cobalt, but most functionality won't work.",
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
        push_element($$renderer2, "div", 24, 12);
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
      push_element($$renderer2, "div", 13, 0);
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
      push_element($$renderer2, "div", 24, 4);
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
      push_element($$renderer2, "button", 13, 0);
      $$renderer2.push(`<svg id="progress-ring"${attr_class("svelte-d3zafj", void 0, {
        "indeterminate": indeterminate,
        "progressive": progress > 0 && !indeterminate
      })}>`);
      push_element($$renderer2, "svg", 20, 4);
      $$renderer2.push(`<circle cx="19" cy="19" r="16" fill="none"${attr("stroke-dasharray", indeterminate ? indeterminateStroke : progressStroke())} class="svelte-d3zafj">`);
      push_element($$renderer2, "circle", 25, 8);
      $$renderer2.push(`</circle>`);
      pop_element();
      $$renderer2.push(`</svg>`);
      pop_element();
      $$renderer2.push(` <div class="icon-holder svelte-d3zafj">`);
      push_element($$renderer2, "div", 35, 4);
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
      push_element($$renderer2, "div", 5, 0);
      if (percentage) {
        $$renderer2.push(`<!--[0--><div class="progress svelte-hdujsc"${attr_style(`width: ${stringify(Math.min(100, percentage))}%`)}>`);
        push_element($$renderer2, "div", 7, 8);
        $$renderer2.push(`</div>`);
        pop_element();
      } else if (pipelineResults[workerId]) {
        $$renderer2.push(`<!--[1--><div class="progress svelte-hdujsc" style="width: 100%">`);
        push_element($$renderer2, "div", 12, 8);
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
Reload[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/reload.svelte";
function Reload($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        [
          "path",
          {
            "d": "M19.933 13.041a8 8 0 1 1 -9.925 -8.788c3.899 -1 7.935 1.007 9.425 4.747"
          }
        ],
        ["path", { "d": "M20 4v5h-5" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "reload" },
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
    Reload
  );
}
Reload.render = function() {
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
          case "running":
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
      push_element($$renderer2, "div", 127, 0);
      $$renderer2.push(`<div class="processing-info svelte-1t14205">`);
      push_element($$renderer2, "div", 133, 4);
      $$renderer2.push(`<div class="file-title svelte-1t14205">`);
      push_element($$renderer2, "div", 134, 8);
      $$renderer2.push(`<div class="processing-type svelte-1t14205">`);
      push_element($$renderer2, "div", 135, 12);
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
      push_element($$renderer2, "span", 138, 12);
      $$renderer2.push(`${escape_html(info.filename)}</span>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(` `);
      if (info.state === "running") {
        $$renderer2.push(`<!--[0--><div class="progress-holder svelte-1t14205">`);
        push_element($$renderer2, "div", 144, 12);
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
      push_element($$renderer2, "div", 155, 8);
      $$renderer2.push(`<div class="status-icon svelte-1t14205">`);
      push_element($$renderer2, "div", 156, 12);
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
        push_element($$renderer2, "div", 164, 20);
        Loader_2($$renderer2, {});
        $$renderer2.push(`<!----></div>`);
        pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      pop_element();
      $$renderer2.push(` <div class="status-text svelte-1t14205">`);
      push_element($$renderer2, "div", 170, 12);
      $$renderer2.push(`${escape_html(statusText())}</div>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(` <div class="file-actions svelte-1t14205">`);
      push_element($$renderer2, "div", 176, 4);
      if (info.state === "done" && info.resultFile) {
        $$renderer2.push(`<!--[0--><button${attr_class("button action-button svelte-1t14205", void 0, { "downloading": downloading })}${attr("aria-label", store_get($$store_subs ??= {}, "$t", t)("button.download"))}${attr("disabled", downloading, true)}>`);
        push_element($$renderer2, "button", 178, 12);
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
        $$renderer2.push("<!--[0-->");
        if (info.state === "error" && info?.canRetry) {
          $$renderer2.push(`<!--[0--><button class="button action-button svelte-1t14205"${attr("aria-label", store_get($$store_subs ??= {}, "$t", t)("button.retry"))}>`);
          push_element($$renderer2, "button", 195, 16);
          Reload($$renderer2, {});
          $$renderer2.push(`<!----></button>`);
          pop_element();
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--> <button class="button action-button svelte-1t14205"${attr("aria-label", store_get($$store_subs ??= {}, "$t", t)(`button.${info.state === "done" ? "delete" : "remove"}`))}${attr("disabled", downloading, true)}>`);
        push_element($$renderer2, "button", 203, 12);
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
      push_element($$renderer2, "div", 5, 0);
      Meowbalt($$renderer2, { emotion: "think" });
      $$renderer2.push(`<!----> <span class="subtext stub-text svelte-peasku">`);
      push_element($$renderer2, "span", 7, 4);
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
      push_element($$renderer2, "div", 35, 0);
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
          push_element($$renderer3, "div", 47, 8);
          $$renderer3.push(`<div class="header-top svelte-1hwji36">`);
          push_element($$renderer3, "div", 48, 12);
          SectionHeading($$renderer3, {
            title: store_get($$store_subs ??= {}, "$t", t)("queue.title"),
            sectionId: "queue",
            beta: true,
            nolink: true
          });
          $$renderer3.push(`<!----> <div class="header-buttons svelte-1hwji36">`);
          push_element($$renderer3, "div", 55, 16);
          if (queue$1().length) {
            $$renderer3.push(`<!--[0--><button class="clear-button svelte-1hwji36"${attr("tabindex", !store_get($$store_subs ??= {}, "$queueVisible", queueVisible) ? -1 : void 0)}>`);
            push_element($$renderer3, "button", 57, 24);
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
          push_element($$renderer3, "div", 70, 8);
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
UpdateNotification[FILENAME] = "src/components/misc/UpdateNotification.svelte";
function UpdateNotification($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      $$renderer2.push(`<div id="update-notification" role="alert" aria-atomic="true" class="svelte-16pt8z3">`);
      push_element($$renderer2, "div", 12, 0);
      $$renderer2.push(`<button${attr_class("button update-button svelte-16pt8z3", void 0, { "visible": false })}>`);
      push_element($$renderer2, "button", 13, 4);
      $$renderer2.push(`<div class="update-icon svelte-16pt8z3">`);
      push_element($$renderer2, "div", 21, 8);
      Comet($$renderer2, {});
      $$renderer2.push(`<!----></div>`);
      pop_element();
      $$renderer2.push(` <div class="update-text svelte-16pt8z3">`);
      push_element($$renderer2, "div", 24, 8);
      $$renderer2.push(`<div>`);
      push_element($$renderer2, "div", 25, 12);
      $$renderer2.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("notification.update.title"))}</div>`);
      pop_element();
      $$renderer2.push(` <div class="subtext svelte-16pt8z3">`);
      push_element($$renderer2, "div", 26, 12);
      $$renderer2.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("notification.update.subtext"))}</div>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(`</button>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      if ($$store_subs) unsubscribe_stores($$store_subs);
    },
    UpdateNotification
  );
}
UpdateNotification.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
_layout[FILENAME] = "src/routes/+layout.svelte";
function _layout($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      let reduceMotion, reduceTransparency, preloadAssets, plausibleLoaded;
      reduceMotion = store_get($$store_subs ??= {}, "$settings", settings).accessibility.reduceMotion || device.prefers.reducedMotion;
      reduceTransparency = store_get($$store_subs ??= {}, "$settings", settings).accessibility.reduceTransparency || device.prefers.reducedTransparency;
      preloadAssets = false;
      plausibleLoaded = false;
      head("12qhfyh", $$renderer2, ($$renderer3) => {
        $$renderer3.push(`<meta name="description"${attr("content", store_get($$store_subs ??= {}, "$t", t)("general.embed.description"))}/>`);
        push_element($$renderer3, "meta", 46, 4);
        pop_element();
        $$renderer3.push(` <meta property="og:description"${attr("content", store_get($$store_subs ??= {}, "$t", t)("general.embed.description"))}/>`);
        push_element($$renderer3, "meta", 47, 4);
        pop_element();
        $$renderer3.push(` `);
        if (variables.HOST) {
          $$renderer3.push(`<!--[0--><meta property="og:url"${attr("content", `https://${stringify(variables.HOST)}${stringify(store_get($$store_subs ??= {}, "$page", page).url.pathname)}`)}/>`);
          push_element($$renderer3, "meta", 50, 8);
          pop_element();
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--> `);
        if (device.is.mobile) {
          $$renderer3.push(`<!--[0--><meta name="theme-color"${attr("content", statusBarColors.mobile[store_get($$store_subs ??= {}, "$currentTheme", currentTheme)])}/>`);
          push_element($$renderer3, "meta", 57, 8);
          pop_element();
        } else {
          $$renderer3.push(`<!--[-1--><meta name="theme-color"${attr("content", statusBarColors.desktop[store_get($$store_subs ??= {}, "$currentTheme", currentTheme)])}/>`);
          push_element($$renderer3, "meta", 62, 8);
          pop_element();
        }
        $$renderer3.push(`<!--]--> `);
        if (plausibleLoaded || browser) {
          $$renderer3.push(`<!--[0--><script defer=""${attr("data-domain", variables.HOST)}${attr("src", `https://${stringify(variables.PLAUSIBLE_HOST)}/js/script.js`)}><\/script>`);
          $$renderer3.push(`<!---->`);
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]-->`);
      });
      $$renderer2.push(`<div style="display: contents"${attr("data-theme", void 0)}${attr("lang", store_get($$store_subs ??= {}, "$locale", locale))}>`);
      push_element($$renderer2, "div", 80, 0);
      if (preloadAssets) {
        $$renderer2.push(`<!--[0--><div id="preload" aria-hidden="true" class="svelte-12qhfyh">`);
        push_element($$renderer2, "div", 86, 8);
        $$renderer2.push(`??</div>`);
        pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> <div id="cobalt"${attr("data-chrome", device.browser.chrome)}${attr("data-iphone", device.is.iPhone)}${attr("data-mobile", device.is.mobile)}${attr("data-reduce-motion", reduceMotion)}${attr("data-reduce-transparency", reduceTransparency)}${attr_class("svelte-12qhfyh", void 0, { "loaded": browser })}>`);
      push_element($$renderer2, "div", 88, 4);
      if (device.is.iPhone && app.is.installed) {
        $$renderer2.push("<!--[0-->");
        NotchSticker($$renderer2);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      DialogHolder($$renderer2);
      $$renderer2.push(`<!----> `);
      Sidebar($$renderer2);
      $$renderer2.push(`<!----> `);
      if (store_get($$store_subs ??= {}, "$updated", updated)) {
        $$renderer2.push("<!--[0-->");
        UpdateNotification($$renderer2);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      ProcessingQueue($$renderer2);
      $$renderer2.push(`<!----> <div id="content" class="svelte-12qhfyh">`);
      push_element($$renderer2, "div", 106, 8);
      if (store_get($$store_subs ??= {}, "$turnstileEnabled", turnstileEnabled) && store_get($$store_subs ??= {}, "$page", page).url.pathname === "/" || store_get($$store_subs ??= {}, "$turnstileCreated", turnstileCreated)) {
        $$renderer2.push("<!--[0-->");
        Turnstile($$renderer2);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> <!--[-->`);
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
//# sourceMappingURL=_layout.svelte.js.map
