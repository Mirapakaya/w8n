import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification } from "./index2.js";
import { C as ChangelogEntryWrapper } from "./ChangelogEntryWrapper.js";
import { O as OuterLink } from "./OuterLink.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
__6_md[FILENAME] = "changelogs/7.6.md";
const metadata = {
  "title": "customizable file names, instagram stories, and first cobalt sponsor!",
  "date": "October 15, 2023",
  "banner": {
    "file": "meowthcenter.webp",
    "alt": "meowth plush in a datacenter wearing a hardhat, wielding a hammer"
  }
};
const { title, date, banner } = metadata;
function __6_md($$renderer, $$props) {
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
            $$renderer3.push(`as many have (very) often requested, cobalt now lets you pick between several file name format styles!
go to <span class="text-backdrop">`);
            push_element($$renderer3, "span", 12, 6);
            $$renderer3.push(`settings > other</span>`);
            pop_element();
            $$renderer3.push(` and change it to whichever you like! there’s a preview of each style, so you know how exactly files are gonna look like.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 13, 0);
            $$renderer3.push(`if you liked file names the way they were before, don’t worry: classic style is still the default :)</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 14, 0);
            $$renderer3.push(`on a different but not any less important note: cobalt is now sponsored by `);
            OuterLink($$renderer3, {
              href: "https://royalehosting.net/",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->royalehosting.net`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->!
overall service performance and stability is gonna be better, but also more content will be possible to download thanks to geniuine server locations. and yes, still no ads or trackers.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 19, 0);
            $$renderer3.push(`this update also includes a bunch of other changes, check them out:</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 20, 0);
            $$renderer3.push(`service improvements:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 21, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 22, 0);
            $$renderer3.push(`added support for instagram stories thanks to `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/pull/194",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->#194`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 26, 0);
            $$renderer3.push(`fixed reddit support thanks to `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/pull/221",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->#221`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 30, 0);
            $$renderer3.push(`added support for rich file names for youtube, vimeo, soundcloud, rutube, and vk.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 31, 0);
            $$renderer3.push(`numbers and emoji no longer disappear from file name and metadata.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 32, 0);
            $$renderer3.push(`mute and audio dub file name tags don’t appear together anymore.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 33, 0);
            $$renderer3.push(`youtube: dub file name tag doesn’t appear anymore if audio track is default.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 35, 0);
            $$renderer3.push(`interface improvements:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 36, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 37, 0);
            $$renderer3.push(`added a list of sponsors to about tab. if you host an instance, it’s disabled by default, but can be enabled with showSponsors env variable.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 38, 0);
            $$renderer3.push(`about button now opens about tab when no new changelog is available.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 39, 0);
            $$renderer3.push(`fixed download button thickness on ios.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 41, 0);
            $$renderer3.push(`you now can reach out to cobalt via email for support! it’s located in the about tab along with other socials, such as discord.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 42, 0);
            $$renderer3.push(`i hope you enjoy this long-awaited update and have a blissful day :D</p>`);
            pop_element();
          }),
          $$slots: { default: true }
        }
      ]));
    },
    __6_md
  );
}
__6_md.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  __6_md as default,
  metadata
};
//# sourceMappingURL=7.6.js.map
