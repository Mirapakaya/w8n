import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification, h as slot, s as store_get, u as unsubscribe_stores, e as escape_html, a as attr } from "../../../../chunks/index2.js";
import { t } from "../../../../chunks/translations.js";
import "../../../../chunks/settings.js";
import { c as createDialog } from "../../../../chunks/dialogs.js";
import { s as shortenUrl, b as getLinkStats } from "../../../../chunks/api.js";
import { S as SettingsCategory } from "../../../../chunks/SettingsCategory.js";
import { A as ActionButton } from "../../../../chunks/ActionButton.js";
import { L as Link } from "../../../../chunks/link.js";
import { C as Copy } from "../../../../chunks/copy.js";
import { I as Icon, p as push_element, a as pop_element } from "../../../../chunks/Icon.js";
import { F as FILENAME } from "../../../../chunks/constants.js";
const hapticConfirm = () => {
  return;
};
Search[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/search.svelte";
function Search($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        [
          "path",
          { "d": "M10 10m-7 0a7 7 0 1 0 14 0a7 7 0 1 0 -14 0" }
        ],
        ["path", { "d": "M21 21l-6 -6" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "search" },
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
    Search
  );
}
Search.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
_page[FILENAME] = "src/routes/tools/links/+page.svelte";
function _page($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      let targetUrl = "";
      let customSlug = "";
      let shortResult = "";
      let lookupSlug = "";
      let statsResult = "";
      let busy = false;
      const handleShorten = async () => {
        if (!targetUrl.trim() || busy) return;
        busy = true;
        try {
          const res = await shortenUrl(targetUrl.trim(), customSlug.trim() || void 0);
          shortResult = res.shortUrl;
          hapticConfirm();
          createDialog({
            id: `trim-${res.slug}`,
            type: "saving",
            url: res.shortUrl,
            bodyText: `${res.slug} -> ${res.targetUrl}`
          });
        } catch (err) {
          createDialog({
            id: "trim-error",
            type: "small",
            mascot: "error",
            bodyText: err instanceof Error ? err.message : store_get($$store_subs ??= {}, "$t", t)("error.general"),
            buttons: [
              {
                text: store_get($$store_subs ??= {}, "$t", t)("button.gotit"),
                main: true,
                action: () => {
                }
              }
            ]
          });
        } finally {
          busy = false;
        }
      };
      const handleStats = async () => {
        const slug = lookupSlug.trim().replace(/^.*\/(?:l|s)\//i, "").trim();
        if (!slug || busy) return;
        busy = true;
        try {
          const info = await getLinkStats(slug);
          statsResult = `${info.slug} -> ${info.targetUrl} (${info.clicks} clicks)`;
        } catch (err) {
          statsResult = err instanceof Error ? err.message : "short link not found";
        } finally {
          busy = false;
        }
      };
      const copyShort = async () => {
        return;
      };
      SettingsCategory($$renderer2, {
        sectionId: "links",
        title: store_get($$store_subs ??= {}, "$t", t)("tools.page.links"),
        children: prevent_snippet_stringification(($$renderer3) => {
          $$renderer3.push(`<div class="subtext">`);
          push_element($$renderer3, "div", 81, 4);
          $$renderer3.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("tools.links.description"))}</div>`);
          pop_element();
          $$renderer3.push(` <div class="tool-stack svelte-nqfxey">`);
          push_element($$renderer3, "div", 83, 4);
          $$renderer3.push(`<div class="field-row svelte-nqfxey">`);
          push_element($$renderer3, "div", 84, 8);
          $$renderer3.push(`<input class="tool-input svelte-nqfxey"${attr("value", targetUrl)} placeholder="https://example.com/some/very/long/path" spellcheck="false"/>`);
          push_element($$renderer3, "input", 85, 12);
          pop_element();
          $$renderer3.push(` <input class="tool-input slug-input svelte-nqfxey"${attr("value", customSlug)} placeholder="custom code (optional)" maxlength="32" spellcheck="false"/>`);
          push_element($$renderer3, "input", 91, 12);
          pop_element();
          $$renderer3.push(` `);
          ActionButton($$renderer3, {
            id: "shorten-url",
            click: handleShorten,
            children: prevent_snippet_stringification(($$renderer4) => {
              Link($$renderer4, {});
              $$renderer4.push(`<!----> <span>`);
              push_element($$renderer4, "span", 100, 16);
              $$renderer4.push(`shorten</span>`);
              pop_element();
            }),
            $$slots: { default: true }
          });
          $$renderer3.push(`<!----></div>`);
          pop_element();
          $$renderer3.push(` `);
          if (shortResult) {
            $$renderer3.push(`<!--[0--><div class="result-bar svelte-nqfxey">`);
            push_element($$renderer3, "div", 105, 12);
            $$renderer3.push(`<span class="mono-text svelte-nqfxey">`);
            push_element($$renderer3, "span", 106, 16);
            $$renderer3.push(`${escape_html(shortResult)}</span>`);
            pop_element();
            $$renderer3.push(` `);
            ActionButton($$renderer3, {
              id: "copy-short",
              click: copyShort,
              children: prevent_snippet_stringification(($$renderer4) => {
                Copy($$renderer4, {});
                $$renderer4.push(`<!----> <span>`);
                push_element($$renderer4, "span", 109, 20);
                $$renderer4.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("button.copy"))}</span>`);
                pop_element();
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----></div>`);
            pop_element();
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--> <div class="field-row svelte-nqfxey">`);
          push_element($$renderer3, "div", 114, 8);
          $$renderer3.push(`<input class="tool-input svelte-nqfxey"${attr("value", lookupSlug)} placeholder="inspect code or short url..." spellcheck="false"/>`);
          push_element($$renderer3, "input", 115, 12);
          pop_element();
          $$renderer3.push(` `);
          ActionButton($$renderer3, {
            id: "lookup-slug",
            click: handleStats,
            children: prevent_snippet_stringification(($$renderer4) => {
              Search($$renderer4, {});
              $$renderer4.push(`<!----> <span>`);
              push_element($$renderer4, "span", 123, 16);
              $$renderer4.push(`inspect</span>`);
              pop_element();
            }),
            $$slots: { default: true }
          });
          $$renderer3.push(`<!----></div>`);
          pop_element();
          $$renderer3.push(` `);
          if (statsResult) {
            $$renderer3.push(`<!--[0--><div class="subtext">`);
            push_element($$renderer3, "div", 128, 12);
            $$renderer3.push(`${escape_html(statsResult)}</div>`);
            pop_element();
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--></div>`);
          pop_element();
        }),
        $$slots: { default: true }
      });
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
