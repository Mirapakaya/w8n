import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification } from "./index2.js";
import { C as ChangelogEntryWrapper } from "./ChangelogEntryWrapper.js";
import { O as OuterLink } from "./OuterLink.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
__4_md[FILENAME] = "changelogs/3.4.md";
const metadata = {
  "title": "tiktok images and better localization",
  "date": "Sep 3, 2022"
};
const { title, date } = metadata;
function __4_md($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      ChangelogEntryWrapper($$renderer2, spread_props([
        $$sanitized_props,
        metadata,
        {
          children: prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<ul>`);
            push_element($$renderer3, "ul", 11, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 12, 0);
            $$renderer3.push(`added ability to save images from tiktok conveniently, and without watermarks.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 13, 0);
            $$renderer3.push(`it’s now way easier to contribute translations to cobalt. read more on how to do it `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt#how-to-contribute-translations",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->on github`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->. in short, you don’t need to fork the repo anymore, everything is handled through crowdin :D</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 17, 0);
            $$renderer3.push(`updated readme in github repo to make it easier to read and understand.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 18, 0);
            $$renderer3.push(`began to add more descriptive errors, more to come soon.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 20, 0);
            $$renderer3.push(`internal stuff:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 21, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 22, 0);
            $$renderer3.push(`remade entirety of tiktok module and merged it with douyin one. now both (basically identical) platforms have perfect parity of download features.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 23, 0);
            $$renderer3.push(`cleaned up the twitter module, now it’s way more compact and easy to read.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 24, 0);
            $$renderer3.push(`moved changelog out of english localization.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 25, 0);
            $$renderer3.push(`other small improvements and fixes.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
          }),
          $$slots: { default: true }
        }
      ]));
    },
    __4_md
  );
}
__4_md.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  __4_md as default,
  metadata
};
//# sourceMappingURL=3.4.js.map
