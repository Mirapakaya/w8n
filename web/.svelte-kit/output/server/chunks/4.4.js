import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification } from "./index2.js";
import { C as ChangelogEntryWrapper } from "./ChangelogEntryWrapper.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
__4_md[FILENAME] = "changelogs/4.4.md";
const metadata = {
  "title": "over 1 million monthly requests. thank you.",
  "date": "Nov 20, 2022",
  "banner": {
    "file": "onemillionr.webp",
    "alt": "cobalt logo and a confetti emoji"
  }
};
const { title, date, banner } = metadata;
function __4_md($$renderer, $$props) {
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
            $$renderer3.push(`this is a huge milestone for me, i cannot express enough how grateful i am for each and every one of you.
thank you for using cobalt, and thank you for showing that people love the web that’s friendly and bullshit-free. i’m hoping to never disappoint you in the future and keep up the good work.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 13, 0);
            $$renderer3.push(`thank you &lt;3</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 14, 0);
            $$renderer3.push(`if you want to thank ME, check out the renovated donations tab, which now is also linked alongside bottom action buttons.</p>`);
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
//# sourceMappingURL=4.4.js.map
