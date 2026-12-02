import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification } from "./index2.js";
import { C as ChangelogEntryWrapper } from "./ChangelogEntryWrapper.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
__7_md[FILENAME] = "changelogs/7.7.md";
const metadata = {
  "title": "bugfixes and better downloads!",
  "date": "December 2, 2023",
  "banner": {
    "file": "meowthpolishegg.webp",
    "alt": "meowth polishing a togepi egg"
  }
};
const { title, date, banner } = metadata;
function __7_md($$renderer, $$props) {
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
            $$renderer3.push(`this update fixes various issues with supported services. no new features yet, but twitter fix is surely something good to have in the meantime!</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 12, 0);
            $$renderer3.push(`service improvements:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 13, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 14, 0);
            $$renderer3.push(`broken twitter videos are now automatically fixed by cobalt.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 15, 0);
            $$renderer3.push(`all vimeo videos and audios should now be possible to download.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 16, 0);
            $$renderer3.push(`vimeo: fixed short resolution displayed in “basic” and “pretty” filename styles.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 18, 0);
            $$renderer3.push(`interface improvements:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 19, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 20, 0);
            $$renderer3.push(`streamables are now easier to save on ios.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 22, 0);
            $$renderer3.push(`internal improvements:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 23, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 24, 0);
            $$renderer3.push(`port env variable is now not strictly necessary for cobalt to run.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 25, 0);
            $$renderer3.push(`minor clean up.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 27, 0);
            $$renderer3.push(`changes since 7.6:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 28, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 29, 0);
            $$renderer3.push(`fix for an issue related to youtube dubs.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 30, 0);
            $$renderer3.push(`fixed a memory leak related to live renders.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 31, 0);
            $$renderer3.push(`handling all errors related to twitter downloads.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 32, 0);
            $$renderer3.push(`fixed support for reddit links in various languages.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 33, 0);
            $$renderer3.push(`added rich filenames support for twitch clips.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 34, 0);
            $$renderer3.push(`updated support and donation lists.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 36, 0);
            $$renderer3.push(`stay tuned for future updates and have a great day :D</p>`);
            pop_element();
          }),
          $$slots: { default: true }
        }
      ]));
    },
    __7_md
  );
}
__7_md.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  __7_md as default,
  metadata
};
//# sourceMappingURL=7.7.js.map
