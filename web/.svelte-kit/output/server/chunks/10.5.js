import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification } from "./index2.js";
import { C as ChangelogEntryWrapper } from "./ChangelogEntryWrapper.js";
import { O as OuterLink } from "./OuterLink.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
_0_5_md[FILENAME] = "changelogs/10.5.md";
const metadata = {
  "title": "merry christmas and happy new year!",
  "date": "23 Dec, 2024",
  "banner": {
    "file": "newyear2025.webp",
    "alt": "meowth plush in a christmas hat sitting in front of a shiny christmas tree."
  }
};
const { title, date, banner } = metadata;
function _0_5_md($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      ChangelogEntryWrapper($$renderer2, spread_props([
        $$sanitized_props,
        metadata,
        {
          children: prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<h2>`);
            push_element($$renderer3, "h2", 11, 0);
            $$renderer3.push(`where the elves at?</h2>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 12, 0);
            $$renderer3.push(`we are back once again with another cobalt update, whether you like it or not! just like santa, we come when you least expect us.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 13, 0);
            $$renderer3.push(`we’re back to the battlefield against youtube’s scraper flattener, but we’re winning so far! we even managed to squeeze in a ton of improvements that range from performance bumps to ui overhauls to brand new features. make sure to read further or you might end up on the naughty list…</p>`);
            pop_element();
            $$renderer3.push(` <h2>`);
            push_element($$renderer3, "h2", 14, 0);
            $$renderer3.push(`even more youtube improvements</h2>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 15, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 16, 0);
            $$renderer3.push(`countless infrastructure improvements and developments that allowed us to keep youtube support available during the worst times.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 17, 0);
            $$renderer3.push(`improved youtube codec fallback. now cobalt goes through all codecs to find you the best one!</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 18, 0);
            $$renderer3.push(`improved youtube video quality selection &amp; fallback.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <h2>`);
            push_element($$renderer3, "h2", 20, 0);
            $$renderer3.push(`improvements for other services</h2>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 21, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 22, 0);
            $$renderer3.push(`added support for loom’s video embed links.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 23, 0);
            $$renderer3.push(`added support for facebook’s mobile subdomain links.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 24, 0);
            $$renderer3.push(`fixed a bug in the instagram module where it wouldn’t use the graphql api on failure, due to which cobalt was unable to load slightly more posts successfully. now the majority of posts are accessible!</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 25, 0);
            $$renderer3.push(`removed support for vine because 𝕏, “The Everything App”, broke the vine archive.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 26, 0);
            $$renderer3.push(`increased performance of downloads from bluesky by using the video cdn directly.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 27, 0);
            $$renderer3.push(`error messages from bluesky module are now more descriptive.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 28, 0);
            $$renderer3.push(`rewrote the vk video extraction module to use the general api as the web app extraction was broken by a vk update.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 29, 0);
            $$renderer3.push(`added support for new vk video links.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 30, 0);
            $$renderer3.push(`cobalt now shows an appropriate error if: <ul>`);
            push_element($$renderer3, "ul", 31, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 32, 0);
            $$renderer3.push(`soundcloud track is region locked or paywalled.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 33, 0);
            $$renderer3.push(`tiktok post is age restricted or otherwise unavailable.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 34, 0);
            $$renderer3.push(`rutube video is region locked.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 35, 0);
            $$renderer3.push(`vk video is region locked.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(`</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <h2>`);
            push_element($$renderer3, "h2", 39, 0);
            $$renderer3.push(`web app (and ui/ux) improvements</h2>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 40, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 41, 0);
            $$renderer3.push(`added support for `);
            OuterLink($$renderer3, {
              href: "/settings/instances#access-key",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->instance access keys`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->! now you can access private cobalt instances with no turnstile, directly from the web app.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 44, 0);
            $$renderer3.push(`redesigned the `);
            OuterLink($$renderer3, {
              href: "/remux",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->remux page`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> to indicate better what remuxing does and what it’s for.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 45, 0);
            $$renderer3.push(`majorly improved the reliability of turnstile. it no longer gets stuck in the background, and cobalt always keeps track of its state and displays it in the omnibox.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 46, 0);
            $$renderer3.push(`rewrote almost all error messages in an effort to make them easier to understand at a glance.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 47, 0);
            $$renderer3.push(`added more error messages to describe processing issues even better whenever possible.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 48, 0);
            $$renderer3.push(`added animations to omnibox icons that make them more lively and cute.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 49, 0);
            $$renderer3.push(`improved the toggle animation, made it stretchy and jumpy just like the rest of the ui.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 50, 0);
            $$renderer3.push(`made the cobalt web app fully compatible with RTL languages (such as arabic).</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 51, 0);
            $$renderer3.push(`added an automatically generated sitemap, making the web app easier to index by search engine crawlers.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 52, 0);
            $$renderer3.push(`made it way easier to override the selfhosted processing instance in a selfhosted web app.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 53, 0);
            $$renderer3.push(`removed an extra security warning in the selfhosted web app which appeared when the processing instance didn’t match the default one.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 54, 0);
            $$renderer3.push(`added the “community instance” label to the web app that appears on instances different from the official one, making it easier to differentiate them from one another.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 55, 0);
            $$renderer3.push(`updated cobalt embed description to be less corny.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 56, 0);
            $$renderer3.push(`fixed a bug that caused settings to be exported improperly on ios in PWA mode. now they’re extracted via the share api, just like all other files!</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 57, 0);
            $$renderer3.push(`fixed the weird focus borders in chromium browsers that appeared after a recent browser update.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 58, 0);
            $$renderer3.push(`optimized rendering of the <em>`);
            push_element($$renderer3, "em", 58, 31);
            $$renderer3.push(`supported services</em>`);
            pop_element();
            $$renderer3.push(` popover &amp; updated its animation.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 59, 0);
            $$renderer3.push(`improved accessibility of the web app all around.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 60, 0);
            $$renderer3.push(`other tiny but mighty changes.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 62, 0);
            $$renderer3.push(`<em>`);
            push_element($$renderer3, "em", 62, 3);
            $$renderer3.push(`~ 🦆🔜 ~</em>`);
            pop_element();
            $$renderer3.push(`</p>`);
            pop_element();
            $$renderer3.push(` <h2>`);
            push_element($$renderer3, "h2", 63, 0);
            $$renderer3.push(`processing instance improvements</h2>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 64, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 65, 0);
            $$renderer3.push(`added support for one more way of youtube authentication: web cookies with poToken &amp; visitorData, so that everyone can access youtube on their instances again!</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 66, 0);
            $$renderer3.push(`significantly refactored the cookie system for better error resistance.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 67, 0);
            $$renderer3.push(`added success and error console messages to indicate whether cookies/keys were loaded successfully.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 68, 0);
            $$renderer3.push(`cobalt now warns if it was unable to save updated cookies back to the file.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 69, 0);
            $$renderer3.push(`majorly refactored the youtube module and removed unnecessary extra loops.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 70, 0);
            $$renderer3.push(`cobalt no longer loads unnecessary data from youtube when not needed.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 71, 0);
            $$renderer3.push(`fixed a bug where cobalt tried to proxy URLs on local network when global proxy was configured.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 72, 0);
            $$renderer3.push(`fixed a bug that caused some HLS videos to be impossible to download in the “mute” download mode.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 73, 0);
            $$renderer3.push(`fixed a bug where cobalt stacked HLS streams several times within itself which caused heavily reduced performance.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 74, 0);
            $$renderer3.push(`fixed a bug where cobalt did not use a dispatcher on a HLS stream’s chunks, sometimes causing it to access content from an incorrect IP address.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 75, 0);
            $$renderer3.push(`refactored automatic testing CI, made service tests easier to manage.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 76, 0);
            $$renderer3.push(`reduced docker container privileges to a regular user.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 77, 0);
            $$renderer3.push(`improved rich filename &amp; metadata support. all metadata is now added to the file “as-is” with no modifications at all. filenames are now compatible with all operating systems and files should never appear as “tunnel”, even in some rare cases.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <h2>`);
            push_element($$renderer3, "h2", 79, 0);
            $$renderer3.push(`more details</h2>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 80, 0);
            $$renderer3.push(`as always, you can check `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/compare/c021293...41430ff",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->all commits since the last release on github`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> for <em>`);
            push_element($$renderer3, "em", 83, 65);
            $$renderer3.push(`literally all changes!</em>`);
            pop_element();
            $$renderer3.push(`</p>`);
            pop_element();
            $$renderer3.push(` <h2>`);
            push_element($$renderer3, "h2", 84, 0);
            $$renderer3.push(`thank you!</h2>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 85, 0);
            $$renderer3.push(`our `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->github repo`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> reached over 20k stars recently, and around the same time the cobalt web app reached over 150k daily visitors. both of these numbers are insane to think about, thank you so much for your support!</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 89, 0);
            $$renderer3.push(`this is the last big update of 2024, the most transformative and exciting year for cobalt yet.
we’re already working on new cool features that’ll come out next year :3</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 91, 0);
            $$renderer3.push(`we hope you have amazing holidays and 2025!</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 92, 0);
            $$renderer3.push(`~ your jolly friends at imput 🎄</p>`);
            pop_element();
            $$renderer3.push(` <h2>`);
            push_element($$renderer3, "h2", 93, 0);
            $$renderer3.push(`donate to imput</h2>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 94, 0);
            $$renderer3.push(`plz `);
            OuterLink($$renderer3, {
              href: "/donate",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->donate`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->, we as elves work all day and night</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 95, 0);
            $$renderer3.push(`<img src="data:image/webp;base64,UklGRn4BAABXRUJQVlA4IHIBAAAwDgCdASpAAEkAP1Waw1oxqqckKbqq2jAqiWIA0kkRgW9ViVdiWdXKQi6/gdi6yh7EP2hdKybn20T+5U2HORdT1INF/azUgAe83P37UIt7DaMNjNpN1q36xYwYmvqRvyHZCbmjuEi8jMI5QwpK+A6PL5WzAeMK1HHSwAD+6mC6qPoWsYNuVCVokfhT4iULSdrgIUxMVYuFmvaB6EO1tiQsDKgGz3TT/evh4KRuHM3hK23nOULaAYPQUKFqt6mmdlUXEnnkybyuQspqBd7vYu7KCfAgexNvxKgitS1o+4JfpkOuihhRfUFRqB2Z63FsbgywZxKR9zkIWWPVYn5XIBJX6LS+AU0fc7hHnV7I0boYFlIgvVJQX0k1Tcuvk4aS9UnxcZXhLIrob7G+vHgUt4z1jVbRN+cMa/ymg+mH2qtsTW1QyhZqaerV930ZZFSsPbSlxCabNU46cRYJ3EIYwxRS6n16lWtc1hKg3Tk23rG9AAAA" alt="sad hampter in a christmas hat"/>`);
            push_element($$renderer3, "img", 95, 3);
            pop_element();
            $$renderer3.push(` <img src="data:image/webp;base64,UklGRn4BAABXRUJQVlA4IHIBAAAwDgCdASpAAEkAP1Waw1oxqqckKbqq2jAqiWIA0kkRgW9ViVdiWdXKQi6/gdi6yh7EP2hdKybn20T+5U2HORdT1INF/azUgAe83P37UIt7DaMNjNpN1q36xYwYmvqRvyHZCbmjuEi8jMI5QwpK+A6PL5WzAeMK1HHSwAD+6mC6qPoWsYNuVCVokfhT4iULSdrgIUxMVYuFmvaB6EO1tiQsDKgGz3TT/evh4KRuHM3hK23nOULaAYPQUKFqt6mmdlUXEnnkybyuQspqBd7vYu7KCfAgexNvxKgitS1o+4JfpkOuihhRfUFRqB2Z63FsbgywZxKR9zkIWWPVYn5XIBJX6LS+AU0fc7hHnV7I0boYFlIgvVJQX0k1Tcuvk4aS9UnxcZXhLIrob7G+vHgUt4z1jVbRN+cMa/ymg+mH2qtsTW1QyhZqaerV930ZZFSsPbSlxCabNU46cRYJ3EIYwxRS6n16lWtc1hKg3Tk23rG9AAAA" alt="one more sad hampter in a christmas hat"/>`);
            push_element($$renderer3, "img", 99, 0);
            pop_element();
            $$renderer3.push(`</p>`);
            pop_element();
          }),
          $$slots: { default: true }
        }
      ]));
    },
    _0_5_md
  );
}
_0_5_md.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  _0_5_md as default,
  metadata
};
//# sourceMappingURL=10.5.js.map
