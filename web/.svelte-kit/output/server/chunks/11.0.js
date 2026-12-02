import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification } from "./index2.js";
import { C as ChangelogEntryWrapper } from "./ChangelogEntryWrapper.js";
import { O as OuterLink } from "./OuterLink.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
_1_0_md[FILENAME] = "changelogs/11.0.md";
const metadata = {
  "title": "local media processing, better performance, and a lot of polish",
  "date": "29 May, 2025",
  "banner": {
    "file": "meowth_beach.webp",
    "alt": "meowth plush with obnoxious sunglasses on foreground, very close to the camera. sunset and beach in background."
  }
};
const { title, date, banner } = metadata;
function _1_0_md($$renderer, $$props) {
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
            $$renderer3.push(`long time no see! it’s almost summer, the perfect time to create or discover something new. we’ve been busy working in the background to make cobalt better than ever, but now we’re finally ready to share the new major version.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 12, 0);
            $$renderer3.push(`as a part of the major update, we revised our `);
            OuterLink($$renderer3, {
              href: "/about/terms",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->terms of use`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> &amp; `);
            OuterLink($$renderer3, {
              href: "/about/privacy",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->privacy policy`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> to reflect new privacy-enhancing features &amp; to improve readability; you can compare what exactly changed in `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/commit/be84f66",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->this commit`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> on github. <strong>`);
            push_element($$renderer3, "strong", 17, 39);
            $$renderer3.push(`nothing changed about our principles or dedication to privacy</strong>`);
            pop_element();
            $$renderer3.push(`, but we still thought it’d be good to let you know.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 18, 0);
            $$renderer3.push(`here are the highlights of what’s new in cobalt 11 and what else has changed since the last changelog in december:</p>`);
            pop_element();
            $$renderer3.push(` <h2>`);
            push_element($$renderer3, "h2", 19, 0);
            $$renderer3.push(`on-device media processing (beta)</h2>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 20, 0);
            $$renderer3.push(`cobalt can now perform all media processing tasks <em>`);
            push_element($$renderer3, "em", 20, 53);
            $$renderer3.push(`directly in your browser</em>`);
            pop_element();
            $$renderer3.push(`. we enabled it by default on all desktop browsers &amp; firefox on android, but if you want to try it on your device before we’re sure it works the way we expect, you can do it in a new `);
            OuterLink($$renderer3, {
              href: "/settings/local",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->local processing page in settings`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->!</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 23, 0);
            $$renderer3.push(`here’s what it means for you:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 24, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 25, 0);
            $$renderer3.push(`<strong>`);
            push_element($$renderer3, "strong", 25, 4);
            $$renderer3.push(`best file compatibility</strong>`);
            pop_element();
            $$renderer3.push(`, because all processed files now have proper headers. there’s <strong>`);
            push_element($$renderer3, "strong", 25, 107);
            $$renderer3.push(`no need to remux anything manually</strong>`);
            pop_element();
            $$renderer3.push(` anymore; all editing software should support cobalt files right away! vegas pro, logic pro, many DAWs, windows media player, whatsapp, etc, — all of them now support files from cobalt <em>`);
            push_element($$renderer3, "em", 25, 343);
            $$renderer3.push(`(but only if they were processed on-device)</em>`);
            pop_element();
            $$renderer3.push(`.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 26, 0);
            $$renderer3.push(`<strong>`);
            push_element($$renderer3, "strong", 26, 4);
            $$renderer3.push(`detailed progress</strong>`);
            pop_element();
            $$renderer3.push(` of file processing. cobalt now displays all steps and the current progress of all of them. no more guessing when’s the file gonna be ready.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 27, 0);
            $$renderer3.push(`<strong>`);
            push_element($$renderer3, "strong", 27, 4);
            $$renderer3.push(`faster processing</strong>`);
            pop_element();
            $$renderer3.push(` for all tasks that require remuxing or transcoding, such as downloading youtube videos, transcoding audio, muting videos, or converting gifs from twitter.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 28, 0);
            $$renderer3.push(`<strong>`);
            push_element($$renderer3, "strong", 28, 4);
            $$renderer3.push(`better reliability</strong>`);
            pop_element();
            $$renderer3.push(` of all processing tasks. cobalt can finally catch all processing errors properly, meaning that the corrupted file rate will drop significantly. if anything ever goes wrong, cobalt will let you know, and you’ll be able to retry right away!</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 29, 0);
            $$renderer3.push(`<strong>`);
            push_element($$renderer3, "strong", 29, 4);
            $$renderer3.push(`reduced load on public instances</strong>`);
            pop_element();
            $$renderer3.push(`, which makes cobalt faster than ever for everyone. servers will no longer be busy transcoding someone’s 10 hour audio of “beats to vibe and study to” — because now their own device is responsible for this work. it’s really cool!</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 31, 0);
            $$renderer3.push(`we’re also introducing the processing queue, which allows you to schedule many tasks at once! it’s always present on the screen, in the top right corner. the button for it displays precise progress across all tasks, so you know when tasks are done at a glance.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 32, 0);
            $$renderer3.push(`all processed videos are temporarily stored on your device and are automatically wiped when you reload the page. no need to rush saving them; they’ll be there as long as you don’t close cobalt or delete them from the queue.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 33, 0);
            $$renderer3.push(`on modern ios (18.0+), we made it possible to download, process, and export giant files. the limit is now your device’s storage, so go wild!</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 34, 0);
            $$renderer3.push(`processing queue &amp; local processing may not be perfect as-is, so please let us know about any frustrations you face when using them! this is just the beginning of an on-device era of cobalt. we hope to explore even more cool local processing features in the future.</p>`);
            pop_element();
            $$renderer3.push(` <h2>`);
            push_element($$renderer3, "h2", 35, 0);
            $$renderer3.push(`web app improvements: ui/ux upgrade and svelte 5</h2>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 36, 0);
            $$renderer3.push(`aside from local processing, we put in a ton of effort to make the cobalt web app faster and even more comfortable for everyone. we fixed all minor ui nicks, polished it, and improved turnstile behavior!</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 37, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 38, 0);
            $$renderer3.push(`<strong>`);
            push_element($$renderer3, "strong", 38, 4);
            $$renderer3.push(`svelte 5:</strong>`);
            pop_element();
            $$renderer3.push(` many parts of cobalt’s frontend have been migrated to svelte 5. this is mostly an internal change, but it majorly improves the performance and reduces extra ui renders, making the overall experience snappier.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 39, 0);
            $$renderer3.push(`<strong>`);
            push_element($$renderer3, "strong", 39, 4);
            $$renderer3.push(`downloading flow:</strong>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 40, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 41, 0);
            $$renderer3.push(`cobalt will now start the downloading task right away, even if turnstile is not finished verifying the browser yet. it will wait for turnstile’s solution instead of showing an annoying dialog.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 42, 0);
            $$renderer3.push(`pressing “paste” before turnstile is finished now starts the download right away.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 43, 0);
            $$renderer3.push(`prefilled links via url parameters (<code>`);
            push_element($$renderer3, "code", 43, 40);
            $$renderer3.push(`#urlhere</code>`);
            pop_element();
            $$renderer3.push(` or <code>`);
            push_element($$renderer3, "code", 43, 65);
            $$renderer3.push(`?u=urlhere</code>`);
            pop_element();
            $$renderer3.push(`) are now downloaded right away. one less button press!</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 44, 0);
            $$renderer3.push(`replaced an invasive turnstile dialog with a dynamic tooltip.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 45, 0);
            $$renderer3.push(`ideally, you should no longer know that cloudflare turnstile is even there.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(`</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 48, 0);
            $$renderer3.push(`<strong>`);
            push_element($$renderer3, "strong", 48, 4);
            $$renderer3.push(`remux</strong>`);
            pop_element();
            $$renderer3.push(`: <ul>`);
            push_element($$renderer3, "ul", 49, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 50, 0);
            $$renderer3.push(`remux is now a part of the processing queue! the remux page now serves as an importer. no need to stay on the same page for remux to complete.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 51, 0);
            $$renderer3.push(`you can now remux several files at once.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 52, 0);
            $$renderer3.push(`cobalt now automatically filters out unsupported files on import, so you can drag and drop whatever.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(`</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 55, 0);
            $$renderer3.push(`<strong>`);
            push_element($$renderer3, "strong", 55, 4);
            $$renderer3.push(`visuals &amp; animations:</strong>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 56, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 57, 0);
            $$renderer3.push(`the dialog animation &amp; visual effects have been optimized to improve performance. the picker dialog no longer lags like hell!</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 58, 0);
            $$renderer3.push(`all images now fade in smoothly on load.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 59, 0);
            $$renderer3.push(`the update notification now has a new, springier animation.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 60, 0);
            $$renderer3.push(`enhanced focus rings across the whole app for better accessibility, a cleaner look, and ease of internal maintenance.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 61, 0);
            $$renderer3.push(`sidebar is now bright in light theme mode on desktop, and is more visible in dark mode.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 62, 0);
            $$renderer3.push(`sidebar buttons are now more compact.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 63, 0);
            $$renderer3.push(`the status bar color on desktop (primarily safari) now adapts to the current theme.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 64, 0);
            $$renderer3.push(`fixed many various rendering quirks in webkit and blink.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 65, 0);
            $$renderer3.push(`all input bars are now pressable everywhere.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 66, 0);
            $$renderer3.push(`popovers (such as supported services &amp; queue) are now rendered only when needed.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 67, 0);
            $$renderer3.push(`the font on the about/changelog pages is now consistent with the rest of the ui (IBM Plex Mono).</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 68, 0);
            $$renderer3.push(`all image assets have been re-compressed for even faster loading.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 69, 0);
            $$renderer3.push(`the download button now uses a super tiny custom font instead of a full noto sans mono font.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 70, 0);
            $$renderer3.push(`countless padding, margin, and alignment tweaks for overall consistency and a fresh vibe.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(`</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 73, 0);
            $$renderer3.push(`<strong>`);
            push_element($$renderer3, "strong", 73, 4);
            $$renderer3.push(`accessibility &amp; usability:</strong>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 74, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 75, 0);
            $$renderer3.push(`created a dedicated `);
            OuterLink($$renderer3, {
              href: "/settings/accessibility",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->accessibility settings page`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> and moved relevant settings there.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 78, 0);
            $$renderer3.push(`improved screen reader accessibility &amp; tab navigation across ui.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 79, 0);
            $$renderer3.push(`added an option to prevent the processing queue from opening automatically in `);
            OuterLink($$renderer3, {
              href: "/settings/accessibility#behavior",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->accessibility settings`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 82, 0);
            $$renderer3.push(`files now save properly on desktop in pwa mode (when using local processing).</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(`</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 85, 0);
            $$renderer3.push(`<strong>`);
            push_element($$renderer3, "strong", 85, 4);
            $$renderer3.push(`ios-specific improvements</strong>`);
            pop_element();
            $$renderer3.push(`: <ul>`);
            push_element($$renderer3, "ul", 86, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 87, 0);
            $$renderer3.push(`added haptic feedback to toggles, switchers, buttons, dropdowns, and error dialogs. not a fan of haptics? disable them in `);
            OuterLink($$renderer3, {
              href: "/settings/accessibility/haptics",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->accessibility settings`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 90, 0);
            $$renderer3.push(`made it possible to process giant files without crashing on ios 18.0+. the cobalt tab/pwa no longer crashes if a file is too big for safari to handle. <em>`);
            push_element($$renderer3, "em", 90, 155);
            $$renderer3.push(`(previously anything >384mb lol)</em>`);
            pop_element();
            $$renderer3.push(`</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 91, 0);
            $$renderer3.push(`improved file saving, now cobalt selects the most comfortable way to save a file automatically.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(`</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 94, 0);
            $$renderer3.push(`<strong>`);
            push_element($$renderer3, "strong", 94, 4);
            $$renderer3.push(`settings page:</strong>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 95, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 96, 0);
            $$renderer3.push(`sensitive inputs (like api keys) are now hidden by default with an option to reveal them.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 97, 0);
            $$renderer3.push(`added an option to hide the remux tab on mobile devices in `);
            OuterLink($$renderer3, {
              href: "/settings/appearance#navigation",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->appearance settings`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 100, 0);
            $$renderer3.push(`filename previews in settings now more accurately reflect the actual output.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 101, 0);
            $$renderer3.push(`improved the toggle animation.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 102, 0);
            $$renderer3.push(`redesigned settings page icons.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 103, 0);
            $$renderer3.push(`updated some descriptions to be more accurate.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(`</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 106, 0);
            $$renderer3.push(`all `);
            OuterLink($$renderer3, {
              href: "/about",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->about`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> pages have been revised for improved readability and clarity.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 107, 0);
            $$renderer3.push(`the web instance now requires the <code>`);
            push_element($$renderer3, "code", 107, 38);
            $$renderer3.push(`WEB_DEFAULT_API</code>`);
            pop_element();
            $$renderer3.push(` env variable to run. it’s enforced to avoid any confusion.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 108, 0);
            $$renderer3.push(`the plausible script is no longer loaded when anonymous analytics are disabled.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <h2>`);
            push_element($$renderer3, "h2", 110, 0);
            $$renderer3.push(`general improvements</h2>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 111, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 112, 0);
            $$renderer3.push(`filenames can now include a wider range of characters, thanks to relaxed sanitization &amp; use of fullwidth replacements.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 113, 0);
            $$renderer3.push(`“basic” is now the default filename style.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <h2>`);
            push_element($$renderer3, "h2", 115, 0);
            $$renderer3.push(`processing instance improvements</h2>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 116, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 117, 0);
            $$renderer3.push(`env variables can now be loaded &amp; updated dynamically. this allows for configuration changes without downtime!</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 118, 0);
            $$renderer3.push(`tunnels now provide an <code>`);
            push_element($$renderer3, "code", 118, 27);
            $$renderer3.push(`Estimated-Content-Length</code>`);
            pop_element();
            $$renderer3.push(` header when exact file size isn’t available.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 119, 0);
            $$renderer3.push(`many internal tunnel improvements.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 120, 0);
            $$renderer3.push(`the api now returns a <code>`);
            push_element($$renderer3, "code", 120, 26);
            $$renderer3.push(`429</code>`);
            pop_element();
            $$renderer3.push(` http status code when rate limits are hit.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 121, 0);
            $$renderer3.push(`the <code>`);
            push_element($$renderer3, "code", 121, 8);
            $$renderer3.push(`allowH265</code>`);
            pop_element();
            $$renderer3.push(` (formerly <code>`);
            push_element($$renderer3, "code", 121, 41);
            $$renderer3.push(`tiktokH265</code>`);
            pop_element();
            $$renderer3.push(`) and <code>`);
            push_element($$renderer3, "code", 121, 70);
            $$renderer3.push(`convertGif</code>`);
            pop_element();
            $$renderer3.push(` (formerly <code>`);
            push_element($$renderer3, "code", 121, 104);
            $$renderer3.push(`twitterGif</code>`);
            pop_element();
            $$renderer3.push(`) api parameters have been renamed for clarity as they apply (or will apply) to more services.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 122, 0);
            $$renderer3.push(`added a bunch of new `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/blob/main/docs/api-env-variables.md",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->api instance environment variables`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->: <code>`);
            push_element($$renderer3, "code", 125, 52);
            $$renderer3.push(`FORCE_LOCAL_PROCESSING</code>`);
            pop_element();
            $$renderer3.push(`, <code>`);
            push_element($$renderer3, "code", 125, 89);
            $$renderer3.push(`API_ENV_FILE</code>`);
            pop_element();
            $$renderer3.push(`, <code>`);
            push_element($$renderer3, "code", 125, 116);
            $$renderer3.push(`SESSION_RATELIMIT_WINDOW</code>`);
            pop_element();
            $$renderer3.push(`, <code>`);
            push_element($$renderer3, "code", 125, 155);
            $$renderer3.push(`SESSION_RATELIMIT_MAX</code>`);
            pop_element();
            $$renderer3.push(`, <code>`);
            push_element($$renderer3, "code", 125, 191);
            $$renderer3.push(`TUNNEL_RATELIMIT_WINDOW</code>`);
            pop_element();
            $$renderer3.push(`, <code>`);
            push_element($$renderer3, "code", 125, 229);
            $$renderer3.push(`TUNNEL_RATELIMIT_MAX</code>`);
            pop_element();
            $$renderer3.push(`, <code>`);
            push_element($$renderer3, "code", 125, 264);
            $$renderer3.push(`CUSTOM_INNERTUBE_CLIENT</code>`);
            pop_element();
            $$renderer3.push(`, <code>`);
            push_element($$renderer3, "code", 125, 302);
            $$renderer3.push(`YOUTUBE_SESSION_SERVER</code>`);
            pop_element();
            $$renderer3.push(`, <code>`);
            push_element($$renderer3, "code", 125, 339);
            $$renderer3.push(`YOUTUBE_SESSION_INNERTUBE_CLIENT</code>`);
            pop_element();
            $$renderer3.push(`, <code>`);
            push_element($$renderer3, "code", 125, 386);
            $$renderer3.push(`YOUTUBE_ALLOW_BETTER_AUDIO</code>`);
            pop_element();
            $$renderer3.push(`.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <h2>`);
            push_element($$renderer3, "h2", 127, 0);
            $$renderer3.push(`youtube improvements</h2>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 128, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 129, 0);
            $$renderer3.push(`added a new option in `);
            OuterLink($$renderer3, {
              href: "/settings/audio#youtube-better-audio",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->audio settings`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> to prefer better audio quality from youtube when available.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 132, 0);
            $$renderer3.push(`near infinite amount of changes and improvements on cobalt &amp; infrastructure levels to improve reliability and recover youtube functionality.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 133, 0);
            $$renderer3.push(`cobalt now returns a more appropriate error message if a youtube video is locked behind drm.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 134, 0);
            $$renderer3.push(`added itunnel transplating to allow in-place tunnel resume after an [intentional] error from origin’s side.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <h2>`);
            push_element($$renderer3, "h2", 136, 0);
            $$renderer3.push(`other service improvements</h2>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 137, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 138, 0);
            $$renderer3.push(`added support for <strong>`);
            push_element($$renderer3, "strong", 138, 22);
            $$renderer3.push(`xiaohongshu</strong>`);
            pop_element();
            $$renderer3.push(`.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 139, 0);
            $$renderer3.push(`<strong>`);
            push_element($$renderer3, "strong", 139, 4);
            $$renderer3.push(`twitter:</strong>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 140, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 141, 0);
            $$renderer3.push(`added support for saving media from ad cards.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 142, 0);
            $$renderer3.push(`added fallback to the syndication api for better reliability due to constant twitter downtimes &amp; lockdowns.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(`</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 145, 0);
            $$renderer3.push(`<strong>`);
            push_element($$renderer3, "strong", 145, 4);
            $$renderer3.push(`reddit:</strong>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 146, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 147, 0);
            $$renderer3.push(`expanded support for various link types, including mobile (e.g., <code>`);
            push_element($$renderer3, "code", 147, 69);
            $$renderer3.push(`m.reddit.com</code>`);
            pop_element();
            $$renderer3.push(`) and many other short link formats.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(`</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 150, 0);
            $$renderer3.push(`<strong>`);
            push_element($$renderer3, "strong", 150, 4);
            $$renderer3.push(`instagram:</strong>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 151, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 152, 0);
            $$renderer3.push(`added support for more links, including the new <code>`);
            push_element($$renderer3, "code", 152, 52);
            $$renderer3.push(`share</code>`);
            pop_element();
            $$renderer3.push(` format.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 153, 0);
            $$renderer3.push(`implemented more specific errors for age-restricted and private content.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 154, 0);
            $$renderer3.push(`fixed an issue where posts might have not correctly fallen back to a photo if a video URL was missing.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(`</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 157, 0);
            $$renderer3.push(`<strong>`);
            push_element($$renderer3, "strong", 157, 4);
            $$renderer3.push(`tiktok:</strong>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 158, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 159, 0);
            $$renderer3.push(`added support for tiktok lite urls.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 160, 0);
            $$renderer3.push(`fixed parsing of some mobile tiktok links.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 161, 0);
            $$renderer3.push(`updated the primary tiktok domain used by the api due to previous dns issues.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(`</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 164, 0);
            $$renderer3.push(`<strong>`);
            push_element($$renderer3, "strong", 164, 4);
            $$renderer3.push(`snapchat:</strong>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 165, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 166, 0);
            $$renderer3.push(`fixed an issue where story extraction could fail if certain profile parameters were missing.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 167, 0);
            $$renderer3.push(`added support for new link patterns.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(`</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 170, 0);
            $$renderer3.push(`<strong>`);
            push_element($$renderer3, "strong", 170, 4);
            $$renderer3.push(`pinterest:</strong>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 171, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 172, 0);
            $$renderer3.push(`fixed video parsing for certain types of pins.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(`</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 175, 0);
            $$renderer3.push(`<strong>`);
            push_element($$renderer3, "strong", 175, 4);
            $$renderer3.push(`bluesky:</strong>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 176, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 177, 0);
            $$renderer3.push(`added support for downloading tenor gifs from bluesky posts.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(`</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 180, 0);
            $$renderer3.push(`<strong>`);
            push_element($$renderer3, "strong", 180, 4);
            $$renderer3.push(`odnoklassniki (ok):</strong>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 181, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 182, 0);
            $$renderer3.push(`fixed an issue where author information wasn’t handled properly.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(`</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 185, 0);
            $$renderer3.push(`<strong>`);
            push_element($$renderer3, "strong", 185, 4);
            $$renderer3.push(`loom:</strong>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 186, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 187, 0);
            $$renderer3.push(`added support for links with video titles.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 188, 0);
            $$renderer3.push(`fixed support for more video types.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(`</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 191, 0);
            $$renderer3.push(`<strong>`);
            push_element($$renderer3, "strong", 191, 4);
            $$renderer3.push(`facebook:</strong>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 192, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 193, 0);
            $$renderer3.push(`fixed issues caused by rate limiting.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(`</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <h2>`);
            push_element($$renderer3, "h2", 197, 0);
            $$renderer3.push(`documentation improvements</h2>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 198, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 199, 0);
            $$renderer3.push(`created a new document for `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/blob/main/docs/api-env-variables.md",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->api instance environment variables`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> with detailed &amp; up-to-date info about each variable.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 203, 0);
            $$renderer3.push(`rewrote `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/blob/main/docs/api.md",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->api docs`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> to be easier to read and added all new &amp; previously missing info.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 207, 0);
            $$renderer3.push(`updated the list of dependencies &amp; open-source shoutouts in `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/blob/main/api/README.md",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->api`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> &amp; `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/blob/main/web/README.md",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->web`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> readme docs.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 214, 0);
            $$renderer3.push(`added an example for setting up <code>`);
            push_element($$renderer3, "code", 214, 36);
            $$renderer3.push(`yt-session-generator</code>`);
            pop_element();
            $$renderer3.push(` in the docker compose documentation.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 215, 0);
            $$renderer3.push(`updated the “run an instance” guide with a more prominent note about abuse prevention.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <h2>`);
            push_element($$renderer3, "h2", 217, 0);
            $$renderer3.push(`more internal improvements</h2>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 218, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 219, 0);
            $$renderer3.push(`introduced an abstract storage class and implemented opfs (origin private file system) and memory storage backends. this is the foundation of the new local processing features, and makes it possible to operate on devices with low RAM.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 220, 0);
            $$renderer3.push(`session tokens are now bound to ip hashes, locking down their usage and improving security.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 221, 0);
            $$renderer3.push(`lots of other refactoring and code cleanups across both api and web components.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 222, 0);
            $$renderer3.push(`numerous test fixes, additions, and ci pipeline improvements.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 223, 0);
            $$renderer3.push(`removed unused packages &amp; updated many dependencies.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <h2>`);
            push_element($$renderer3, "h2", 225, 0);
            $$renderer3.push(`all changes are on github</h2>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 226, 0);
            $$renderer3.push(`like always, you can check `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/compare/41430ff...a52dde7",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->all commits since the 10.5 release on github`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> for even more details, if you’re curious.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 230, 0);
            $$renderer3.push(`this update was made with a lot of love and care, so we hope you enjoy it as much as we enjoyed making it.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 231, 0);
            $$renderer3.push(`that’s all for now, we wish you an amazing summer!</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 232, 0);
            $$renderer3.push(`~ your friends at imput ❤️</p>`);
            pop_element();
          }),
          $$slots: { default: true }
        }
      ]));
    },
    _1_0_md
  );
}
_1_0_md.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  _1_0_md as default,
  metadata
};
//# sourceMappingURL=11.0.js.map
