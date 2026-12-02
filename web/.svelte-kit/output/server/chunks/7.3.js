import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification } from "./index2.js";
import { C as ChangelogEntryWrapper } from "./ChangelogEntryWrapper.js";
import { O as OuterLink } from "./OuterLink.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
__3_md[FILENAME] = "changelogs/7.3.md";
const metadata = {
  "title": "extended video length limit, metadata toggle, ui improvements, and more!",
  "date": "September 6, 2023",
  "banner": {
    "file": "meowthsnap.webp",
    "alt": "cartoon meowth pointing paw dramatically and saying something"
  }
};
const { title, date, banner } = metadata;
function __3_md($$renderer, $$props) {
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
            $$renderer3.push(`this update gives cobalt a sharp look in chromium browsers and makes it even more useful than before. check out the full changelog below!</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 12, 0);
            $$renderer3.push(`service improvements:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 13, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 14, 0);
            $$renderer3.push(`increased video length limit from 3 hours to 5 hours. feel free to download lectures you need :)</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 15, 0);
            $$renderer3.push(`you can now disable file metadata in settings.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 16, 0);
            $$renderer3.push(`fixed a bug which previously caused some downloads to end up being 0 bytes.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 18, 0);
            $$renderer3.push(`ui improvements:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 19, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 20, 0);
            $$renderer3.push(`fixed clickable area for urgent notice (text on top).</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 21, 0);
            $$renderer3.push(`fixed blurry header in chrome.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 22, 0);
            $$renderer3.push(`fixed blurry tab bar in chrome.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 23, 0);
            $$renderer3.push(`fixed blurry switches in chrome.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 24, 0);
            $$renderer3.push(`fixed weirdly rounded corners in popups.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 25, 0);
            $$renderer3.push(`fixed 1px gap on edges of various elements in popup in chrome.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 26, 0);
            $$renderer3.push(`fixed overscrolling in other settings tab on ios.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 27, 0);
            $$renderer3.push(`fixed unexpected button highlight effect on phones.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 28, 0);
            $$renderer3.push(`removed outdated fixes for tiny screens.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 30, 0);
            $$renderer3.push(`other improvements:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 31, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 32, 0);
            $$renderer3.push(`cobalt web &amp; api start faster than before, additional preparation functions aren’t unexpectedly run anymore.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 33, 0);
            $$renderer3.push(`cobalt is now available as a docker package. check it out on `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/pkgs/container/cobalt",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->github`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 38, 0);
            $$renderer3.push(`thank you for being here. i hope you have a great day :D</p>`);
            pop_element();
          }),
          $$slots: { default: true }
        }
      ]));
    },
    __3_md
  );
}
__3_md.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  __3_md as default,
  metadata
};
//# sourceMappingURL=7.3.js.map
