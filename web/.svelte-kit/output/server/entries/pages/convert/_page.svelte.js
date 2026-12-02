import { c as attr_class, e as escape_html, s as store_get, u as unsubscribe_stores, d as bind_props, k as derived, f as sanitize_props, g as spread_props, p as prevent_snippet_stringification, h as slot, n as head, a as attr, b as stringify } from "../../../chunks/index2.js";
import { t } from "../../../chunks/translations.js";
import { u as uuid, a as addItem, i as itemRunning, b as itemDone, d as itemError } from "../../../chunks/queue2.js";
import { F as FILENAME } from "../../../chunks/constants.js";
import "../../../chunks/settings.js";
import { R as Repeat, c as createRemuxPipeline, o as openQueuePopover } from "../../../chunks/queue.js";
import { S as Switcher } from "../../../chunks/Switcher.js";
import { M as Mascot } from "../../../chunks/Mascot.js";
import { F as File_import } from "../../../chunks/file-import.js";
import { U as Upload, D as DropReceiver } from "../../../chunks/DropReceiver.js";
import { p as push_element, a as pop_element, I as Icon } from "../../../chunks/Icon.js";
import { B as BulletExplain } from "../../../chunks/BulletExplain.js";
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
      push_element($$renderer2, "div", 30, 0);
      Mascot($$renderer2, { mood: "question" });
      $$renderer2.push(`<!----> <button class="button open-file-button svelte-6sbzta">`);
      push_element($$renderer2, "button", 33, 4);
      $$renderer2.push(`<div class="dashed-stroke svelte-6sbzta">`);
      push_element($$renderer2, "div", 34, 8);
      $$renderer2.push(`<svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">`);
      push_element($$renderer2, "svg", 35, 12);
      $$renderer2.push(`<rect width="100%" height="100%" fill="none" rx="24" ry="24">`);
      push_element($$renderer2, "rect", 36, 16);
      $$renderer2.push(`</rect>`);
      pop_element();
      $$renderer2.push(`</svg>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(` <div class="open-file-icon svelte-6sbzta">`);
      push_element($$renderer2, "div", 40, 8);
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
      push_element($$renderer2, "div", 48, 8);
      $$renderer2.push(`<div class="open-title svelte-6sbzta">`);
      push_element($$renderer2, "div", 49, 12);
      if (draggedOver) {
        $$renderer2.push(`<!--[0-->${escape_html(store_get($$store_subs ??= {}, "$t", t)("receiver.title.drop" + selectorStringMultiple()))}`);
      } else {
        $$renderer2.push(`<!--[-1-->${escape_html(store_get($$store_subs ??= {}, "$t", t)("receiver.title" + selectorStringMultiple()))}`);
      }
      $$renderer2.push(`<!--]--></div>`);
      pop_element();
      $$renderer2.push(` <div class="subtext accept-list svelte-6sbzta">`);
      push_element($$renderer2, "div", 56, 12);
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
Device_laptop[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/device-laptop.svelte";
function Device_laptop($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        ["path", { "d": "M3 19l18 0" }],
        [
          "path",
          {
            "d": "M5 6m0 1a1 1 0 0 1 1 -1h12a1 1 0 0 1 1 1v8a1 1 0 0 1 -1 1h-12a1 1 0 0 1 -1 -1z"
          }
        ]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "device-laptop" },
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
    Device_laptop
  );
}
Device_laptop.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Help_circle[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/help-circle.svelte";
function Help_circle($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        ["path", { "d": "M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0" }],
        ["path", { "d": "M12 16v.01" }],
        [
          "path",
          {
            "d": "M12 13a2 2 0 0 0 .914 -3.782a1.98 1.98 0 0 0 -2.414 .483"
          }
        ]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "help-circle" },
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
    Help_circle
  );
}
Help_circle.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
_page[FILENAME] = "src/routes/convert/+page.svelte";
function _page($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      const validExtensions = [
        "mp4",
        "mkv",
        "webm",
        "mov",
        "avi",
        "flv",
        "mp3",
        "ogg",
        "wav",
        "opus",
        "flac",
        "m4a",
        "png",
        "jpg",
        "jpeg",
        "webp"
      ];
      const validTypes = [
        "video/mp4",
        "video/x-matroska",
        "video/webm",
        "video/quicktime",
        "video/x-msvideo",
        "video/x-flv",
        "audio/mpeg",
        "audio/ogg",
        "audio/wav",
        "audio/opus",
        "audio/flac",
        "audio/mp4",
        "image/png",
        "image/jpeg",
        "image/webp",
        ...validExtensions.map((x) => "." + x)
      ];
      let files = void 0;
      let draggedOver = false;
      let imageTarget = "webp";
      const convertImageLocally = async (file) => {
        const id = uuid();
        const workerId = uuid();
        const ext = imageTarget;
        const mime = `image/${imageTarget}`;
        const baseName = file.name.replace(/\.[^.]+$/, "");
        const outName = `${baseName}.${ext}`;
        addItem({
          id,
          state: "waiting",
          pipeline: [],
          filename: outName,
          mimeType: mime,
          mediaType: "image"
        });
        openQueuePopover();
        itemRunning(id);
        try {
          const bitmap = await createImageBitmap(file);
          const canvas = document.createElement("canvas");
          canvas.width = bitmap.width;
          canvas.height = bitmap.height;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            throw new Error("canvas 2d context unavailable");
          }
          ctx.drawImage(bitmap, 0, 0);
          const blob = await new Promise((resolve) => canvas.toBlob(resolve, mime, 0.92));
          if (!blob) {
            throw new Error("image encode failed");
          }
          const resultFile = new File([blob], outName, { type: mime });
          itemDone(id, resultFile);
        } catch {
          itemError(id, workerId, "error.remux");
        }
      };
      const handleFiles = () => {
        if (!files) return;
        for (let i = 0; i < files.length; i++) {
          const file = files.item(i);
          if (!file) continue;
          if (file.type.startsWith("image/")) {
            convertImageLocally(file);
          } else {
            createRemuxPipeline(file);
          }
        }
      };
      let $$settled = true;
      let $$inner_renderer;
      function $$render_inner($$renderer3) {
        head("1q07roo", $$renderer3, ($$renderer4) => {
          $$renderer4.push(`<meta property="og:title"${attr("content", `${stringify(store_get($$store_subs ??= {}, "$t", t)("tabs.convert"))} ~ ${stringify(store_get($$store_subs ??= {}, "$t", t)("general.w8n"))}`)}/>`);
          push_element($$renderer4, "meta", 111, 4);
          pop_element();
          $$renderer4.title(($$renderer5) => {
            $$renderer5.push(`<title>${escape_html(store_get($$store_subs ??= {}, "$t", t)("tabs.convert"))} ~ ${escape_html(store_get($$store_subs ??= {}, "$t", t)("general.w8n"))}</title>`);
          });
        });
        DropReceiver($$renderer3, {
          id: "convert-page-container",
          onDrop: handleFiles,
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
            $$renderer4.push(`<main id="convert-main-content" tabindex="-1" data-first-focus="" class="svelte-1q07roo">`);
            push_element($$renderer4, "main", 123, 4);
            FileReceiver($$renderer4, {
              acceptTypes: validTypes,
              acceptExtensions: validExtensions,
              onImport: handleFiles,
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
              }
            });
            $$renderer4.push(`<!----> <div class="format-bar svelte-1q07roo">`);
            push_element($$renderer4, "div", 132, 8);
            $$renderer4.push(`<span class="subtext">`);
            push_element($$renderer4, "span", 133, 12);
            $$renderer4.push(`image output format:</span>`);
            pop_element();
            $$renderer4.push(` `);
            Switcher($$renderer4, {
              children: prevent_snippet_stringification(($$renderer5) => {
                $$renderer5.push(`<button${attr_class("button", void 0, { "active": imageTarget === "webp" })}>`);
                push_element($$renderer5, "button", 135, 16);
                $$renderer5.push(`webp</button>`);
                pop_element();
                $$renderer5.push(` <button${attr_class("button", void 0, { "active": imageTarget === "png" })}>`);
                push_element($$renderer5, "button", 145, 16);
                $$renderer5.push(`png</button>`);
                pop_element();
                $$renderer5.push(` <button${attr_class("button", void 0, { "active": imageTarget === "jpeg" })}>`);
                push_element($$renderer5, "button", 155, 16);
                $$renderer5.push(`jpg</button>`);
                pop_element();
              }),
              $$slots: { default: true }
            });
            $$renderer4.push(`<!----></div>`);
            pop_element();
            $$renderer4.push(` <div class="explainer svelte-1q07roo">`);
            push_element($$renderer4, "div", 168, 8);
            BulletExplain($$renderer4, {
              title: store_get($$store_subs ??= {}, "$t", t)("remux.bullet.purpose.title"),
              description: store_get($$store_subs ??= {}, "$t", t)("remux.bullet.purpose.description"),
              icon: Help_circle
            });
            $$renderer4.push(`<!----> `);
            BulletExplain($$renderer4, {
              title: store_get($$store_subs ??= {}, "$t", t)("remux.bullet.explainer.title"),
              description: store_get($$store_subs ??= {}, "$t", t)("remux.bullet.explainer.description"),
              icon: Repeat
            });
            $$renderer4.push(`<!----> `);
            BulletExplain($$renderer4, {
              title: store_get($$store_subs ??= {}, "$t", t)("remux.bullet.privacy.title"),
              description: store_get($$store_subs ??= {}, "$t", t)("remux.bullet.privacy.description"),
              icon: Device_laptop
            });
            $$renderer4.push(`<!----></div>`);
            pop_element();
            $$renderer4.push(`</main>`);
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
