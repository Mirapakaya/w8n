import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification } from "./index2.js";
import { C as ChangelogEntryWrapper } from "./ChangelogEntryWrapper.js";
import { O as OuterLink } from "./OuterLink.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
__3_md[FILENAME] = "changelogs/4.3.md";
const metadata = {
  "title": "developers, developers, developers, developers",
  "date": "Nov 12, 2022",
  "banner": {
    "file": "developers.webp",
    "alt": 'steve ballmer going "developers, developers, developers"'
  }
};
const { title, date, banner } = metadata;
function __3_md($$renderer, $$props) {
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
            $$renderer3.push(`this update features a TON of improvements.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 12, 0);
            OuterLink($$renderer3, {
              href: "https://www.youtube.com/watch?v=SaVTHG-Ev4k",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->developers`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->, you now can rely on cobalt for getting content from social media. the api has been revamped and `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/tree/main/docs/api.md",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->documentation`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> is now available. you can read more about API changes down below. go crazy, and have fun :D</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 19, 0);
            $$renderer3.push(`if you’re not a developer, here’s a list of changes that you probably care about:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 20, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 21, 0);
            $$renderer3.push(`rate limit is now approximately 8 times bigger. no more waiting, even if you want to download entirety of your tiktok “for you” page.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 22, 0);
            $$renderer3.push(`some updates will now have expressive banners, just like this one.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 23, 0);
            $$renderer3.push(`fixed what was causing an error when a youtube video had no description.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 24, 0);
            $$renderer3.push(`mp4 format button text should now be displayed properly, no matter if you touched the switcher or not.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 26, 0);
            $$renderer3.push(`next, the star of this update — improved api!</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 27, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 28, 0);
            $$renderer3.push(`main endpoint now uses POST method instead of GET.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 29, 0);
            $$renderer3.push(`internal variables for preferences have been updated to be consistent and easier to understand.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 30, 0);
            $$renderer3.push(`ip address is now hashed right upon request, not somewhere deep inside the code.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 31, 0);
            $$renderer3.push(`global stream salt variable is no longer unnecessarily passed over a billion functions.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 32, 0);
            $$renderer3.push(`url and picker keys are now separate in the json response.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 33, 0);
            $$renderer3.push(`cobalt web app now correctly processes responses with “success” status.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 35, 0);
            $$renderer3.push(`if you currently have a siri shortcut or some other script that uses the GET method, make sure to update it soon. this method is deprecated, limited, and will be removed entirely in coming updates.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 36, 0);
            $$renderer3.push(`if you ever make something using cobalt’s api, make sure to mention `);
            OuterLink($$renderer3, {
              href: "https://twitter.com/justusecobalt",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->@justusecobalt`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> on twitter, i would absolutely love to see what you made.</p>`);
            pop_element();
          }),
          $$slots: { default: true }
        }
      ]));
    },
    __3_md
  );
}
__3_md.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  __3_md as default,
  metadata
};
//# sourceMappingURL=4.3.js.map
