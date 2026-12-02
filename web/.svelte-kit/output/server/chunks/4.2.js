import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification } from "./index2.js";
import { C as ChangelogEntryWrapper } from "./ChangelogEntryWrapper.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
__2_md[FILENAME] = "changelogs/4.2.md";
const metadata = {
  "title": "optimized quality picking and 8k video support",
  "date": "Nov 4, 2022"
};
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
            $$renderer3.push(`this update fixes quality picking that was accidentally broken in 4.0 update.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 13, 0);
            $$renderer3.push(`you now can download videos in 8k from youtube. why would you that? no idea. but i’m more than happy to give you this option.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 14, 0);
            $$renderer3.push(`default video quality for downloads from pc is now 1440p, and 720p for phones.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 15, 0);
            $$renderer3.push(`default video format is now mp4 for everyone.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 16, 0);
            $$renderer3.push(`default audio format is now mp3 for everyone.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 18, 0);
            $$renderer3.push(`you can always change new defaults back to whatever you prefer in settings.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 19, 0);
            $$renderer3.push(`other changes:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 20, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 21, 0);
            $$renderer3.push(`added more clarity to quality picker description.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 22, 0);
            $$renderer3.push(`youtube video codecs are now right in the picker.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 23, 0);
            $$renderer3.push(`setup script is now easier to understand.</li>`);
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
//# sourceMappingURL=4.2.js.map
