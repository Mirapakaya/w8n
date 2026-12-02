import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification, h as slot, s as store_get, u as unsubscribe_stores } from "../../../chunks/index2.js";
import { t } from "../../../chunks/translations.js";
import { P as PageNav, a as PageNavSection, b as PageNavTab } from "../../../chunks/PageNavSection.js";
import { L as Link } from "../../../chunks/link.js";
import { I as Icon } from "../../../chunks/Icon.js";
import { F as FILENAME } from "../../../chunks/constants.js";
Qrcode[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/qrcode.svelte";
function Qrcode($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        [
          "path",
          {
            "d": "M4 4m0 1a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z"
          }
        ],
        ["path", { "d": "M7 17l0 .01" }],
        [
          "path",
          {
            "d": "M14 4m0 1a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z"
          }
        ],
        ["path", { "d": "M7 7l0 .01" }],
        [
          "path",
          {
            "d": "M4 14m0 1a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z"
          }
        ],
        ["path", { "d": "M17 7l0 .01" }],
        ["path", { "d": "M14 14l3 0" }],
        ["path", { "d": "M20 14l0 .01" }],
        ["path", { "d": "M14 14l0 3" }],
        ["path", { "d": "M14 20l3 0" }],
        ["path", { "d": "M17 17l3 0" }],
        ["path", { "d": "M20 17l0 3" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "qrcode" },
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
    Qrcode
  );
}
Qrcode.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Key[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/key.svelte";
function Key($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        [
          "path",
          {
            "d": "M16.555 3.843l3.602 3.602a2.877 2.877 0 0 1 0 4.069l-2.643 2.643a2.877 2.877 0 0 1 -4.069 0l-.301 -.301l-6.558 6.558a2 2 0 0 1 -1.239 .578l-.175 .008h-1.172a1 1 0 0 1 -.993 -.883l-.007 -.117v-1.172a2 2 0 0 1 .467 -1.284l.119 -.13l.414 -.414h2v-2h2v-2l2.144 -2.144l-.301 -.301a2.877 2.877 0 0 1 0 -4.069l2.643 -2.643a2.877 2.877 0 0 1 4.069 0z"
          }
        ],
        ["path", { "d": "M15 9h.01" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "key" },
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
    Key
  );
}
Key.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Video[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/video.svelte";
function Video($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        [
          "path",
          {
            "d": "M15 10l4.553 -2.276a1 1 0 0 1 1.447 .894v6.764a1 1 0 0 1 -1.447 .894l-4.553 -2.276v-4z"
          }
        ],
        [
          "path",
          {
            "d": "M3 6m0 2a2 2 0 0 1 2 -2h8a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-8a2 2 0 0 1 -2 -2z"
          }
        ]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "video" },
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
    Video
  );
}
Video.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Brush[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/brush.svelte";
function Brush($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        ["path", { "d": "M3 21v-4a4 4 0 1 1 4 4h-4" }],
        ["path", { "d": "M21 3a16 16 0 0 0 -12.8 10.2" }],
        ["path", { "d": "M21 3a16 16 0 0 1 -10.2 12.8" }],
        ["path", { "d": "M10.6 9a9 9 0 0 1 4.4 4.4" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "brush" },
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
    Brush
  );
}
Brush.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Microphone[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/microphone.svelte";
function Microphone($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        [
          "path",
          {
            "d": "M9 2m0 3a3 3 0 0 1 3 -3h0a3 3 0 0 1 3 3v5a3 3 0 0 1 -3 3h0a3 3 0 0 1 -3 -3z"
          }
        ],
        ["path", { "d": "M5 10a7 7 0 0 0 14 0" }],
        ["path", { "d": "M8 21l8 0" }],
        ["path", { "d": "M12 17l0 4" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "microphone" },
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
    Microphone
  );
}
Microphone.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Device_desktop[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/device-desktop.svelte";
function Device_desktop($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        [
          "path",
          {
            "d": "M3 5a1 1 0 0 1 1 -1h16a1 1 0 0 1 1 1v10a1 1 0 0 1 -1 1h-16a1 1 0 0 1 -1 -1v-10z"
          }
        ],
        ["path", { "d": "M7 20h10" }],
        ["path", { "d": "M9 16v4" }],
        ["path", { "d": "M15 16v4" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "device-desktop" },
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
    Device_desktop
  );
}
Device_desktop.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
_layout[FILENAME] = "src/routes/tools/+layout.svelte";
function _layout($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      PageNav($$renderer2, {
        pageName: "tools",
        homeNavPath: "/tools",
        homeTitle: store_get($$store_subs ??= {}, "$t", t)("tabs.tools"),
        $$slots: {
          navigation: ($$renderer3) => {
            {
              PageNavSection($$renderer3, {
                children: prevent_snippet_stringification(($$renderer4) => {
                  PageNavTab($$renderer4, {
                    path: "/tools/links",
                    title: store_get($$store_subs ??= {}, "$t", t)("tools.page.links"),
                    icon: Link,
                    iconColor: "blue"
                  });
                  $$renderer4.push(`<!----> `);
                  PageNavTab($$renderer4, {
                    path: "/tools/qr",
                    title: store_get($$store_subs ??= {}, "$t", t)("tools.page.qr"),
                    icon: Qrcode,
                    iconColor: "purple"
                  });
                  $$renderer4.push(`<!----> `);
                  PageNavTab($$renderer4, {
                    path: "/tools/keys",
                    title: store_get($$store_subs ??= {}, "$t", t)("tools.page.keys"),
                    icon: Key,
                    iconColor: "green"
                  });
                  $$renderer4.push(`<!---->`);
                }),
                $$slots: { default: true }
              });
              $$renderer3.push(`<!----> `);
              PageNavSection($$renderer3, {
                children: prevent_snippet_stringification(($$renderer4) => {
                  PageNavTab($$renderer4, {
                    path: "/tools/meet",
                    title: store_get($$store_subs ??= {}, "$t", t)("tools.page.meet"),
                    icon: Video,
                    iconColor: "magenta"
                  });
                  $$renderer4.push(`<!----> `);
                  PageNavTab($$renderer4, {
                    path: "/tools/board",
                    title: store_get($$store_subs ??= {}, "$t", t)("tools.page.board"),
                    icon: Brush,
                    iconColor: "orange"
                  });
                  $$renderer4.push(`<!---->`);
                }),
                $$slots: { default: true }
              });
              $$renderer3.push(`<!----> `);
              PageNavSection($$renderer3, {
                children: prevent_snippet_stringification(($$renderer4) => {
                  PageNavTab($$renderer4, {
                    path: "/tools/voice",
                    title: store_get($$store_subs ??= {}, "$t", t)("tools.page.voice"),
                    icon: Microphone,
                    iconColor: "blue"
                  });
                  $$renderer4.push(`<!----> `);
                  PageNavTab($$renderer4, {
                    path: "/tools/screen",
                    title: store_get($$store_subs ??= {}, "$t", t)("tools.page.screen"),
                    icon: Device_desktop,
                    iconColor: "gray"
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
