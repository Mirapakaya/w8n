import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification } from "./index2.js";
import { C as ChangelogEntryWrapper } from "./ChangelogEntryWrapper.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
__0_md[FILENAME] = "changelogs/5.0.md";
const metadata = {
  "title": "it's all about attention to detail!",
  "date": "Feb 13, 2023",
  "banner": {
    "file": "valentines.webp",
    "alt": "relaxed meowth with sakura petals falling in front of them"
  }
};
const { title, date, banner } = metadata;
function __0_md($$renderer, $$props) {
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
            $$renderer3.push(`happy valentine’s day! i have an update for you, as a gift :D</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 12, 0);
            $$renderer3.push(`tl;dr: added support for <span class="text-backdrop">`);
            push_element($$renderer3, "span", 12, 28);
            $$renderer3.push(`reddit gifs</span>`);
            pop_element();
            $$renderer3.push(`, fixed douyin downloads, fixed vimeo quality picking, revamped entirety of codebase, and many other fixes.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 13, 0);
            $$renderer3.push(`here’s more info:</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 14, 0);
            $$renderer3.push(`this update is mostly about cleaning up and polishing the codebase, but it also has some new features. here’s what’s up:</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 15, 0);
            $$renderer3.push(`service-related improvements:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 16, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 17, 0);
            $$renderer3.push(`you now can download gifs from reddit!</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 18, 0);
            $$renderer3.push(`attempting to download a video from douyin no longer throws an error (bytedance changed the api endpoint, yet again).</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 19, 0);
            $$renderer3.push(`fixed quality picking for vimeo downloads.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 20, 0);
            $$renderer3.push(`fixed length limit check in vimeo module.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 21, 0);
            $$renderer3.push(`fixed support for “user view” vk clips links.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 22, 0);
            $$renderer3.push(`various twitter errors are now displayed correctly instead of falling back to the default error.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 23, 0);
            $$renderer3.push(`state of all services is now tested on each commit.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 25, 0);
            $$renderer3.push(`ui improvements:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 26, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 27, 0);
            $$renderer3.push(`cobalt social links no longer disappear if you have an aggressive ad blocking extension installed.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 28, 0);
            $$renderer3.push(`various localization improvements for both english and russian.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 29, 0);
            $$renderer3.push(`changed some service aliases to display full list of supported downloads.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 30, 0);
            $$renderer3.push(`added current branch information to version text (in settings).</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 31, 0);
            $$renderer3.push(`fixed typos in older changelogs.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 33, 0);
            $$renderer3.push(`internal improvements:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 34, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 35, 0);
            $$renderer3.push(`<span class="text-backdrop">`);
            push_element($$renderer3, "span", 36, 0);
            $$renderer3.push(`everything</span>`);
            pop_element();
            $$renderer3.push(` has been sanitized, improved, and refactored. code is now much easier to read and maintain.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 38, 0);
            $$renderer3.push(`rewrote and/or optimized all modules that were messy or inefficient.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 39, 0);
            $$renderer3.push(`all git interaction functions now store info in cache instead of fetching it every time the function is called.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 40, 0);
            $$renderer3.push(`added a test script that checks functionality of all supported services.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 41, 0);
            $$renderer3.push(`updated deepsource config. checks are more accurate now.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 42, 0);
            $$renderer3.push(`requests from internet explorer are now dropped entirely instead of redirecting people stuck in 90s to a proper browser download page. this was done to avoid (my) personal bias towards browsers.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 44, 0);
            $$renderer3.push(`i put a ton of effort into this version, and i hope you like it as much as i do.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 45, 0);
            $$renderer3.push(`thank you for using cobalt. there’s so much more to come :)</p>`);
            pop_element();
          }),
          $$slots: { default: true }
        }
      ]));
    },
    __0_md
  );
}
__0_md.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  __0_md as default,
  metadata
};
//# sourceMappingURL=5.0.js.map
