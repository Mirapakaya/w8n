import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification } from "./index2.js";
import { C as ChangelogEntryWrapper } from "./ChangelogEntryWrapper.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
__2_md[FILENAME] = "changelogs/5.2.md";
const metadata = {
  "title": "fastest one in the game",
  "date": "Mar 24, 2023",
  "banner": {
    "file": "catspeed.webp",
    "alt": "a cat running very fast in an exercise wheel"
  }
};
const { title, date, banner } = metadata;
function __2_md($$renderer, $$props) {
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
            $$renderer3.push(`hey, notice anything different? well, at very least the page loaded way faster! this update includes many improvements and fixes, but also some new features.</p>`);
            pop_element();
            $$renderer3.push(` <span class="text-backdrop">`);
            push_element($$renderer3, "span", 12, 0);
            $$renderer3.push(`tl;dr:</span>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 13, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 14, 0);
            $$renderer3.push(`twitter retweet links are now supported.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 15, 0);
            $$renderer3.push(`all vimeo videos should now be possible to download.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 16, 0);
            $$renderer3.push(`you now can download audio from vimeo.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 17, 0);
            $$renderer3.push(`it’s now possible to pick between preferred vimeo download method in settings.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 18, 0);
            $$renderer3.push(`fixed issues related to tiktok, twitter, twitter spaces, and vimeo downloads.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 19, 0);
            $$renderer3.push(`overall cobalt performance should be MUCH better.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 21, 0);
            $$renderer3.push(`service improvements:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 22, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 23, 0);
            $$renderer3.push(`added support for twitter retweet links. now all kinds of tweet links are supported.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 24, 0);
            $$renderer3.push(`fixed the issue related to periods in tiktok usernames (#96).</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 25, 0);
            $$renderer3.push(`fixed twitter spaces downloads.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 26, 0);
            $$renderer3.push(`added support for audio downloads from vimeo.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 27, 0);
            $$renderer3.push(`added ability to choose between “progressive” and “dash” vimeo downloads. go to settings > video to pick your preference.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 28, 0);
            $$renderer3.push(`fixed the issue related to vimeo quality picking.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 29, 0);
            $$renderer3.push(`fixed the issue when vimeo module wouldn’t show appropriate errors and instead would fallback to default ones.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 30, 0);
            $$renderer3.push(`improved audio only downloads for some edge cases.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 31, 0);
            $$renderer3.push(`(hopefully) better youtube reliability.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 32, 0);
            $$renderer3.push(`temporarily disabled douyin support due to api endpoint cut off.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 34, 0);
            $$renderer3.push(`interface improvements:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 35, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 36, 0);
            $$renderer3.push(`merged clipboard and mode switcher rows into one for mobile view.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 37, 0);
            $$renderer3.push(`added left-handed layout toggle for those who prefer to have the clipboard button on left.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 38, 0);
            $$renderer3.push(`new custom-made clipboard icon. now it clearly indicates what it does.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 39, 0);
            $$renderer3.push(`improved english and russian localization. both are way more direct and less bloaty.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 40, 0);
            $$renderer3.push(`frontend page is now rendered once and is cached on disk instead of being rendered every time someone requests a page. this greatly improves page loading speeds and further reduces strain put on the server.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 41, 0);
            $$renderer3.push(`frontend page is now minimized just like js and css files. this should minimize traffic wasted on loading the page, along with minor loading speed improvement.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 42, 0);
            $$renderer3.push(`added proper checkbox icon for better clarity.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 43, 0);
            $$renderer3.push(`checkboxes are now stretched edge-to-edge on phone to be easier to manage for right-handed people.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 44, 0);
            $$renderer3.push(`removed button hover highlights on phones.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 45, 0);
            $$renderer3.push(`fixed button press animations for safari on ios.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 46, 0);
            $$renderer3.push(`fixed text selection on ios. previously you could select text or images anywhere, but now they’re selectable in limited places, just like on other platforms.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 47, 0);
            $$renderer3.push(`frontend platform is now marked in settings: p is for pc; m is for mobile; i is for ios. this is done for possible future debugging and issue-solving.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 48, 0);
            $$renderer3.push(`better error messaging.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 50, 0);
            $$renderer3.push(`internal improvements:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 51, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 52, 0);
            $$renderer3.push(`better rate limiting, there should be way less cases of accidental limits.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 53, 0);
            $$renderer3.push(`added support for m3u8 playlists. this will be useful for future additions, and is currently used by vimeo module.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 54, 0);
            $$renderer3.push(`added support for “chop” stream format for vimeo downloads.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 55, 0);
            $$renderer3.push(`fixed vk user id extraction. i assumed the - in url was a separator, but it’s actually a part of id.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 56, 0);
            $$renderer3.push(`completely reworked the vimeo module. it’s much cleaner and better performant now.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 57, 0);
            $$renderer3.push(`minor clean ups across the board.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 59, 0);
            $$renderer3.push(`not really related to this update, but thank you for 50k monthly users! i really appreciate that you’re still here, because that means i’m doing some things right :D</p>`);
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
//# sourceMappingURL=5.2.js.map
