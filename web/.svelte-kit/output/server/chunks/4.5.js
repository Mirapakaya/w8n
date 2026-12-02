import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification } from "./index2.js";
import { C as ChangelogEntryWrapper } from "./ChangelogEntryWrapper.js";
import { O as OuterLink } from "./OuterLink.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
__5_md[FILENAME] = "changelogs/4.5.md";
const metadata = {
  "title": "better, faster, stronger, stable",
  "date": "Dec 6, 2022",
  "banner": { "file": "meowthstrong.webp", "alt": "meowth stretching" }
};
const { title, date, banner } = metadata;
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
            $$renderer3.push(`your favorite social media downloader just got even better! this update includes a ton of improvements and fixes.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 12, 0);
            $$renderer3.push(`in fact, there are so many changes, i had to split them in sections.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 13, 0);
            $$renderer3.push(`service-related improvements:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 14, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 15, 0);
            $$renderer3.push(`vimeo module has been revamped, all sorts of videos should now be supported.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 16, 0);
            $$renderer3.push(`vimeo audio downloads! you now can download audios from more recent videos.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 17, 0);
            $$renderer3.push(`cobalt now supports all sorts of tumblr links. (even those scary ones from the mobile app)</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 18, 0);
            $$renderer3.push(`vk clips support has been fixed. they rolled back the separation of videos and clips, so i had to do the same.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 19, 0);
            $$renderer3.push(`youtube videos with community warnings should now be possible to download.
user interface improvements:</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 21, 0);
            $$renderer3.push(`list of supported services is now MUCH easier to read.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 22, 0);
            $$renderer3.push(`banners in changelog history should no longer overlap each other.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 23, 0);
            $$renderer3.push(`bullet points! they have a bit of extra padding, so it makes them stand out of the rest of text.
internal improvements:</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 25, 0);
            $$renderer3.push(`cobalt will now match the link to regex when using ?u= query for autopasting it into input area.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 26, 0);
            $$renderer3.push(`better rate limiting: limiting now is done per minute, not per 20 minutes. this ensures less waiting and less attack area for request spammers.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 27, 0);
            $$renderer3.push(`moved to my own fork of ytdl-core, cause main project seems to have been abandoned. go check it out on `);
            OuterLink($$renderer3, {
              href: "https://github.com/wukko/better-ytdl-core",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->github`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> or `);
            OuterLink($$renderer3, {
              href: "https://www.npmjs.com/package/better-ytdl-core",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->npm`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->!</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 34, 0);
            $$renderer3.push(`ALL user inputs are now properly sanitized on the server. that includes variables for POST api method, too.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 35, 0);
            $$renderer3.push(`“got” package has been (mostly) replaced by native fetch api. this should greatly reduce ram usage.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 36, 0);
            $$renderer3.push(`all unnecessary duplications of module imports have been gotten rid of. no more error passing strings from inside of service modules. you don’t make mistakes only if you don’t do anything, right?</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 37, 0);
            $$renderer3.push(`other code optimizations. there’s less clutter overall.
huge update, right? seems like everything’s fixed now?</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 40, 0);
            $$renderer3.push(`nope, one issue still persists: sometimes youtube server drops packets for an audio file while cobalt’s rendering the video for you. this results in abrupt cuts of audio. if you want to help solving this issue, `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/issues/62",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->please feel free to do it on github!`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----></p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 44, 0);
            $$renderer3.push(`thank you for reading this, and thank you for sticking with cobalt and me.</p>`);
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
//# sourceMappingURL=4.5.js.map
