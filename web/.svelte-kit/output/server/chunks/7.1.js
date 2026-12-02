import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification } from "./index2.js";
import { C as ChangelogEntryWrapper } from "./ChangelogEntryWrapper.js";
import { O as OuterLink } from "./OuterLink.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
__1_md[FILENAME] = "changelogs/7.1.md";
const metadata = {
  "title": "instagram, streamable, video metadata, and more!",
  "date": "August 20, 2023",
  "banner": {
    "file": "meowthproductions.webp",
    "alt": "meowth roaring in a fancy circle, à la MGM studios intro"
  }
};
const { title, date, banner } = metadata;
function __1_md($$renderer, $$props) {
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
            $$renderer3.push(`service improvements:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 12, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 13, 0);
            $$renderer3.push(`extended instagram support: high quality photos, videos, reels. everything should work without any issues, enjoy! :)</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 14, 0);
            $$renderer3.push(`added support for streamable.com (thanks to `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/pull/179",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->#179`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->)</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 18, 0);
            $$renderer3.push(`added video metadata to youtube videos.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 19, 0);
            $$renderer3.push(`fixed vk video downloads.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 20, 0);
            $$renderer3.push(`vxtwitter links are now supported.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 21, 0);
            $$renderer3.push(`fixed support for youtube audio dubs.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 23, 0);
            $$renderer3.push(`ui improvements:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 24, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 25, 0);
            $$renderer3.push(`fixed picker popup: it’s now scrollable in all cases and clickable areas don’t overlap each other.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 27, 0);
            $$renderer3.push(`backend improvements:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 28, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 29, 0);
            $$renderer3.push(`cobalt will now let you know if something goes wrong during video download instead of nuking the stream.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 30, 0);
            $$renderer3.push(`added support for cookies (thanks to `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/pull/177",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->#177`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->)</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 34, 0);
            $$renderer3.push(`replaced got with undici (thanks to `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/pull/182",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->#182`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->). downloads should be slightly faster and clean of garbage in headers.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 39, 0);
            $$renderer3.push(`internal improvements:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 40, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 41, 0);
            $$renderer3.push(`moved host overrides into its own module.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 42, 0);
            $$renderer3.push(`minor clean ups.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 44, 0);
            $$renderer3.push(`even more cool stuff is coming in future updates! thank you for using cobalt :D</p>`);
            pop_element();
          }),
          $$slots: { default: true }
        }
      ]));
    },
    __1_md
  );
}
__1_md.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  __1_md as default,
  metadata
};
//# sourceMappingURL=7.1.js.map
