import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification } from "./index2.js";
import { C as ChangelogEntryWrapper } from "./ChangelogEntryWrapper.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
__5_md[FILENAME] = "changelogs/3.5.md";
const metadata = {
  "title": "ui revamp and usability improvements",
  "date": "Sep 8, 2022"
};
const { title, date } = metadata;
function __5_md($$renderer, $$props) {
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
            $$renderer3.push(`cobalt now lets you paste the link in your clipboard and download the file in a single press of a button.if your clipboard’s latest content isn’t a valid url, cobalt won’t process or paste it. you can also hide the clipboard button in settings if you want to.
unfortunately, the clipboard feature is not available to firefox users because mozilla didn’t add proper support for clipboard api.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 15, 0);
            $$renderer3.push(`there’s now a button to quickly clean the input area, right next to download button. it’s really useful in case when you want to quickly save a bunch of videos and don’t want to bother selecting text.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 16, 0);
            $$renderer3.push(`keyboard shortcuts! you love them, i love them, and now we can use them to perform quick actions in cobalt. use ctrl+v combo to paste the link without focusing the input area; press escape key to close the active popup or clean the input area; and if you didn’t know, you can also press enter to download content from the link.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 18, 0);
            $$renderer3.push(`new looks:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 19, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 20, 0);
            $$renderer3.push(`main box has been revamped. it has lost its border, thick padding, and now feels light and fresh.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 21, 0);
            $$renderer3.push(`download button is now prettier, and has been tuned to make >> look just like the logo.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 22, 0);
            $$renderer3.push(`buttons on the bottom now actually look like buttons and are way more descriptive. no more #@+?$ bullshit. it’s way easier to see and understand what each of them does.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 23, 0);
            $$renderer3.push(`bottom buttons are prettier and easier to use on a phone. they’re bigger and stretch out to sides, making them easier to press.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 25, 0);
            $$renderer3.push(`fixes:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 26, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 27, 0);
            $$renderer3.push(`it’s now impossible to overlap multiple popups at once. no more mess if you decide to explore popups while waiting for request to process.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 28, 0);
            $$renderer3.push(`popup tabs have been slightly moved down to prevent popup content overlapping.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 29, 0);
            $$renderer3.push(`ui scalability has been improved.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
          }),
          $$slots: { default: true }
        }
      ]));
    },
    __5_md
  );
}
__5_md.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  __5_md as default,
  metadata
};
//# sourceMappingURL=3.5.js.map
