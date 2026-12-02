import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification } from "./index2.js";
import { C as ChangelogEntryWrapper } from "./ChangelogEntryWrapper.js";
import { O as OuterLink } from "./OuterLink.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
__8_md[FILENAME] = "changelogs/7.8.md";
const metadata = {
  "title": "new years clean up! bug fixes and fresh look for the home page",
  "date": "December 25, 2023",
  "banner": {
    "file": "catroomba.webp",
    "alt": "a cat riding a roomba vacuum"
  }
};
const { title, date, banner } = metadata;
function __8_md($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      ChangelogEntryWrapper($$renderer2, spread_props([
        $$sanitized_props,
        metadata,
        {
          children: prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<p>`);
            push_element($$renderer3, "p", 11, 0);
            $$renderer3.push(`merry christmas and happy new year! this update fixes several (very annoying) bugs to help you enjoy your holidays better.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 12, 0);
            $$renderer3.push(`you might have already noticed, but we’ve refreshed the home page on desktop and mobile! less space wasted, more pleasant to look at. let us know if you like it or not :D</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 13, 0);
            $$renderer3.push(`service improvements:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 14, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 15, 0);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/issues/264",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->#264`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> anything that includes a period in the url should be possible to download (including instagram stories).</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 19, 0);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/issues/273",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->#273`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> soundcloud: falling back to mp3 instead of refusing to download the song at all.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 23, 0);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/issues/275",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->#275`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> youtube: query parameters are parsed and handled correctly, all links should be supported, no matter where v query is located.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 27, 0);
            $$renderer3.push(`tlds are parsed and validated correctly (e.g. “pinterest.co.uk” works now).</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 28, 0);
            $$renderer3.push(`fixvx.com links are now supported.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 30, 0);
            $$renderer3.push(`interface improvements:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 31, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 32, 0);
            $$renderer3.push(`cleaner and more consistent home page layout.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 33, 0);
            $$renderer3.push(`cleaned up support section in “about”. also includes a link to the status page.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 35, 0);
            $$renderer3.push(`internal improvements:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 36, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 37, 0);
            $$renderer3.push(`urls, subdomains, and tlds are properly validated.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 38, 0);
            $$renderer3.push(`minor clean up.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 40, 0);
            $$renderer3.push(`changes since 7.7:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 41, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 42, 0);
            $$renderer3.push(`made terms and ethics more descriptive.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 43, 0);
            $$renderer3.push(`fix only affected twitter videos.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 44, 0);
            $$renderer3.push(`fixed quick ⌘+V pasting on mac.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 45, 0);
            $$renderer3.push(`now catching even more youtube-related errors.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 47, 0);
            $$renderer3.push(`this might not seem like a lot, but even smaller changes make a difference!</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 48, 0);
            $$renderer3.push(`enjoy this update and the rest of your day :D</p>`);
            pop_element();
          }),
          $$slots: { default: true }
        }
      ]));
    },
    __8_md
  );
}
__8_md.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  __8_md as default,
  metadata
};
//# sourceMappingURL=7.8.js.map
