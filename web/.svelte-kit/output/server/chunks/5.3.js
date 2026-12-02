import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification } from "./index2.js";
import { C as ChangelogEntryWrapper } from "./ChangelogEntryWrapper.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
__3_md[FILENAME] = "changelogs/5.3.md";
const metadata = {
  "title": "better looks, better feel",
  "date": "Apr 3, 2023",
  "banner": {
    "file": "cattired.webp",
    "alt": "a cat laying on a sofa face down, wiggling its tail"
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
            $$renderer3.push(`this update isn’t as big as previous ones, but it still greatly enhances the cobalt experience.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 12, 0);
            $$renderer3.push(`here’s what’s up:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 13, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 14, 0);
            $$renderer3.push(`new mode switcher! elegant and 100% clear. should no longer cause any confusion. let me know if you like it better this way :D</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 15, 0);
            $$renderer3.push(`wide paste button on mobile is back, but now it’s even closer to your finger.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 16, 0);
            $$renderer3.push(`removed the weird grey chin on changelog banners.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 17, 0);
            $$renderer3.push(`removed left-handed layout toggle since it is no longer needed.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 18, 0);
            $$renderer3.push(`fixed input area display in chromium 112+.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 19, 0);
            $$renderer3.push(`centered the main action box.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 20, 0);
            $$renderer3.push(`cleaned up css of main action box to get rid of tricks and ensure correct display on all devices.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 21, 0);
            $$renderer3.push(`fixed a bug that’d cause notifications dots to disappear when an unrelated checkbox was checked.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 23, 0);
            $$renderer3.push(`hopefully from now on i’ll focus on adding support for more services.
thank you for using cobalt. stay cool :)</p>`);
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
//# sourceMappingURL=5.3.js.map
