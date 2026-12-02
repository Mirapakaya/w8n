import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification, h as slot, c as attr_class, m as attr_style, b as stringify, e as escape_html, s as store_get, u as unsubscribe_stores, d as bind_props } from "../../../../chunks/index2.js";
import { l as locale } from "../../../../chunks/locale.js";
import { c as contacts } from "../../../../chunks/env.js";
import { t } from "../../../../chunks/translations.js";
import { F as FILENAME } from "../../../../chunks/constants.js";
import "../../../../chunks/settings.js";
import "../../../../chunks/dialogs.js";
import { B as Brand_twitter, a as Brand_github, E as External_link } from "../../../../chunks/brand-twitter.js";
import { I as Icon, p as push_element, a as pop_element } from "../../../../chunks/Icon.js";
Brand_discord[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/brand-discord.svelte";
function Brand_discord($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        ["path", { "d": "M8 12a1 1 0 1 0 2 0a1 1 0 0 0 -2 0" }],
        ["path", { "d": "M14 12a1 1 0 1 0 2 0a1 1 0 0 0 -2 0" }],
        [
          "path",
          {
            "d": "M15.5 17c0 1 1.5 3 2 3c1.5 0 2.833 -1.667 3.5 -3c.667 -1.667 .5 -5.833 -1.5 -11.5c-1.457 -1.015 -3 -1.34 -4.5 -1.5l-.972 1.923a11.913 11.913 0 0 0 -4.053 0l-.975 -1.923c-1.5 .16 -3.043 .485 -4.5 1.5c-2 5.667 -2.167 9.833 -1.5 11.5c.667 1.333 2 3 3.5 3c.5 0 2 -2 2 -3"
          }
        ],
        ["path", { "d": "M7 16.5c3.5 1 6.5 1 10 0" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "brand-discord" },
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
    Brand_discord
  );
}
Brand_discord.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Brand_telegram[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/brand-telegram.svelte";
function Brand_telegram($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        ["path", { "d": "M15 10l-4 4l6 6l4 -16l-18 7l4 2l2 6l3 -4" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "brand-telegram" },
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
    Brand_telegram
  );
}
Brand_telegram.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Brand_bluesky[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/brand-bluesky.svelte";
function Brand_bluesky($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        [
          "path",
          {
            "d": "M6.335 5.144c-1.654 -1.199 -4.335 -2.127 -4.335 .826c0 .59 .35 4.953 .556 5.661c.713 2.463 3.13 2.75 5.444 2.369c-4.045 .665 -4.889 3.208 -2.667 5.41c1.03 1.018 1.913 1.59 2.667 1.59c2 0 3.134 -2.769 3.5 -3.5c.333 -.667 .5 -1.167 .5 -1.5c0 .333 .167 .833 .5 1.5c.366 .731 1.5 3.5 3.5 3.5c.754 0 1.637 -.571 2.667 -1.59c2.222 -2.203 1.378 -4.746 -2.667 -5.41c2.314 .38 4.73 .094 5.444 -2.369c.206 -.708 .556 -5.072 .556 -5.661c0 -2.953 -2.68 -2.025 -4.335 -.826c-2.293 1.662 -4.76 5.048 -5.665 6.856c-.905 -1.808 -3.372 -5.194 -5.665 -6.856z"
          }
        ]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "brand-bluesky" },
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
    Brand_bluesky
  );
}
Brand_bluesky.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
AboutSupport[FILENAME] = "src/components/about/AboutSupport.svelte";
function AboutSupport($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      const platformIcons = {
        github: { icon: Brand_github, color: "#8842cd" },
        discord: { icon: Brand_discord, color: "#5865f2" },
        twitter: { icon: Brand_twitter, color: "#1da1f2" },
        telegram: { icon: Brand_telegram, color: "#1c9efb" },
        bluesky: { icon: Brand_bluesky, color: "#0a78ff" }
      };
      let platform = $$props["platform"];
      let externalLink = $$props["externalLink"];
      $$renderer2.push(`<button class="button support-card svelte-mumdbq" role="link">`);
      push_element($$renderer2, "button", 35, 0);
      $$renderer2.push(`<div class="support-card-header svelte-mumdbq">`);
      push_element($$renderer2, "div", 42, 4);
      $$renderer2.push(`<div${attr_class(`icon-holder support-icon-${stringify(platform)}`, "svelte-mumdbq")}${attr_style(` background-color: ${stringify(platformIcons[platform].color)}; box-shadow: 0 0 90px 10px ${stringify(platformIcons[platform].color)}; `)}>`);
      push_element($$renderer2, "div", 43, 8);
      if (platformIcons[platform].icon) {
        $$renderer2.push("<!--[-->");
        platformIcons[platform].icon($$renderer2, {});
        $$renderer2.push("<!--]-->");
      } else {
        $$renderer2.push("<!--[!-->");
        $$renderer2.push("<!--]-->");
      }
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(` <div class="support-card-title svelte-mumdbq">`);
      push_element($$renderer2, "div", 52, 8);
      $$renderer2.push(`${escape_html(platform)} `);
      External_link($$renderer2, {});
      $$renderer2.push(`<!----></div>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(` <div class="subtext support-card-description svelte-mumdbq">`);
      push_element($$renderer2, "div", 57, 4);
      $$renderer2.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)(`about.support.${platform}`))}</div>`);
      pop_element();
      $$renderer2.push(`</button>`);
      pop_element();
      if ($$store_subs) unsubscribe_stores($$store_subs);
      bind_props($$props, { platform, externalLink });
    },
    AboutSupport
  );
}
AboutSupport.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
_page[FILENAME] = "src/routes/about/community/+page.svelte";
function _page($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      let buttonContainerWidth;
      $$renderer2.push(`<div id="support-page" class="svelte-g5vb2c">`);
      push_element($$renderer2, "div", 8, 0);
      $$renderer2.push(`<div id="support-buttons"${attr_class("two svelte-g5vb2c", void 0, { "one": buttonContainerWidth < 500 })}>`);
      push_element($$renderer2, "div", 9, 4);
      AboutSupport($$renderer2, { platform: "github", externalLink: contacts.github });
      $$renderer2.push(`<!----> `);
      if (store_get($$store_subs ??= {}, "$locale", locale) === "ru") {
        $$renderer2.push("<!--[0-->");
        AboutSupport($$renderer2, { platform: "telegram", externalLink: contacts.telegram_ru });
      } else {
        $$renderer2.push("<!--[-1-->");
        AboutSupport($$renderer2, { platform: "discord", externalLink: contacts.discord });
        $$renderer2.push(`<!----> `);
        AboutSupport($$renderer2, { platform: "twitter", externalLink: contacts.twitter });
        $$renderer2.push(`<!----> `);
        AboutSupport($$renderer2, { platform: "bluesky", externalLink: contacts.bluesky });
        $$renderer2.push(`<!---->`);
      }
      $$renderer2.push(`<!--]--></div>`);
      pop_element();
      $$renderer2.push(` <div class="subtext support-note svelte-g5vb2c">`);
      push_element($$renderer2, "div", 42, 4);
      $$renderer2.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("about.support.description.issue"))} `);
      if (store_get($$store_subs ??= {}, "$locale", locale) !== "ru") {
        $$renderer2.push(`<!--[0-->${escape_html(store_get($$store_subs ??= {}, "$t", t)("about.support.description.help"))}`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> ${escape_html(store_get($$store_subs ??= {}, "$t", t)("about.support.description.best-effort"))}</div>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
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
