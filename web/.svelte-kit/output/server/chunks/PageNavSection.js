import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification, h as slot, s as store_get, n as head, a as attr, b as stringify, e as escape_html, c as attr_class, u as unsubscribe_stores, d as bind_props, l as attr_style } from "./index2.js";
import { p as page } from "./stores.js";
import "./client.js";
import { t } from "./translations.js";
import { I as Icon, p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
import { f as fallback } from "./utils2.js";
Arrow_left[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/arrow-left.svelte";
function Arrow_left($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        ["path", { "d": "M5 12l14 0" }],
        ["path", { "d": "M5 12l6 6" }],
        ["path", { "d": "M5 12l6 -6" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "arrow-left" },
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
    Arrow_left
  );
}
Arrow_left.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
PageNav[FILENAME] = "src/components/subnav/PageNav.svelte";
function PageNav($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      let currentPageTitle, stringPageTitle, isMobile, isHome;
      let pageName = $$props["pageName"];
      let homeNavPath = $$props["homeNavPath"];
      let homeTitle = $$props["homeTitle"];
      let pageSubtitle = fallback($$props["pageSubtitle"], "");
      let contentPadding = fallback($$props["contentPadding"], false);
      let wideContent = fallback($$props["wideContent"], false);
      let screenWidth;
      currentPageTitle = store_get($$store_subs ??= {}, "$page", page).url.pathname.split("/").pop();
      stringPageTitle = currentPageTitle !== pageName ? ` / ${store_get($$store_subs ??= {}, "$t", t)(`${pageName}.page.${currentPageTitle}`)}` : "";
      isMobile = screenWidth <= 750;
      isHome = store_get($$store_subs ??= {}, "$page", page).url.pathname === homeNavPath;
      head("ukes58", $$renderer2, ($$renderer3) => {
        $$renderer3.push(`<meta property="og:title"${attr("content", `${stringify(homeTitle)}${stringify(stringPageTitle)} ~ ${stringify(store_get($$store_subs ??= {}, "$t", t)("general.w8n"))}`)}/>`);
        push_element($$renderer3, "meta", 33, 4);
        pop_element();
        $$renderer3.title(($$renderer4) => {
          $$renderer4.push(`<title>
        ${escape_html(homeTitle)}${escape_html(stringPageTitle)} ~ ${escape_html(store_get($$store_subs ??= {}, "$t", t)("general.w8n"))}
    </title>`);
        });
      });
      $$renderer2.push(`<div${attr("id", `${stringify(pageName)}-page`)} class="subnav-page svelte-ukes58">`);
      push_element($$renderer2, "div", 41, 0);
      $$renderer2.push(`<div${attr_class("subnav-sidebar svelte-ukes58", void 0, { "back-visible": !isHome && isMobile })}>`);
      push_element($$renderer2, "div", 42, 4);
      $$renderer2.push(`<div class="subnav-header svelte-ukes58">`);
      push_element($$renderer2, "div", 43, 8);
      if (isMobile) {
        $$renderer2.push("<!--[0-->");
        if (!isHome) {
          $$renderer2.push(`<!--[0--><a class="back-button svelte-ukes58"${attr("href", homeNavPath)} role="button"${attr("aria-label", store_get($$store_subs ??= {}, "$t", t)("a11y.general.back"))}>`);
          push_element($$renderer2, "a", 46, 20);
          Arrow_left($$renderer2, {});
          $$renderer2.push(`<!----></a>`);
          pop_element();
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--> <h3 class="subnav-page-title svelte-ukes58" aria-level="1" tabindex="-1" data-first-focus="">`);
        push_element($$renderer2, "h3", 55, 16);
        if (!isHome) {
          $$renderer2.push(`<!--[0-->${escape_html(store_get($$store_subs ??= {}, "$t", t)(`${pageName}.page.${currentPageTitle}`))}`);
        } else {
          $$renderer2.push(`<!--[-1-->${escape_html(homeTitle)}`);
        }
        $$renderer2.push(`<!--]--></h3>`);
        pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
        if (pageSubtitle) {
          $$renderer2.push(`<!--[0--><div${attr_class("subtext subnav-subtitle svelte-ukes58", void 0, { "hidden": pageSubtitle === " " })}>`);
          push_element($$renderer2, "div", 69, 20);
          $$renderer2.push(`${escape_html(pageSubtitle)}</div>`);
          pop_element();
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--> <h2 class="subnav-page-title svelte-ukes58" aria-level="1">`);
        push_element($$renderer2, "h2", 76, 16);
        $$renderer2.push(`${escape_html(homeTitle)}</h2>`);
        pop_element();
      }
      $$renderer2.push(`<!--]--></div>`);
      pop_element();
      $$renderer2.push(` <nav${attr_class("subnav-navigation svelte-ukes58", void 0, { "visible-mobile": isMobile && isHome })}>`);
      push_element($$renderer2, "nav", 82, 8);
      $$renderer2.push(`<!--[-->`);
      slot($$renderer2, $$props, "navigation", {});
      $$renderer2.push(`<!--]--> `);
      if (isMobile && isHome && pageSubtitle) {
        $$renderer2.push(`<!--[0--><div${attr_class("subtext subnav-subtitle center svelte-ukes58", void 0, { "hidden": pageSubtitle === " " })}>`);
        push_element($$renderer2, "div", 88, 16);
        $$renderer2.push(`${escape_html(pageSubtitle)}</div>`);
        pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></nav>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(` `);
      if (!isMobile || !isHome) {
        $$renderer2.push(`<!--[0--><main${attr("id", `${stringify(pageName)}-page-content`)}${attr_class("subnav-page-content svelte-ukes58", void 0, { "padding": contentPadding, "wide": wideContent })} tabindex="-1" data-first-focus="">`);
        push_element($$renderer2, "main", 99, 8);
        $$renderer2.push(`<!--[-->`);
        slot($$renderer2, $$props, "content", {});
        $$renderer2.push(`<!--]--></main>`);
        pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      pop_element();
      if ($$store_subs) unsubscribe_stores($$store_subs);
      bind_props($$props, {
        pageName,
        homeNavPath,
        homeTitle,
        pageSubtitle,
        contentPadding,
        wideContent
      });
    },
    PageNav
  );
}
PageNav.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Chevron_right[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/chevron-right.svelte";
function Chevron_right($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [["path", { "d": "M9 6l6 6l-6 6" }]];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "chevron-right" },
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
    Chevron_right
  );
}
Chevron_right.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
PageNavTab[FILENAME] = "src/components/subnav/PageNavTab.svelte";
function PageNavTab($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      let isActive;
      let path = $$props["path"];
      let title = $$props["title"];
      let icon = $$props["icon"];
      let iconColor = fallback($$props["iconColor"], "gray");
      isActive = store_get($$store_subs ??= {}, "$page", page).url.pathname === path;
      $$renderer2.push(`<a${attr_class("subnav-tab svelte-1ovjm63", void 0, { "active": isActive })}${attr("href", path)} role="button">`);
      push_element($$renderer2, "a", 11, 0);
      $$renderer2.push(`<div class="subnav-tab-left svelte-1ovjm63"${attr_style(`--icon-color: var(--${stringify(iconColor)})`)}>`);
      push_element($$renderer2, "div", 17, 4);
      $$renderer2.push(`<div class="tab-icon svelte-1ovjm63">`);
      push_element($$renderer2, "div", 18, 8);
      if (icon) {
        $$renderer2.push("<!--[-->");
        icon($$renderer2, {});
        $$renderer2.push("<!--]-->");
      } else {
        $$renderer2.push("<!--[!-->");
        $$renderer2.push("<!--]-->");
      }
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(` <div class="subnav-tab-text svelte-1ovjm63">`);
      push_element($$renderer2, "div", 21, 8);
      $$renderer2.push(`${escape_html(title)}</div>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(` <div class="subnav-tab-chevron svelte-1ovjm63">`);
      push_element($$renderer2, "div", 25, 4);
      Chevron_right($$renderer2, {});
      $$renderer2.push(`<!----></div>`);
      pop_element();
      $$renderer2.push(`</a>`);
      pop_element();
      if ($$store_subs) unsubscribe_stores($$store_subs);
      bind_props($$props, { path, title, icon, iconColor });
    },
    PageNavTab
  );
}
PageNavTab.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
PageNavSection[FILENAME] = "src/components/subnav/PageNavSection.svelte";
function PageNavSection($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let sectionTitle = fallback($$props["sectionTitle"], "");
      $$renderer2.push(`<div id="subnav-section" class="svelte-1huavvj">`);
      push_element($$renderer2, "div", 5, 0);
      if (sectionTitle) {
        $$renderer2.push(`<!--[0--><div id="subnav-section-title" class="svelte-1huavvj">`);
        push_element($$renderer2, "div", 7, 8);
        $$renderer2.push(`${escape_html(sectionTitle)}</div>`);
        pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> <div id="subnav-section-categories" class="svelte-1huavvj">`);
      push_element($$renderer2, "div", 11, 4);
      $$renderer2.push(`<!--[-->`);
      slot($$renderer2, $$props, "default", {});
      $$renderer2.push(`<!--]--></div>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      bind_props($$props, { sectionTitle });
    },
    PageNavSection
  );
}
PageNavSection.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  PageNav as P,
  PageNavSection as a,
  PageNavTab as b
};
