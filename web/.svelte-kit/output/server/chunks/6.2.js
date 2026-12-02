import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification } from "./index2.js";
import { C as ChangelogEntryWrapper } from "./ChangelogEntryWrapper.js";
import { O as OuterLink } from "./OuterLink.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
__2_md[FILENAME] = "changelogs/6.2.md";
const metadata = {
  "title": "all network issues have been fixed!",
  "date": "June 27 2023",
  "banner": {
    "file": "meowthhammer.webp",
    "alt": "meowth plush holding a hammer in real life"
  }
};
const { title, date, banner } = metadata;
function __2_md($$renderer, $$props) {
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
            $$renderer3.push(`hey! there have been some hiccups in cobalt’s stability lately, i was going through finals while trying to scale up the infrastructure, and that didn’t really work out, lol.
BUT i’m happy to announce that i’ve optimized all nodes! <span class="text-backdrop">`);
            push_element($$renderer3, "span", 12, 57);
            $$renderer3.push(`there should no longer be any networking issues</span>`);
            pop_element();
            $$renderer3.push(`.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 13, 0);
            $$renderer3.push(`enjoy stable experience while i work in background to make cobalt even better :)</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 14, 0);
            $$renderer3.push(`here’s what’s new in this update:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 15, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 16, 0);
            $$renderer3.push(`better button contrast in both themes.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 17, 0);
            $$renderer3.push(`button highlight in light theme now actually looks like a highlight.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 18, 0);
            $$renderer3.push(`removed ip gate for streamables and updated privacy policy to reflect this change.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 19, 0);
            $$renderer3.push(`streamable links now last for 20 seconds instead of 2 minutes.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 20, 0);
            $$renderer3.push(`cleaned up stream verification algorithm. now the same function doesn’t run 4 times in a row.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 21, 0);
            $$renderer3.push(`removed deprecated way of hosting a cobalt instance.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 23, 0);
            $$renderer3.push(`thank you for sticking with cobalt, and i hope you have a great day :D</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 24, 0);
            $$renderer3.push(`banner photo is by `);
            OuterLink($$renderer3, {
              href: "https://twitter.com/halftroller",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->@halftroller`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> on twitter, thank you so much!</p>`);
            pop_element();
          }),
          $$slots: { default: true }
        }
      ]));
    },
    __2_md
  );
}
__2_md.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  __2_md as default,
  metadata
};
//# sourceMappingURL=6.2.js.map
