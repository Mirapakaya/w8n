import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification } from "./index2.js";
import { C as ChangelogEntryWrapper } from "./ChangelogEntryWrapper.js";
import { O as OuterLink } from "./OuterLink.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
_0_0_md[FILENAME] = "changelogs/10.0.md";
const metadata = {
  "title": "cobalt, reborn",
  "date": "9 Sept, 2024",
  "banner": {
    "file": "cobalt10.webp",
    "alt": "meowth plush staring into a screen with cobalt 10 ui shown."
  }
};
const { title, date, banner } = metadata;
function _0_0_md($$renderer, $$props) {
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
            $$renderer3.push(`everything is new! this update marks the start of the latest chapter for cobalt. we spent the entire summer working hard to deliver the best experience ever, and we really hope you enjoy the rebirth of cobalt.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 12, 0);
            $$renderer3.push(`before we list the new features, we also added support for a couple of new services: facebook, bluesky, loom, and snapchat.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 13, 0);
            $$renderer3.push(`cobalt already supports downloading videos from bluesky and will continue to do so after they’re officially released. we also added support for saving images from all supported services (such as twitter).</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 14, 0);
            $$renderer3.push(`now, here’s the gist of what’s new in the web app:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 15, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 16, 0);
            $$renderer3.push(`the web app was rebuilt from the ground up with usability &amp; accessibility in mind. everyone will enjoy using the new web app, even if they rely on screen readers or other accessibility tools.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 17, 0);
            OuterLink($$renderer3, {
              href: "/remux",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->on-device remuxing (beta)`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->. this feature solves all compatibility issues with old software. just drop the file into the remux page, and it’ll fix it up to make it work with your favorite apps! vegas pro, logic pro, fl studio, you name it.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 18, 0);
            OuterLink($$renderer3, {
              href: "/settings",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->all-new settings page`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->. settings are now way easier to understand and use. everything is appropriately labeled, categorized, and described.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 19, 0);
            OuterLink($$renderer3, {
              href: "/settings/audio#audio-bitrate",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->custom audio bitrate`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->. you can now choose what bitrate to use when processing audio.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 20, 0);
            OuterLink($$renderer3, {
              href: "/settings/instances#community",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->community instances (beta)`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->, right in the main web app. just go to instance settings and use a custom processing server if you wish. make sure to read the important safety message.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 21, 0);
            OuterLink($$renderer3, {
              href: "/settings/privacy#tunnel",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->tunnel all files (beta)`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->. this feature will hide your ip address, browser info, and bypass local network restrictions. all downloaded files will also have pretty filenames.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 22, 0);
            $$renderer3.push(`new localization system. this allowed us to implement a `);
            OuterLink($$renderer3, {
              href: "/settings/appearance#language",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->language picker`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> right into cobalt. expect more languages in the future!</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 25, 0);
            $$renderer3.push(`more granular error messages with proper context. no more grouped errors such as “this happened or this or that idk lol guess”.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 26, 0);
            OuterLink($$renderer3, {
              href: "/settings/advanced#data",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->settings data management`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->. you can now export, import, or wipe settings.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 27, 0);
            OuterLink($$renderer3, {
              href: "/donate",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->new donate page`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->. the donation page has been completely reimagined, with more ways to support us than ever (via stripe and liberapay), and via sharing cobalt with a friend.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 28, 0);
            OuterLink($$renderer3, {
              href: "/about",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->comprehensive about page`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->. the new about page includes more info than ever before, and we will be progressively adding more content there to make sure there is no more confusion, period.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 29, 0);
            $$renderer3.push(`convenient updates page (<em>`);
            push_element($$renderer3, "em", 29, 29);
            $$renderer3.push(`you’re here</em>`);
            pop_element();
            $$renderer3.push(`). the new updates page is comfortable to read and navigate. we have also moved to using markdown so that we can do <em>`);
            push_element($$renderer3, "em", 29, 165);
            $$renderer3.push(`this</em>`);
            pop_element();
            $$renderer3.push(` and <strong>`);
            push_element($$renderer3, "strong", 29, 183);
            $$renderer3.push(`this</strong>`);
            pop_element();
            $$renderer3.push(` and <del>`);
            push_element($$renderer3, "del", 29, 209);
            $$renderer3.push(`that</del>`);
            pop_element();
            $$renderer3.push(`. it also includes more changelogs than ever before.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 30, 0);
            $$renderer3.push(`tab key navigation across the entire web app.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 31, 0);
            $$renderer3.push(`new navigation system with proper routing, history, and all other benefits. it is now persistent and always stays on the screen.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 32, 0);
            $$renderer3.push(`new dialog system. dialogs now use native html elements, meaning that they work as you’d expect. no more finnicky navigation.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 33, 0);
            $$renderer3.push(`new picker dialog. pretty, easy to use, and works beautifully on all devices.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 35, 0);
            $$renderer3.push(`…and this is just the tip of the iceberg. we couldn’t possibly list all changes. just go and take a look around, don’t be scared to press all buttons you see.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 36, 0);
            $$renderer3.push(`and for nerds, we have a giant list of backend changes (that we are also excited about):</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 37, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 38, 0);
            $$renderer3.push(`completely restructured API schema and endpoints.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 39, 0);
            $$renderer3.push(`API now has error codes instead of messages that used to contain HTML, and the error responses also include a separated error context that is much easier to parse.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 40, 0);
            $$renderer3.push(`server info endpoint returns a lot more contextual information about each instance.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 41, 0);
            $$renderer3.push(`API and web codebases have been completely separated.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 42, 0);
            $$renderer3.push(`support for OAuth2 tokens for youtube.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 43, 0);
            $$renderer3.push(`implemented JWT sessions, which are generated based on a Turnstile challenge or in the future by an API key.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 44, 0);
            $$renderer3.push(`streams are now tunnels.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 45, 0);
            $$renderer3.push(`API now returns the filename in the response instead of just as content-disposition for tunnels.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 46, 0);
            $$renderer3.push(`range requests are now supported for direct tunnels, which means these requests are also pauseable and resumable.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 47, 0);
            $$renderer3.push(`a ton of refactoring in continuous effort to make the codebase readable for everyone.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 49, 0);
            $$renderer3.push(`this update allows us to actually innovate and develop new &amp; exciting features. we are no longer held back by the legacy codebase. first feature of such kind is on-device remuxing. go check it out!</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 50, 0);
            $$renderer3.push(`oh yeah, we now have over 2 million monthly users. kind of insane.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 51, 0);
            $$renderer3.push(`we hope you enjoy this update as much as we enjoyed making it. it was a really fun summer project for both of us.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 52, 0);
            $$renderer3.push(`have a lovely day :D</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 53, 0);
            $$renderer3.push(`~ your friends at imput</p>`);
            pop_element();
          }),
          $$slots: { default: true }
        }
      ]));
    },
    _0_0_md
  );
}
_0_0_md.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  _0_0_md as default,
  metadata
};
//# sourceMappingURL=10.0.js.map
