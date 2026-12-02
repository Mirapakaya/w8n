import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification } from "./index2.js";
import { C as ChangelogEntryWrapper } from "./ChangelogEntryWrapper.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
__7_md[FILENAME] = "changelogs/3.7.md";
const metadata = {
  "title": "support for multi media tweets is here!",
  "date": "Oct 9, 2022"
};
const { title, date } = metadata;
function __7_md($$renderer, $$props) {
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
            $$renderer3.push(`cobalt now lets you save any of the videos or gifs in a tweet. even if there are many of them.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 12, 0);
            $$renderer3.push(`simply paste a link like you’d usually do and cobalt will ask what exactly you want to save.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 13, 0);
            $$renderer3.push(`FIREFOX USERS: if you have strict tracking protection on, you might wanna turn it off for cobalt, or else twitter video previews won’t load. firefox filters out twitter image cdn as if it was a tracker, which it’s not. it’s a false-positive.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 14, 0);
            $$renderer3.push(`however, you can leave it on if you’re fine with blank squares and video numbers. i have thought of that in prior, you’re welcome.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 15, 0);
            $$renderer3.push(`other changes:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 16, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 17, 0);
            $$renderer3.push(`repurposed ex tiktok-only image picker to be dynamic and adapt depending on content to pick. that’s exactly how twitter multi media downloads work.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 18, 0);
            $$renderer3.push(`cobalt is now properly viewable on phones with tiny screens, such as first gen iphone se.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 19, 0);
            $$renderer3.push(`scrollbars now should be visible only where they’re needed.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 20, 0);
            $$renderer3.push(`brought back proper twitter api, because other one doesn’t have multi media stuff (at least yet).</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 21, 0);
            $$renderer3.push(`cleaned up some internal files, including main frontend js file.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 22, 0);
            $$renderer3.push(`reorganized some files in project directory, now you won’t get lost when contributing or just looking through cobalt’s code.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
          }),
          $$slots: { default: true }
        }
      ]));
    },
    __7_md
  );
}
__7_md.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  __7_md as default,
  metadata
};
//# sourceMappingURL=3.7.js.map
