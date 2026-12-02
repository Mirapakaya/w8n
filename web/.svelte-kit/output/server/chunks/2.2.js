import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification } from "./index2.js";
import { C as ChangelogEntryWrapper } from "./ChangelogEntryWrapper.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
__2_md[FILENAME] = "changelogs/2.2.md";
const metadata = { "title": "beginning of 2.2", "date": "Jul 13, 2022" };
const { title, date } = metadata;
function __2_md($$renderer, $$props) {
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
            $$renderer3.push(`added download popup to solve the issue with downloads on ios</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 13, 0);
            $$renderer3.push(`merged big and small popups into one</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 14, 0);
            $$renderer3.push(`made buttons in donation menu act like buttons</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 15, 0);
            $$renderer3.push(`began to clean up localisation</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 16, 0);
            $$renderer3.push(`added ability to embed repo url into localisation strings</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 17, 0);
            $$renderer3.push(`moved ffmpeg args to config for more flexibility (and hopefully future changes)</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 18, 0);
            $$renderer3.push(`removed error response in stream that could result in a crash</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 19, 0);
            $$renderer3.push(`removed notice for ios users from about cause it’s no longer relevant</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 20, 0);
            $$renderer3.push(`made error popup look and act like the rest</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 21, 0);
            $$renderer3.push(`a tiny bit of clean up</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 22, 0);
            $$renderer3.push(`changelog is now made out of latest commit (and doesn’t break)</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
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
//# sourceMappingURL=2.2.js.map
