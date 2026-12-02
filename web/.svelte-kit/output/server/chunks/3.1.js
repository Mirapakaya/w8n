import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification } from "./index2.js";
import { C as ChangelogEntryWrapper } from "./ChangelogEntryWrapper.js";
import { O as OuterLink } from "./OuterLink.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
__1_md[FILENAME] = "changelogs/3.1.md";
const metadata = {
  "title": "small quality of life improvements",
  "date": "Aug 16, 2022"
};
const { title, date } = metadata;
function __1_md($$renderer, $$props) {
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
            $$renderer3.push(`tiktok videos can now be downloaded without watermark, you just have to enable it in video settings (+)!</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 13, 0);
            $$renderer3.push(`you now can pass “u” query to main website to fill out the input area right away (co.wukko.me?u=your_link_here).</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 14, 0);
            $$renderer3.push(`added ability to select text in certain areas of website.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 15, 0);
            $$renderer3.push(`some internal stuff has been cleaned up.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 17, 0);
            $$renderer3.push(`follow cobalt’s twitter account for polls, updates, and more: `);
            OuterLink($$renderer3, {
              href: "https://twitter.com/justusecobalt",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->@justusecobalt`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----></p>`);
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
//# sourceMappingURL=3.1.js.map
