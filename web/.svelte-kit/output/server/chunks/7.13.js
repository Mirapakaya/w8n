import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification } from "./index2.js";
import { C as ChangelogEntryWrapper } from "./ChangelogEntryWrapper.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
__13_md[FILENAME] = "changelogs/7.13.md";
const metadata = {
  "title": "better ux, improvements for youtube, twitter, tiktok, instagram, and more!",
  "date": "May 5, 2024",
  "banner": {
    "file": "meowthbusinessman.webp",
    "alt": "photo of a businessman holding hands together (merkel-raute pose) with meowth plush head."
  }
};
const { title, date, banner } = metadata;
function __13_md($$renderer, $$props) {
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
            $$renderer3.push(`long time no see! well, actually, you’ve been using the latest version for some time now. we’ve moved to a rolling release scheme, allowing for speedy update rollouts :)</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 12, 0);
            $$renderer3.push(`since 7.11, there has been a ton of changes. here are the most notable of them:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 13, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 14, 0);
            $$renderer3.push(`youtube downloads are now faster and more reliable than ever.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 15, 0);
            $$renderer3.push(`all posts from twitter are now downloadable, including sensitive ones.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 16, 0);
            $$renderer3.push(`you now can download tiktok videos in 1080p h265! just enable h265 support in settings > video.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 17, 0);
            $$renderer3.push(`added support for sharing links directly to the cobalt web app on android.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 18, 0);
            $$renderer3.push(`added 240p and 144p quality options to the quality picker in settings (for some reason, many of you wanted this).</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 19, 0);
            $$renderer3.push(`pasting a link with additional text around it will now work; cobalt will extract the link for you (works only via the paste button).</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 20, 0);
            $$renderer3.push(`added anonymous traffic analytics by plausible. we’re using a selfhosted instance and don’t collect any identifiable information about you. you can learn more in about > privacy policy. you can also opt out of anonymous analytics in settings > other.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 22, 0);
            $$renderer3.push(`service support improvements:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 23, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 24, 0);
            $$renderer3.push(`implemented internal streams functionality, allowing for more fine-grained file streaming and therefore proper youtube support.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 25, 0);
            $$renderer3.push(`added fallback to m4a if opus isn’t available for youtube.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 26, 0);
            $$renderer3.push(`added a total of 7 ways to get instagram post info, including mobile api, embed, and graphql api. absolute torture.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 27, 0);
            $$renderer3.push(`added support for reddit user posts.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 28, 0);
            $$renderer3.push(`updated the way tiktok downloads are handled for better reliability and 1080p support.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 29, 0);
            $$renderer3.push(`added tiktok author’s username to filename.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 30, 0);
            $$renderer3.push(`added support for rutube shorts and yappy videos.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 31, 0);
            $$renderer3.push(`added support for m.soundcloud.com links.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 32, 0);
            $$renderer3.push(`added support for new post and reel links from instagram.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 33, 0);
            $$renderer3.push(`added support for photo twitter links, only used for gifs.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 34, 0);
            $$renderer3.push(`added support for m.bilibili.com links.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 35, 0);
            $$renderer3.push(`added support for new type of vimeo links.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 36, 0);
            $$renderer3.push(`added support for ddinstagram.com links.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 37, 0);
            $$renderer3.push(`updated youtube codec info in settings to display the fact that av1 is a better choice now.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 38, 0);
            $$renderer3.push(`updated best audio picking for tiktok and soundcloud.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 39, 0);
            $$renderer3.push(`changed the youtube client to web, since android client no longer works.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 40, 0);
            $$renderer3.push(`removed the vimeo download type switcher, as it should’ve always been automatic instead.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 41, 0);
            $$renderer3.push(`removed an ability to enable the tiktok watermark, as it no longer includes the author’s username.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 43, 0);
            $$renderer3.push(`ui &amp; ux improvements:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 44, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 45, 0);
            $$renderer3.push(`youtube audio dub switcher is now a toggle with a much easier to understand description.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 46, 0);
            $$renderer3.push(`meowbalt now sticks out on the left side of download popup on desktop.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 47, 0);
            $$renderer3.push(`updated “made with love” text to include the research &amp; dev team behind cobalt, imput.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 48, 0);
            $$renderer3.push(`fixed grammar of russian localization.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 49, 0);
            $$renderer3.push(`rounded corners are now correctly rendered across all browsers.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 50, 0);
            $$renderer3.push(`various minor improvements, including smaller button padding.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 51, 0);
            $$renderer3.push(`removed the notification (red dot) functionality as the most recent changelog is already always on screen.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 52, 0);
            $$renderer3.push(`removed settings migration from the old domain.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 54, 0);
            $$renderer3.push(`other changes:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 55, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 56, 0);
            $$renderer3.push(`various docs updates in github repo, making sure they’re functional across branches and forks.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 57, 0);
            $$renderer3.push(`major codebase cleanup.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 59, 0);
            $$renderer3.push(`thank you for using cobalt, and thank you for being one of our 900k friends! i hope you like this update as much as we liked making it.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 60, 0);
            $$renderer3.push(`we’re committed to keeping cobalt the best way to save what you love without ads or invasion of your privacy. there’s a ton of cool stuff to come soon; stay tuned and have an amazing rest of your day &lt;3</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 61, 0);
            $$renderer3.push(`if you want to help our goal of a better internet for everyone, just share cobalt with a friend!</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 62, 0);
            $$renderer3.push(`(original photo of a man in a suit by benzoix on freepik)</p>`);
            pop_element();
          }),
          $$slots: { default: true }
        }
      ]));
    },
    __13_md
  );
}
__13_md.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  __13_md as default,
  metadata
};
//# sourceMappingURL=7.13.js.map
