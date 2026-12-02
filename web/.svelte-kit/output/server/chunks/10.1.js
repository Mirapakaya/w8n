import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification } from "./index2.js";
import { C as ChangelogEntryWrapper } from "./ChangelogEntryWrapper.js";
import { O as OuterLink } from "./OuterLink.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
_0_1_md[FILENAME] = "changelogs/10.1.md";
const metadata = {
  "title": "squashing bugs, improving security and ux",
  "date": "1 Oct, 2024",
  "banner": {
    "file": "meowth101hammer.webp",
    "alt": "meowth plush getting squished with a hammer."
  }
};
const { title, date, banner } = metadata;
function _0_1_md($$renderer, $$props) {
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
            $$renderer3.push(`this update enhances the cobalt experience all around, here’s everything that we added or changed since 10.0:</p>`);
            pop_element();
            $$renderer3.push(` <h3>`);
            push_element($$renderer3, "h3", 12, 0);
            $$renderer3.push(`saving improvements:</h3>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 13, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 14, 0);
            $$renderer3.push(`youtube videos encoded in av1 are now downloaded in the webm container. they also include opus audio for the best quality all around.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 15, 0);
            $$renderer3.push(`fixed various bugs related to the download process on older devices/browsers. cobalt should work everywhere within sane limits.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 16, 0);
            $$renderer3.push(`fixed downloading of twitch clips.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 17, 0);
            $$renderer3.push(`fixed a bug where cobalt wouldn’t download bluesky videos that are in a post with a quote.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 18, 0);
            $$renderer3.push(`fixed a bug that caused some youtube music videos to fail to download due to differently formatted metadata.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 19, 0);
            $$renderer3.push(`cobalt will no longer unexpectedly open video files on iOS. instead, a dialog with other options will be shown. this had to be done due to missing “download” button in safari’s video player. you can override this by enabling `);
            OuterLink($$renderer3, {
              href: "/settings/privacy#tunnel",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->forced tunneling`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 22, 0);
            $$renderer3.push(`fixed a bug in filename generation where certain information was added to the filename even if cobalt didn’t have it (such as youtube video format).</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <h3>`);
            push_element($$renderer3, "h3", 24, 0);
            $$renderer3.push(`general ui/ux improvements:</h3>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 25, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 26, 0);
            $$renderer3.push(`added a button to quickly copy a link to the section in settings or about page.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 27, 0);
            $$renderer3.push(`added <code>`);
            push_element($$renderer3, "code", 27, 10);
            $$renderer3.push(`(remux)</code>`);
            pop_element();
            $$renderer3.push(` to filenames of remuxed videos to distinguish them from the original file.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 28, 0);
            $$renderer3.push(`improved the look &amp; behavior of the sidebar.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 29, 0);
            $$renderer3.push(`fixed cursor appearance to update correctly when using the sidebar or subpage navigation.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 30, 0);
            $$renderer3.push(`added a stepped scroller to the donation options card `);
            OuterLink($$renderer3, {
              href: "/donate",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->on the donate page`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 33, 0);
            $$renderer3.push(`tweaked the `);
            OuterLink($$renderer3, {
              href: "/donate",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->donate page`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> layout to be cleaner and more flexible.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 34, 0);
            $$renderer3.push(`fixed tab navigation for donation option buttons.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 35, 0);
            $$renderer3.push(`updated the `);
            OuterLink($$renderer3, {
              href: "/updates#10.0",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->10.0 changelog banner`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> to be less boring.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 36, 0);
            $$renderer3.push(`fixed a bug that caused some changelog dates to be displayed a day later than intended.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 37, 0);
            $$renderer3.push(`changelog banner can now be saved with a right click.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 38, 0);
            $$renderer3.push(`cobalt version now gently fades in on the `);
            OuterLink($$renderer3, {
              href: "/settings",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->settings page`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 41, 0);
            $$renderer3.push(`fixed the position of the notch easter egg on iPhone XR, 11, 16 Pro, and 16 Pro Max.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 42, 0);
            $$renderer3.push(`cobalt will let you paste the link even if the anti-bot check isn’t completed yet. if anything goes wrong regarding anti-bot checks, cobalt will let you know.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 43, 0);
            $$renderer3.push(`fixed a bunch of typos and minor grammatical errors.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 44, 0);
            $$renderer3.push(`other minor changes.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <h3>`);
            push_element($$renderer3, "h3", 46, 0);
            $$renderer3.push(`about page improvements:</h3>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 47, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 48, 0);
            $$renderer3.push(`added motivation section to the `);
            OuterLink($$renderer3, {
              href: "/about/general",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->general about page`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 51, 0);
            $$renderer3.push(`added a list of beta testers to the `);
            OuterLink($$renderer3, {
              href: "/about/credits",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->credits page`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 54, 0);
            $$renderer3.push(`rephrased some about sections to improve clarity and readability.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 55, 0);
            $$renderer3.push(`made about page body narrower to be easier to read.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 56, 0);
            $$renderer3.push(`added extra padding between sections on about page to increase readability.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <h3>`);
            push_element($$renderer3, "h3", 58, 0);
            $$renderer3.push(`internal improvements:</h3>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 59, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 60, 0);
            $$renderer3.push(`cobalt now preloads server info for quicker access to supported services &amp; loading turnstile on demand.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 61, 0);
            $$renderer3.push(`converted all elements and the about page to be translatable in preparations for community-sourced translations <em>`);
            push_element($$renderer3, "em", 61, 116);
            $$renderer3.push(`(coming soon!)</em>`);
            pop_element();
            $$renderer3.push(`.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 62, 0);
            $$renderer3.push(`added <code>`);
            push_element($$renderer3, "code", 62, 10);
            $$renderer3.push(`content-security-policy</code>`);
            pop_element();
            $$renderer3.push(` header to restrict and better prevent XSS attacks.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 63, 0);
            $$renderer3.push(`moved the turnstile bot check key to the server, making it load the script on the client only if necessary.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 64, 0);
            $$renderer3.push(`fixed a bug in the api that allowed for making requests without a valid <code>`);
            push_element($$renderer3, "code", 64, 76);
            $$renderer3.push(`Accept</code>`);
            pop_element();
            $$renderer3.push(` header if authentication wasn’t enabled on an instance.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 66, 0);
            $$renderer3.push(`you can also check `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/compare/08bc5022...f461b02f",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->all commits since the 10.0 release on github`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 70, 0);
            $$renderer3.push(`we hope you enjoy this stable update and have a wonderful day!</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 71, 0);
            $$renderer3.push(`~ your friends at imput ❤️</p>`);
            pop_element();
          }),
          $$slots: { default: true }
        }
      ]));
    },
    _0_1_md
  );
}
_0_1_md.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  _0_1_md as default,
  metadata
};
//# sourceMappingURL=10.1.js.map
