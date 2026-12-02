import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification, h as slot, s as store_get, u as unsubscribe_stores } from "../../../chunks/index2.js";
import { t } from "../../../chunks/translations.js";
import { P as PageNav, a as PageNavSection, b as PageNavTab } from "../../../chunks/PageNavSection.js";
import { L as Lock } from "../../../chunks/lock.js";
import { I as Icon } from "../../../chunks/Icon.js";
import { F as FILENAME } from "../../../chunks/constants.js";
Comet[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/comet.svelte";
function Comet($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        [
          "path",
          {
            "d": "M15.5 18.5l-3 1.5l.5 -3.5l-2 -2l3 -.5l1.5 -3l1.5 3l3 .5l-2 2l.5 3.5z"
          }
        ],
        ["path", { "d": "M4 4l7 7" }],
        ["path", { "d": "M9 4l3.5 3.5" }],
        ["path", { "d": "M4 9l3.5 3.5" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "comet" },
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
    Comet
  );
}
Comet.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Checklist[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/checklist.svelte";
function Checklist($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        [
          "path",
          {
            "d": "M9.615 20h-2.615a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2h8a2 2 0 0 1 2 2v8"
          }
        ],
        ["path", { "d": "M14 19l2 2l4 -4" }],
        ["path", { "d": "M9 8h4" }],
        ["path", { "d": "M9 12h2" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "checklist" },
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
    Checklist
  );
}
Checklist.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Heart_handshake[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/heart-handshake.svelte";
function Heart_handshake($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        [
          "path",
          {
            "d": "M19.5 12.572l-7.5 7.428l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.572"
          }
        ],
        [
          "path",
          {
            "d": "M12 6l-3.293 3.293a1 1 0 0 0 0 1.414l.543 .543c.69 .69 1.81 .69 2.5 0l1 -1a3.182 3.182 0 0 1 4.5 0l2.25 2.25"
          }
        ],
        ["path", { "d": "M12.5 15.5l2 2" }],
        ["path", { "d": "M15 13l2 2" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "heart-handshake" },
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
    Heart_handshake
  );
}
Heart_handshake.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
_layout[FILENAME] = "src/routes/about/+layout.svelte";
function _layout($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      PageNav($$renderer2, {
        pageName: "about",
        homeNavPath: "/about",
        homeTitle: store_get($$store_subs ??= {}, "$t", t)("tabs.about"),
        contentPadding: true,
        wideContent: true,
        $$slots: {
          navigation: ($$renderer3) => {
            {
              PageNavSection($$renderer3, {
                children: prevent_snippet_stringification(($$renderer4) => {
                  PageNavTab($$renderer4, {
                    path: "/about/general",
                    title: store_get($$store_subs ??= {}, "$t", t)("about.page.general"),
                    icon: Comet,
                    iconColor: "blue"
                  });
                }),
                $$slots: { default: true }
              });
              $$renderer3.push(`<!----> `);
              PageNavSection($$renderer3, {
                children: prevent_snippet_stringification(($$renderer4) => {
                  PageNavTab($$renderer4, {
                    path: "/about/privacy",
                    title: store_get($$store_subs ??= {}, "$t", t)("about.page.privacy"),
                    icon: Lock,
                    iconColor: "blue"
                  });
                  $$renderer4.push(`<!----> `);
                  PageNavTab($$renderer4, {
                    path: "/about/terms",
                    title: store_get($$store_subs ??= {}, "$t", t)("about.page.terms"),
                    icon: Checklist,
                    iconColor: "green"
                  });
                  $$renderer4.push(`<!----> `);
                  PageNavTab($$renderer4, {
                    path: "/about/credits",
                    title: store_get($$store_subs ??= {}, "$t", t)("about.page.credits"),
                    icon: Heart_handshake,
                    iconColor: "magenta"
                  });
                  $$renderer4.push(`<!---->`);
                }),
                $$slots: { default: true }
              });
              $$renderer3.push(`<!---->`);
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
