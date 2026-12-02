import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification } from "./index2.js";
import { C as ChangelogEntryWrapper } from "./ChangelogEntryWrapper.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
__4_md[FILENAME] = "changelogs/5.4.md";
const metadata = {
  "title": "instagram support, docker, and more!",
  "date": "Apr 24, 2023",
  "banner": {
    "file": "catphonestand.webp",
    "alt": "a cat holding a phone under its chin while a person plays clash of clans on it"
  }
};
const { title, date, banner } = metadata;
function __4_md($$renderer, $$props) {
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
            $$renderer3.push(`something many of you’ve been waiting for is finally here! try it out and let me know what you think :)</p>`);
            pop_element();
            $$renderer3.push(` <span class="text-backdrop">`);
            push_element($$renderer3, "span", 12, 0);
            $$renderer3.push(`tl;dr:</span>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 13, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 14, 0);
            $$renderer3.push(`added experimental instagram support! download any reels or videos you like, and make sure to report any issues you encounter. yes, you can convert either to audio.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 15, 0);
            $$renderer3.push(`fixed support for on.soundcloud links.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 16, 0);
            $$renderer3.push(`added share button to “how to save?” popup.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 17, 0);
            $$renderer3.push(`added docker support.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 19, 0);
            $$renderer3.push(`service improvements:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 20, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 21, 0);
            $$renderer3.push(`added experimental support for videos from instagram. currently only reels and post videos are downloadable, but i’m looking into ways to save high resolution photos too. if you experience any issues, please report them on either of support platforms.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 22, 0);
            $$renderer3.push(`fixed support for on.soundcloud share links. should work just as well as other versions!</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 23, 0);
            $$renderer3.push(`fixed an issue that made some youtube videos impossible to download.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 25, 0);
            $$renderer3.push(`interface improvements:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 26, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 27, 0);
            $$renderer3.push(`new css-only checkmark! yes, i can’t stop tinkering with it because slight flashing on svg load annoyed me. now it loads instantly (and also looks slightly better).</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 28, 0);
            $$renderer3.push(`fixed copy animation.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 29, 0);
            $$renderer3.push(`minor localization improvements.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 30, 0);
            $$renderer3.push(`fixed the embed logo that i broke somewhere in between 5.3 and 5.4.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 32, 0);
            $$renderer3.push(`internal improvements:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 33, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 34, 0);
            $$renderer3.push(`now using nanoid for live render stream ids.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 35, 0);
            $$renderer3.push(`added support for docker. it’s kind of clumsy because of how i get .git folder inside the container, but if you know how to do it better, feel free to make a pr.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 36, 0);
            $$renderer3.push(`cobalt now checks only for existence of environment variables, not exactly the .env file.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 37, 0);
            $$renderer3.push(`changed the way user ip address is retrieved for instances using cloudflare.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 38, 0);
            $$renderer3.push(`added ability to disable cors, both to setup script and environment variables.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 40, 0);
            $$renderer3.push(`i can’t believe how diverse and widespread cobalt has become. it’s used in all fields: music production, education, content creation, and even game development. <span class="text-backdrop">`);
            push_element($$renderer3, "span", 40, 164);
            $$renderer3.push(`thank you</span>`);
            pop_element();
            $$renderer3.push(`. this is absolutely nuts.
if you don’t mind sharing, please tell me about your use case. i’d really love to hear how you use cobalt and how i could make it even more useful for you.</p>`);
            pop_element();
          }),
          $$slots: { default: true }
        }
      ]));
    },
    __4_md
  );
}
__4_md.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  __4_md as default,
  metadata
};
//# sourceMappingURL=5.4.js.map
