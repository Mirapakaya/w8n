import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification } from "./index2.js";
import { C as ChangelogEntryWrapper } from "./ChangelogEntryWrapper.js";
import { O as OuterLink } from "./OuterLink.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
_1_2_md[FILENAME] = "changelogs/11.2.md";
const metadata = {
  "title": "local processing for everyone, subtitles, audio covers, and more",
  "date": "30 June, 2025",
  "banner": {
    "file": "meowth_sunrise.webp",
    "alt": "meowth plush in a forest looking at the rising sun between the trees."
  }
};
const { title, date, banner } = metadata;
function _1_2_md($$renderer, $$props) {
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
            $$renderer3.push(`it’s summertime! even though it’s been rainy for us lately, the sun is right on the horizon, just like this cobalt update. we improved local processing, added long-awaited features, and improved a ton of other stuff.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 12, 0);
            $$renderer3.push(`here’s what’s new since 11.0:</p>`);
            pop_element();
            $$renderer3.push(` <h2>`);
            push_element($$renderer3, "h2", 13, 0);
            $$renderer3.push(`on-device media processing</h2>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 14, 0);
            $$renderer3.push(`local processing is now enabled for everyone by default! it allows for faster downloading, file consistency, and best media compatibility. in this update, we optimized it to work on older browsers, just so no one’s missing out on cobalt due to having outdated software.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 15, 0);
            $$renderer3.push(`thanks to local processing, we were able to add <strong>`);
            push_element($$renderer3, "strong", 15, 51);
            $$renderer3.push(`audio covers</strong>`);
            pop_element();
            $$renderer3.push(` in this update. cobalt will automatically add covers/thumbnails from youtube or soundcloud, and it’ll be cropped to a square when needed. really cool stuff, and it just works!</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 16, 0);
            $$renderer3.push(`please let us know if local processing doesn’t work properly on your device, we’ll try to improve it!</p>`);
            pop_element();
            $$renderer3.push(` <h2>`);
            push_element($$renderer3, "h2", 17, 0);
            $$renderer3.push(`video subtitles</h2>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 18, 0);
            $$renderer3.push(`we added support for downloading videos with subtitles! in this update, we added full support for subtitles from: <code>`);
            push_element($$renderer3, "code", 18, 117);
            $$renderer3.push(`youtube</code>`);
            pop_element();
            $$renderer3.push(`, <code>`);
            push_element($$renderer3, "code", 18, 139);
            $$renderer3.push(`twitter</code>`);
            pop_element();
            $$renderer3.push(`, <code>`);
            push_element($$renderer3, "code", 18, 161);
            $$renderer3.push(`tiktok</code>`);
            pop_element();
            $$renderer3.push(`, <code>`);
            push_element($$renderer3, "code", 18, 182);
            $$renderer3.push(`vimeo</code>`);
            pop_element();
            $$renderer3.push(`, <code>`);
            push_element($$renderer3, "code", 18, 202);
            $$renderer3.push(`loom</code>`);
            pop_element();
            $$renderer3.push(`, <code>`);
            push_element($$renderer3, "code", 18, 221);
            $$renderer3.push(`vk video</code>`);
            pop_element();
            $$renderer3.push(`, and <code>`);
            push_element($$renderer3, "code", 18, 248);
            $$renderer3.push(`rutube</code>`);
            pop_element();
            $$renderer3.push(`. we’ll keep adding support for more services in the future!</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 19, 0);
            $$renderer3.push(`to download subtitles, just pick your preferred language in `);
            OuterLink($$renderer3, {
              href: "/settings/metadata#subtitles",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->metadata settings`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->! cobalt will add subtitles in this language if they’re available.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 22, 0);
            $$renderer3.push(`pro-tip: if you don’t need audio, you can save a bit of storage by switching to the “mute” mode on the home page. you’ll get a mute video with subtitles and the rest of the metadata!</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 23, 0);
            $$renderer3.push(`don’t want metadata or subtitles? just `);
            OuterLink($$renderer3, {
              href: "/settings/metadata#metadata",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->disable metadata`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> in settings, and cobalt won’t add anything.</p>`);
            pop_element();
            $$renderer3.push(` <h2>`);
            push_element($$renderer3, "h2", 26, 0);
            $$renderer3.push(`youtube downloading</h2>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 27, 0);
            $$renderer3.push(`downloading from youtube on the main instance is restored! sorry that it took a bit over a week; we were trying our best to speed it up.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 28, 0);
            $$renderer3.push(`hopefully it’ll last for a while, but we think downloading from youtube will get significantly more annoying/complex in next few weeks-months. <strong>`);
            push_element($$renderer3, "strong", 28, 146);
            $$renderer3.push(`right now is the best time to download everything you’ve been putting off</strong>`);
            pop_element();
            $$renderer3.push(`, either with cobalt or other tools.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 29, 0);
            $$renderer3.push(`<strong>`);
            push_element($$renderer3, "strong", 29, 3);
            $$renderer3.push(`update</strong>`);
            pop_element();
            $$renderer3.push(`: unfortunately it did not last, youtube is unavailable on the main instance again. we will try one more way soon and update this changelog and post about it on socials accordingly.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 30, 0);
            $$renderer3.push(`we’re not trying to scare you; it’s our educated guess based on what youtube has been doing lately:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 31, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 32, 0);
            $$renderer3.push(`roll out of SABR &amp; related limitations for more clients. SABR is Server ABR, Google’s proprietary HLS alternative, controlled by the server.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 33, 0);
            $$renderer3.push(`growing potoken enforcement.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 34, 0);
            $$renderer3.push(`various other experiments to restrict “unauthorized access”.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 36, 0);
            $$renderer3.push(`we currently have no exact plan on how to handle SABR in cobalt, but we will try to figure it out. for now, we’re using youtube clients that don’t have it enforced, but we have no clue for how long this will last.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 37, 0);
            $$renderer3.push(`by the way, we also made it possible to `);
            OuterLink($$renderer3, {
              href: "/settings/video#youtube-container",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->choose any preferred media container`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> independently from the youtube video codec. could be useful for this occasion!</p>`);
            pop_element();
            $$renderer3.push(` <h2>`);
            push_element($$renderer3, "h2", 40, 0);
            $$renderer3.push(`general service improvements</h2>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 41, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 42, 0);
            $$renderer3.push(`added more metadata to audio files from soundcloud.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 43, 0);
            $$renderer3.push(`added support for <code>`);
            push_element($$renderer3, "code", 43, 22);
            $$renderer3.push(`/groups/</code>`);
            pop_element();
            $$renderer3.push(` vimeo links.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 44, 0);
            $$renderer3.push(`added support for \`<code>`);
            push_element($$renderer3, "code", 44, 23);
            $$renderer3.push(`/v/:id</code>`);
            pop_element();
            $$renderer3.push(` youtube links.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 45, 0);
            $$renderer3.push(`added support for new share links from tiktok.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 46, 0);
            $$renderer3.push(`added support for more vk video links.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 47, 0);
            $$renderer3.push(`pinterest now returns an appropriate error when a pin is unavailable.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 48, 0);
            $$renderer3.push(`AI dubs on youtube are no longer accidentally selected as default tracks.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 49, 0);
            $$renderer3.push(`youtube HLS preference is now deprecated, but can be enabled on a self-hosted instance via <code>`);
            push_element($$renderer3, "code", 49, 95);
            $$renderer3.push(`ENABLE_DEPRECATED_YOUTUBE_HLS</code>`);
            pop_element();
            $$renderer3.push(` in env.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 50, 0);
            $$renderer3.push(`downloads from vk are now way faster.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <h2>`);
            push_element($$renderer3, "h2", 52, 0);
            $$renderer3.push(`web app improvements</h2>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 53, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 54, 0);
            $$renderer3.push(`improved compatibility of local processing &amp; related code with older browsers.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 55, 0);
            $$renderer3.push(`disabled multithreading in old mobile safari, making it possible to use local processing on iOS 15+.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 56, 0);
            $$renderer3.push(`local processing workers: <ul>`);
            push_element($$renderer3, "ul", 57, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 58, 0);
            $$renderer3.push(`the fetch worker is now less sensitive to network-related errors and returns a descriptive error whenever necessary.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 59, 0);
            $$renderer3.push(`the ffmpeg worker now returns an appropriate error when a required stream is missing.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 60, 0);
            $$renderer3.push(`the generic crash error is now localized.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 61, 0);
            $$renderer3.push(`added a default file icon in case cobalt can’t detect the file type.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(`</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 64, 0);
            $$renderer3.push(`made frontend compatible with static cloudflare workers.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 65, 0);
            $$renderer3.push(`most used languages in `);
            OuterLink($$renderer3, {
              href: "/settings/metadata#subtitles",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->subtitle`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> and `);
            OuterLink($$renderer3, {
              href: "/settings/audio#youtube-dub",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->audio track`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> dropdowns are now on top.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 68, 0);
            $$renderer3.push(`default values of subtitle/audio track dropdowns are now localized.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 69, 0);
            $$renderer3.push(`translated all UI strings to russian.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 70, 0);
            $$renderer3.push(`fixed overflow in the processing queue.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 71, 0);
            $$renderer3.push(`updated a bunch of localization strings.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 72, 0);
            $$renderer3.push(`slightly updated the update notification &amp; fixed its location in RTL layouts.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <h2>`);
            push_element($$renderer3, "h2", 74, 0);
            $$renderer3.push(`processing instance improvements</h2>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 75, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 76, 0);
            $$renderer3.push(`fixed HLS downloading from soundcloud that was accidentally broken in the 11.0 update.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 77, 0);
            $$renderer3.push(`fixed dynamic env reloading.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 78, 0);
            $$renderer3.push(`added console messages about dynamic env changes.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 79, 0);
            $$renderer3.push(`<code>`);
            push_element($$renderer3, "code", 79, 4);
            $$renderer3.push(`SESSION_RATELIMIT</code>`);
            pop_element();
            $$renderer3.push(` is now <code>`);
            push_element($$renderer3, "code", 79, 42);
            $$renderer3.push(`SESSION_RATELIMIT_MAX</code>`);
            pop_element();
            $$renderer3.push(`, but the old name remains valid until the next major update. this is a result of a typo in 11.0, sorry!</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 80, 0);
            $$renderer3.push(`<code>`);
            push_element($$renderer3, "code", 80, 4);
            $$renderer3.push(`localProcessing</code>`);
            pop_element();
            $$renderer3.push(` is now <code>`);
            push_element($$renderer3, "code", 80, 40);
            $$renderer3.push(`disabled | preferred | forced</code>`);
            pop_element();
            $$renderer3.push(`, not a boolean. 11.2 accepts boolean values, but this will be removed in a future version.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 81, 0);
            $$renderer3.push(`added <code>`);
            push_element($$renderer3, "code", 81, 10);
            $$renderer3.push(`subtitleLang</code>`);
            pop_element();
            $$renderer3.push(`, which is any valid ISO 639-1 language code.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 82, 0);
            $$renderer3.push(`removed backwards compatibility with <code>`);
            push_element($$renderer3, "code", 82, 41);
            $$renderer3.push(`twitterGif</code>`);
            pop_element();
            $$renderer3.push(` and <code>`);
            push_element($$renderer3, "code", 82, 69);
            $$renderer3.push(`tiktokH265</code>`);
            pop_element();
            $$renderer3.push(`.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 83, 0);
            $$renderer3.push(`updated <code>`);
            push_element($$renderer3, "code", 83, 12);
            $$renderer3.push(`local-processing</code>`);
            pop_element();
            $$renderer3.push(` response in correlation to addition of subtitles and audio covers.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 84, 0);
            $$renderer3.push(`a lot of refactoring.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 86, 0);
            $$renderer3.push(`for up-to-date info about instance variables, check the docs on github:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 87, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 88, 0);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/blob/main/docs/api-env-variables.md",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->processing instance environment variables`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 92, 0);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/blob/main/docs/api.md",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->api documentation`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <h2>`);
            push_element($$renderer3, "h2", 97, 0);
            $$renderer3.push(`all changes are on github</h2>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 98, 0);
            $$renderer3.push(`as usual, you can check `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/compare/a52dde7...main",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->all commits since the 11.0 release on github`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> for even more details and exact code changes.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 102, 0);
            $$renderer3.push(`we hope that you enjoy this update and have a great rest of your day!</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 103, 0);
            $$renderer3.push(`~ your friends at imput ❤️</p>`);
            pop_element();
          }),
          $$slots: { default: true }
        }
      ]));
    },
    _1_2_md
  );
}
_1_2_md.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  _1_2_md as default,
  metadata
};
//# sourceMappingURL=11.2.js.map
