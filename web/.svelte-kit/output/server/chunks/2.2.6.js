import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification } from "./index2.js";
import { C as ChangelogEntryWrapper } from "./ChangelogEntryWrapper.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
__2_6_md[FILENAME] = "changelogs/2.2.6.md";
const metadata = { "title": "tiktok is back!", "date": "Jul 28, 2022" };
const { title, date } = metadata;
function __2_6_md($$renderer, $$props) {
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
            $$renderer3.push(`added support for tiktok (images won’t work, they’re only accessible through the app)</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 13, 0);
            $$renderer3.push(`hopefully main input bar is now not rounded on ios, i fucking hate apple</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 14, 0);
            $$renderer3.push(`if service is not supported, a correlating error will appear, not generic one</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 15, 0);
            $$renderer3.push(`removed duplicates from config that are present in package json already</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 16, 0);
            $$renderer3.push(`tiny bit of clean up</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
          }),
          $$slots: { default: true }
        }
      ]));
    },
    __2_6_md
  );
}
__2_6_md.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  __2_6_md as default,
  metadata
};
//# sourceMappingURL=2.2.6.js.map
