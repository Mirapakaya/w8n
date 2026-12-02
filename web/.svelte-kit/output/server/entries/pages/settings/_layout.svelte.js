import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification, h as slot, s as store_get, u as unsubscribe_stores } from "../../../chunks/index2.js";
import { r as readable } from "../../../chunks/index.js";
import { t } from "../../../chunks/translations.js";
import { P as PageNav, a as PageNavSection, b as PageNavTab } from "../../../chunks/PageNavSection.js";
import { I as Icon } from "../../../chunks/Icon.js";
import { F as FILENAME } from "../../../chunks/constants.js";
const version = readable(
  void 0,
  (set) => {
    return;
  }
);
Sun_high[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/sun-high.svelte";
function Sun_high($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        [
          "path",
          {
            "d": "M14.828 14.828a4 4 0 1 0 -5.656 -5.656a4 4 0 0 0 5.656 5.656z"
          }
        ],
        ["path", { "d": "M6.343 17.657l-1.414 1.414" }],
        ["path", { "d": "M6.343 6.343l-1.414 -1.414" }],
        ["path", { "d": "M17.657 6.343l1.414 -1.414" }],
        ["path", { "d": "M17.657 17.657l1.414 1.414" }],
        ["path", { "d": "M4 12h-2" }],
        ["path", { "d": "M12 4v-2" }],
        ["path", { "d": "M20 12h2" }],
        ["path", { "d": "M12 20v2" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "sun-high" },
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
    Sun_high
  );
}
Sun_high.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Accessible[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/accessible.svelte";
function Accessible($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        [
          "path",
          { "d": "M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" }
        ],
        ["path", { "d": "M10 16.5l2 -3l2 3m-2 -3v-2l3 -1m-6 0l3 1" }],
        [
          "circle",
          { "cx": "12", "cy": "7.5", "r": ".5", "fill": "currentColor" }
        ]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "accessible" },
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
    Accessible
  );
}
Accessible.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
_layout[FILENAME] = "src/routes/settings/+layout.svelte";
function _layout($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      let versionText;
      versionText = store_get($$store_subs ??= {}, "$version", version) ? `v${store_get($$store_subs ??= {}, "$version", version).version}-${store_get($$store_subs ??= {}, "$version", version).commit.slice(0, 8)}` : " ";
      PageNav($$renderer2, {
        pageName: "settings",
        pageSubtitle: versionText,
        homeNavPath: "/settings",
        homeTitle: store_get($$store_subs ??= {}, "$t", t)("tabs.settings"),
        $$slots: {
          navigation: ($$renderer3) => {
            {
              PageNavSection($$renderer3, {
                children: prevent_snippet_stringification(($$renderer4) => {
                  PageNavTab($$renderer4, {
                    path: "/settings/appearance",
                    title: store_get($$store_subs ??= {}, "$t", t)("settings.page.appearance"),
                    icon: Sun_high,
                    iconColor: "blue"
                  });
                  $$renderer4.push(`<!----> `);
                  PageNavTab($$renderer4, {
                    path: "/settings/accessibility",
                    title: store_get($$store_subs ??= {}, "$t", t)("settings.page.accessibility"),
                    icon: Accessible,
                    iconColor: "purple"
                  });
                  $$renderer4.push(`<!---->`);
                }),
                $$slots: { default: true }
              });
            }
          },
          content: ($$renderer3) => {
            $$renderer3.push(`<!--[-->`);
            slot($$renderer3, $$props, "default", {});
            $$renderer3.push(`<!--]-->`);
          }
        }
      });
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
