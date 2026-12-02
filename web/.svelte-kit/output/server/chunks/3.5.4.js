import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification } from "./index2.js";
import { C as ChangelogEntryWrapper } from "./ChangelogEntryWrapper.js";
import { O as OuterLink } from "./OuterLink.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
__5_4_md[FILENAME] = "changelogs/3.5.4.md";
const metadata = { "title": "tiktok support is back :D", "date": "Sep 21, 2022" };
const { title, date } = metadata;
function __5_4_md($$renderer, $$props) {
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
            $$renderer3.push(`you can download videos, sounds, and images from tiktok again!
huge thank you to `);
            OuterLink($$renderer3, {
              href: "https://github.com/minzique",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->@minzique`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> for finding another api endpoint that works.</p>`);
            pop_element();
          }),
          $$slots: { default: true }
        }
      ]));
    },
    __5_4_md
  );
}
__5_4_md.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  __5_4_md as default,
  metadata
};
//# sourceMappingURL=3.5.4.js.map
