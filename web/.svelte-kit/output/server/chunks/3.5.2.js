import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification } from "./index2.js";
import { C as ChangelogEntryWrapper } from "./ChangelogEntryWrapper.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
__5_2_md[FILENAME] = "changelogs/3.5.2.md";
const metadata = {
  "title": "vk clips support, improved changelog system, and less bugs",
  "date": "Sep 11, 2022"
};
const { title, date } = metadata;
function __5_2_md($$renderer, $$props) {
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
            $$renderer3.push(`new features:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 12, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 13, 0);
            $$renderer3.push(`added support for vk clips. cobalt now lets you download even more cringy videos!</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 14, 0);
            $$renderer3.push(`added update history right to the changelog menu. it’s not loaded by default to minimize page load time, but can be loaded upon pressing a button. probably someone will enjoy this.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 15, 0);
            $$renderer3.push(`as you’ve just read, cobalt now has on-demand blocks. they’re rendered on server upon request and exist to prevent any unnecessary clutter by default. the first feature to use on-demand rendering is history of updates in changelog tab.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 17, 0);
            $$renderer3.push(`changes:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 18, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 19, 0);
            $$renderer3.push(`moved twitter entry to about tab and made it localized.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 20, 0);
            $$renderer3.push(`added clarity to what services exactly are supported in about tab.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 22, 0);
            $$renderer3.push(`bug fixes:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 23, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 24, 0);
            $$renderer3.push(`cobalt should no longer crash to firefox users if they love to play around with user-agent switching.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 25, 0);
            $$renderer3.push(`vk videos of any resolution and aspect ratio should now be downloadable.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 26, 0);
            $$renderer3.push(`vk quality picking has been fixed after vk broke it for parsers on their side.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
          }),
          $$slots: { default: true }
        }
      ]));
    },
    __5_2_md
  );
}
__5_2_md.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  __5_2_md as default,
  metadata
};
//# sourceMappingURL=3.5.2.js.map
