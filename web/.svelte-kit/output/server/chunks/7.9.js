import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification } from "./index2.js";
import { C as ChangelogEntryWrapper } from "./ChangelogEntryWrapper.js";
import { O as OuterLink } from "./OuterLink.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
__9_md[FILENAME] = "changelogs/7.9.md";
const metadata = {
  "title": "twitter gifs, pinterest, ok.ru, and more!",
  "date": "January 17, 2024",
  "banner": {
    "file": "meowthball.webp",
    "alt": "meowth rolling on a big catnip ball"
  }
};
const { title, date, banner } = metadata;
function __9_md($$renderer, $$props) {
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
            $$renderer3.push(`yes, you read that right. cobalt now lets you convert any twitter gif to an actual .gif file! (finally)
just go to settings and enable this feature :)</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 13, 0);
            $$renderer3.push(`service improvements:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 14, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 15, 0);
            $$renderer3.push(`added an option to `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/issues/250",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->convert gifs from twitter`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> into actual .gif format. files will be bigger and lower quality, but maybe you want that.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 19, 0);
            $$renderer3.push(`pinterest support has been completely redone, now all videos (`);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/issues/160",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->and even pin.it links`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->) are supported.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 23, 0);
            $$renderer3.push(`added `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/issues/322",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->support for ok.ru`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> in case you’re a russian grandma.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 27, 0);
            $$renderer3.push(`now processing `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/issues/318",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->all reddit links`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> (including old.reddit.com).</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 31, 0);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/issues/316",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->instagram live vods`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> are now supported.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 35, 0);
            $$renderer3.push(`fixed a `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/issues/289",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->rare vimeo bug`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> related to 1440p videos.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 40, 0);
            $$renderer3.push(`other improvements:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 41, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 42, 0);
            $$renderer3.push(`ui fade in animation is no longer present if you’ve disabled animations.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 43, 0);
            $$renderer3.push(`all images now have alt descriptions.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 44, 0);
            $$renderer3.push(`cobalt html is now `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/issues/317",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->biblically correct`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> and follows the html spec.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 48, 0);
            $$renderer3.push(`lots of cleaning up.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 50, 0);
            $$renderer3.push(`patches since 7.8:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 51, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 52, 0);
            $$renderer3.push(`shift+key `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/issues/288",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->shortcuts are now ignored`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> if url bar is focused.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 56, 0);
            $$renderer3.push(`longer soundcloud links are now supported, also catching more tiktok-related errors.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 57, 0);
            $$renderer3.push(`removed mastodon from support links as that account is no longer active.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 58, 0);
            $$renderer3.push(`added ability to download a specific video from multi media tweets and support for /mediaViewer links.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 59, 0);
            $$renderer3.push(`fixed `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/issues/309",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->modal blurriness`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> in chromium.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 63, 0);
            $$renderer3.push(`minor html changes (road to biblically correct one).</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 65, 0);
            $$renderer3.push(`lots of long-awaited updates (especially twitter gifs), hope you enjoy them and have a great day :D</p>`);
            pop_element();
          }),
          $$slots: { default: true }
        }
      ]));
    },
    __9_md
  );
}
__9_md.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  __9_md as default,
  metadata
};
//# sourceMappingURL=7.9.js.map
