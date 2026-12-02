import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification } from "./index2.js";
import { C as ChangelogEntryWrapper } from "./ChangelogEntryWrapper.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
__1_md[FILENAME] = "changelogs/5.1.md";
const metadata = {
  "title": "the evil has been defeated",
  "date": "Feb 26, 2023",
  "banner": {
    "file": "happymeowth.webp",
    "alt": "meowth jumping up into the sky very excitedly"
  }
};
const { title, date, banner } = metadata;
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
            $$renderer3.push(`hey, ever wanted to download a youtube video without a hassle? cobalt is here to help. this update fixes all issues related to youtube downloads.
not only that, but it also introduces features never before seen in a downloader, such as youtube dub downloads! read below to see what’s up :)</p>`);
            pop_element();
            $$renderer3.push(` <span class="text-backdrop">`);
            push_element($$renderer3, "span", 13, 0);
            $$renderer3.push(`tl;dr:</span>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 14, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 15, 0);
            $$renderer3.push(`audio in youtube videos FINALLY no longer gets cut off.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 16, 0);
            $$renderer3.push(`you now can pick any video resolution you want (from 360p to 8k) and any possible youtube video codec (h264/av1/vp9).</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 17, 0);
            $$renderer3.push(`you now can download youtube videos with dubs in your native language. just check settings > audio.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 18, 0);
            $$renderer3.push(`youtube processing has been vastly sped up.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 20, 0);
            $$renderer3.push(`ok, now onto the nerdy part of changelog. this update is pretty huge and includes improvements across the board.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 21, 0);
            $$renderer3.push(`service improvements:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 22, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 23, 0);
            $$renderer3.push(`all youtube functionality has been reworked. cobalt now relies on innertube apis, not web scraping.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 24, 0);
            $$renderer3.push(`random audio cut off issue has been fixed, let me know if it ever occurs again. (closes #62, #66, #75, #88).</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 25, 0);
            $$renderer3.push(`added support for youtube dubs. currently it’s using your browser’s default language when enabled, but i have plans on making a picker. i’ll ask people on twitter and mastodon if this feature is needed, and add a picker in next updates.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 26, 0);
            $$renderer3.push(`instead of adding more quality presets, i added granular quality options. pick whatever you like, from 360p up to 4320p (for all services, not just youtube).</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 27, 0);
            $$renderer3.push(`replaced a format picker with codec picker for youtube. you can pick h264, av1, or vp9. all of them should work as expected (closes #88).</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 28, 0);
            $$renderer3.push(`youtube audio files are now properly matched to corresponding video files.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 29, 0);
            $$renderer3.push(`it’s now always possible to download pristine h264 720p/360p videos from youtube. these videos will work ANYWHERE, so they’re default for mobile.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 30, 0);
            $$renderer3.push(`youtube requests are no longer permanently cached, ram usage should drop even further.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 31, 0);
            $$renderer3.push(`youtube video and audio file names now include codec and dub language when applicable.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 32, 0);
            $$renderer3.push(`max video and audio duration limits have been bumped up to 3 hours.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 33, 0);
            $$renderer3.push(`general performance of entire youtube download process has been greatly improved.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 34, 0);
            $$renderer3.push(`vk module has been reworked to be more compact and not make use of outdated technique of quality picking. should also be way more reliable.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 36, 0);
            $$renderer3.push(`internal improvements:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 37, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 38, 0);
            $$renderer3.push(`cleaned up services config, all constants have been moved directly to modules for quicker access.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 39, 0);
            $$renderer3.push(`matching module has been slightly cleaned up.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 41, 0);
            $$renderer3.push(`interface improvements:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 42, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 43, 0);
            $$renderer3.push(`many descriptions and error messages have been slightly tuned to be less wordy.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 44, 0);
            $$renderer3.push(`unnecessary title duplications in settings have been merged into one.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 45, 0);
            $$renderer3.push(`added more clarity to quality and codec descriptions.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 47, 0);
            $$renderer3.push(`if you use cobalt api, please note that you have to update your creation to support new features.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 48, 0);
            $$renderer3.push(`this is the second batch of 5.x improvements, there’s way more to come. thank you for being here, i really appreciate your support.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 49, 0);
            $$renderer3.push(`if you want to thank me (the developer), there’s a nice tab under this changelog that has “donations” text on it. anything helps me continue developing and hosting the friendliest media downloader :D</p>`);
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
//# sourceMappingURL=5.1.js.map
