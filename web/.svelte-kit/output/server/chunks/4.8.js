import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification } from "./index2.js";
import { C as ChangelogEntryWrapper } from "./ChangelogEntryWrapper.js";
import { O as OuterLink } from "./OuterLink.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
__8_md[FILENAME] = "changelogs/4.8.md";
const metadata = {
  "title": "prettier than ever",
  "date": "Jan 29, 2023",
  "banner": {
    "file": "catmakeup.webp",
    "alt": "a cat being brushed with a powder makeup brush"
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
            $$renderer3.push(`this version brings many visual improvements and a completely revamped “about” tab.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 12, 0);
            $$renderer3.push(`what’s new in “about” tab:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 13, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 14, 0);
            $$renderer3.push(`all information is now split into collapsible sections, making it easier to navigate.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 15, 0);
            $$renderer3.push(`added privacy policy to further prove that none of your data is collected.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 16, 0);
            $$renderer3.push(`added emoji to the page title to make it look consistent with other pages.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 17, 0);
            $$renderer3.push(`added mastodon account handle and link.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 18, 0);
            $$renderer3.push(`there are now short notes at the end of each section.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 19, 0);
            $$renderer3.push(`other changes that are too small to describe. just go check it out!</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 21, 0);
            $$renderer3.push(`visual improvements:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 22, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 23, 0);
            $$renderer3.push(`less wasted space: paddings and margins have been reduced and optimized for usability, consistency, and overall beauty.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 24, 0);
            $$renderer3.push(`all `);
            OuterLink($$renderer3, {
              href: "https://youtu.be/dQw4w9WgXcQ",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->links`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> are now in italic. it’s much easier to tell them apart from <span class="text-backdrop">`);
            push_element($$renderer3, "span", 24, 154);
            $$renderer3.push(`regular highlights</span>`);
            pop_element();
            $$renderer3.push(`.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 25, 0);
            $$renderer3.push(`error popup no longer looks broken and out of place.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 26, 0);
            $$renderer3.push(`download popup now has a proper close button, not something from 2.x era.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 27, 0);
            $$renderer3.push(`emoji are no longer selectable or draggable.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 28, 0);
            $$renderer3.push(`better scalability: desktop layout for home screen is shown if device viewport is wide enough to fit in three action buttons.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 29, 0);
            $$renderer3.push(`page shouldn’t look broken on phones in landscape mode (i still highly recommend using cobalt in portrait mode).</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 30, 0);
            $$renderer3.push(`removed bulletpoint padding. it was unnecessary.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 31, 0);
            $$renderer3.push(`updated some service names.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 33, 0);
            $$renderer3.push(`as always, you can suggest features or report bugs on any platform listed in the “support” section of about tab.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 34, 0);
            $$renderer3.push(`thank you for using cobalt. i hope you have a good day :)</p>`);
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
//# sourceMappingURL=4.8.js.map
