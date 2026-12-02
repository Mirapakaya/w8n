import { a as attr, d as bind_props, f as sanitize_props, g as spread_props, p as prevent_snippet_stringification, h as slot, c as attr_class, e as escape_html, s as store_get, u as unsubscribe_stores, l as derived, i as head, b as stringify } from "../../../chunks/index2.js";
import { t } from "../../../chunks/translations.js";
import { a as createRemuxPipeline } from "../../../chunks/queue.js";
import { p as push_element, a as pop_element, I as Icon } from "../../../chunks/Icon.js";
import { F as FILENAME } from "../../../chunks/constants.js";
import { M as Meowbalt } from "../../../chunks/Meowbalt.js";
import { F as File_import } from "../../../chunks/file-import.js";
import { R as Repeat, I as Info_circle } from "../../../chunks/info-circle.js";
DropReceiver[FILENAME] = "src/components/misc/DropReceiver.svelte";
function DropReceiver($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let { id, draggedOver = false, files = void 0, onDrop, children } = $$props;
      $$renderer2.push(`<div${attr("id", id)} role="region">`);
      push_element($$renderer2, "div", 17, 0);
      children?.($$renderer2);
      $$renderer2.push(`<!----></div>`);
      pop_element();
      bind_props($$props, { draggedOver, files });
    },
    DropReceiver
  );
}
DropReceiver.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Upload[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/upload.svelte";
function Upload($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        [
          "path",
          { "d": "M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2" }
        ],
        ["path", { "d": "M7 9l5 -5l5 5" }],
        ["path", { "d": "M12 4l0 12" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "upload" },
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
    Upload
  );
}
Upload.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
FileReceiver[FILENAME] = "src/components/misc/FileReceiver.svelte";
function FileReceiver($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      let {
        files = void 0,
        draggedOver = false,
        acceptTypes,
        acceptExtensions,
        maxFileNumber = 100,
        onImport
      } = $$props;
      const selectorStringMultiple = derived(() => maxFileNumber > 1 ? ".multiple" : "");
      $$renderer2.push(`<div${attr_class("open-file-container svelte-6sbzta", void 0, { "dragged-over": draggedOver })}>`);
      push_element($$renderer2, "div", 29, 0);
      Meowbalt($$renderer2, { emotion: "question" });
      $$renderer2.push(`<!----> <button class="button open-file-button svelte-6sbzta">`);
      push_element($$renderer2, "button", 32, 4);
      $$renderer2.push(`<div class="dashed-stroke svelte-6sbzta">`);
      push_element($$renderer2, "div", 33, 8);
      $$renderer2.push(`<svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">`);
      push_element($$renderer2, "svg", 34, 12);
      $$renderer2.push(`<rect width="100%" height="100%" fill="none" rx="24" ry="24">`);
      push_element($$renderer2, "rect", 35, 16);
      $$renderer2.push(`</rect>`);
      pop_element();
      $$renderer2.push(`</svg>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(` <div class="open-file-icon svelte-6sbzta">`);
      push_element($$renderer2, "div", 39, 8);
      if (draggedOver) {
        $$renderer2.push("<!--[0-->");
        Upload($$renderer2, {});
      } else {
        $$renderer2.push("<!--[-1-->");
        File_import($$renderer2, {});
      }
      $$renderer2.push(`<!--]--></div>`);
      pop_element();
      $$renderer2.push(` <div class="open-file-text svelte-6sbzta">`);
      push_element($$renderer2, "div", 47, 8);
      $$renderer2.push(`<div class="open-title svelte-6sbzta">`);
      push_element($$renderer2, "div", 48, 12);
      if (draggedOver) {
        $$renderer2.push(`<!--[0-->${escape_html(store_get($$store_subs ??= {}, "$t", t)("receiver.title.drop" + selectorStringMultiple()))}`);
      } else {
        $$renderer2.push(`<!--[-1-->${escape_html(store_get($$store_subs ??= {}, "$t", t)("receiver.title" + selectorStringMultiple()))}`);
      }
      $$renderer2.push(`<!--]--></div>`);
      pop_element();
      $$renderer2.push(` <div class="subtext accept-list svelte-6sbzta">`);
      push_element($$renderer2, "div", 55, 12);
      $$renderer2.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("receiver.accept", { formats: acceptExtensions.join(", ") }))}</div>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(`</button>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      if ($$store_subs) unsubscribe_stores($$store_subs);
      bind_props($$props, { files, draggedOver });
    },
    FileReceiver
  );
}
FileReceiver.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
BulletExplain[FILENAME] = "src/components/misc/BulletExplain.svelte";
function BulletExplain($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let title = $$props["title"];
      let description = $$props["description"];
      let icon = $$props["icon"];
      $$renderer2.push(`<div class="bullet-holder svelte-o6hnx4">`);
      push_element($$renderer2, "div", 6, 0);
      $$renderer2.push(`<div class="bullet-icon svelte-o6hnx4">`);
      push_element($$renderer2, "div", 7, 4);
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
      $$renderer2.push(` <div class="bullet-content svelte-o6hnx4">`);
      push_element($$renderer2, "div", 10, 4);
      $$renderer2.push(`<div class="bullet-title svelte-o6hnx4">`);
      push_element($$renderer2, "div", 11, 8);
      $$renderer2.push(`${escape_html(title)}</div>`);
      pop_element();
      $$renderer2.push(` <div class="subtext bullet-description svelte-o6hnx4">`);
      push_element($$renderer2, "div", 14, 8);
      $$renderer2.push(`${escape_html(description)}</div>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      bind_props($$props, { title, description, icon });
    },
    BulletExplain
  );
}
BulletExplain.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Devices[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/devices.svelte";
function Devices($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        [
          "path",
          {
            "d": "M13 9a1 1 0 0 1 1 -1h6a1 1 0 0 1 1 1v10a1 1 0 0 1 -1 1h-6a1 1 0 0 1 -1 -1v-10z"
          }
        ],
        [
          "path",
          {
            "d": "M18 8v-3a1 1 0 0 0 -1 -1h-13a1 1 0 0 0 -1 1v12a1 1 0 0 0 1 1h9"
          }
        ],
        ["path", { "d": "M16 9h2" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "devices" },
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
    Devices
  );
}
Devices.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
_page[FILENAME] = "src/routes/remux/+page.svelte";
function _page($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      let draggedOver = false;
      let files;
      const remux = async () => {
        if (!files) return;
        for (let i = 0; i < files?.length; i++) {
          const type = files[i].type;
          if (type.startsWith("video/") || type.startsWith("audio/")) {
            createRemuxPipeline(files[i]);
          }
        }
        files = void 0;
      };
      let $$settled = true;
      let $$inner_renderer;
      function $$render_inner($$renderer3) {
        head("1hkdc66", $$renderer3, ($$renderer4) => {
          $$renderer4.push(`<meta property="og:title"${attr("content", `${stringify(store_get($$store_subs ??= {}, "$t", t)("tabs.remux"))} ~ ${stringify(store_get($$store_subs ??= {}, "$t", t)("general.cobalt"))}`)}/>`);
          push_element($$renderer4, "meta", 27, 4);
          pop_element();
          $$renderer4.title(($$renderer5) => {
            $$renderer5.push(`<title>${escape_html(store_get($$store_subs ??= {}, "$t", t)("tabs.remux"))} ~ ${escape_html(store_get($$store_subs ??= {}, "$t", t)("general.cobalt"))}</title>`);
          });
        });
        DropReceiver($$renderer3, {
          onDrop: remux,
          id: "remux-container",
          get files() {
            return files;
          },
          set files($$value) {
            files = $$value;
            $$settled = false;
          },
          get draggedOver() {
            return draggedOver;
          },
          set draggedOver($$value) {
            draggedOver = $$value;
            $$settled = false;
          },
          children: prevent_snippet_stringification(($$renderer4) => {
            $$renderer4.push(`<div id="remux-open" tabindex="-1" data-first-focus="" class="svelte-1hkdc66">`);
            push_element($$renderer4, "div", 34, 4);
            $$renderer4.push(`<div id="remux-receiver" class="svelte-1hkdc66">`);
            push_element($$renderer4, "div", 35, 8);
            FileReceiver($$renderer4, {
              onImport: remux,
              acceptTypes: ["video/*", "audio/*"],
              acceptExtensions: ["mp4", "webm", "mp3", "ogg", "opus", "wav", "m4a"],
              get draggedOver() {
                return draggedOver;
              },
              set draggedOver($$value) {
                draggedOver = $$value;
                $$settled = false;
              },
              get files() {
                return files;
              },
              set files($$value) {
                files = $$value;
                $$settled = false;
              }
            });
            $$renderer4.push(`<!----></div>`);
            pop_element();
            $$renderer4.push(` <div id="remux-bullets" class="svelte-1hkdc66">`);
            push_element($$renderer4, "div", 53, 8);
            BulletExplain($$renderer4, {
              title: store_get($$store_subs ??= {}, "$t", t)("remux.bullet.purpose.title"),
              description: store_get($$store_subs ??= {}, "$t", t)("remux.bullet.purpose.description"),
              icon: Repeat
            });
            $$renderer4.push(`<!----> `);
            BulletExplain($$renderer4, {
              title: store_get($$store_subs ??= {}, "$t", t)("remux.bullet.explainer.title"),
              description: store_get($$store_subs ??= {}, "$t", t)("remux.bullet.explainer.description"),
              icon: Info_circle
            });
            $$renderer4.push(`<!----> `);
            BulletExplain($$renderer4, {
              title: store_get($$store_subs ??= {}, "$t", t)("remux.bullet.privacy.title"),
              description: store_get($$store_subs ??= {}, "$t", t)("remux.bullet.privacy.description"),
              icon: Devices
            });
            $$renderer4.push(`<!----></div>`);
            pop_element();
            $$renderer4.push(`</div>`);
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
