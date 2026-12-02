import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification } from "./index2.js";
import { C as ChangelogEntryWrapper } from "./ChangelogEntryWrapper.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
__1_md[FILENAME] = "changelogs/4.1.md";
const metadata = {
  "title": "better tiktok image downloads",
  "date": "Oct 27, 2022"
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
            $$renderer3.push(`<p>`);
            push_element($$renderer3, "p", 11, 0);
            $$renderer3.push(`here’s what’s up:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 12, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 13, 0);
            $$renderer3.push(`tiktok images are saved as .jpeg instead of .webp (finally, i know).</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 14, 0);
            $$renderer3.push(`added support for image downloads from douyin.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 15, 0);
            $$renderer3.push(`fixed tiktok audio downloads from the image picker.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 16, 0);
            $$renderer3.push(`emoji in about button now changes on special occasions. be it halloween or christmas, cobalt will change just a tiny bit to fit in :D</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 18, 0);
            $$renderer3.push(`if you’re not caught up with new stuff in cobalt 4.x yet, check out the previous changelog down below. there’s a ton of stuff to like.</p>`);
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
//# sourceMappingURL=4.1.js.map
