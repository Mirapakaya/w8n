import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification } from "./index2.js";
import { C as ChangelogEntryWrapper } from "./ChangelogEntryWrapper.js";
import { O as OuterLink } from "./OuterLink.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
__7_md[FILENAME] = "changelogs/4.7.md";
const metadata = {
  "title": "we're better together! thank you for bug reports.",
  "date": "Jan 13, 2023",
  "banner": {
    "file": "bettertogether.webp",
    "alt": "various different pokémon jumping in happiness"
  }
};
const { title, date, banner } = metadata;
function __7_md($$renderer, $$props) {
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
            $$renderer3.push(`this update includes a bunch of improvements, many of which were made thanks to the community :D</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 12, 0);
            $$renderer3.push(`service-related improvements:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 13, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 14, 0);
            $$renderer3.push(`private soundcloud links are now supported (#68);</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 15, 0);
            $$renderer3.push(`tiktok usernames with dots in them no longer confuse cobalt (#71);</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 16, 0);
            $$renderer3.push(`.ogg files no longer wrongfully include a video channel (#67);</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 17, 0);
            $$renderer3.push(`fixed an issue that caused cobalt to freak out when user attempted to download an audio from audio-only service with “mute video” option enabled.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 19, 0);
            $$renderer3.push(`ui improvements:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 20, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 21, 0);
            $$renderer3.push(`popup padding has been evened out. popups are now able to fit in more information on scroll, especially on mobile;</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 22, 0);
            $$renderer3.push(`all buttons are now of even size and are displayed without any padding issues across all modern browsers and devices;</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 23, 0);
            $$renderer3.push(`checkbox is no longer crippled on ios;</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 24, 0);
            $$renderer3.push(`many explanation texts have been simplified to get rid of unnecessary bloat (no bullshit, remember?);</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 25, 0);
            $$renderer3.push(`moved tiktok section in video settings higher due to higher priority;</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 26, 0);
            $$renderer3.push(`fixed unexpectedly displayed scrollbars on switch rows in firefox.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 28, 0);
            $$renderer3.push(`stability improvements:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 29, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 30, 0);
            $$renderer3.push(`ffmpeg process now should end upon finishing the render;</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 31, 0);
            $$renderer3.push(`ffmpeg should also quit when download is abruptly cut off;</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 32, 0);
            $$renderer3.push(`fixed a memory leak that was caused by misconfigured stream information caching (#63).</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 34, 0);
            $$renderer3.push(`internal improvements:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 35, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 36, 0);
            $$renderer3.push(`requested streams are now stored in cache for 2 minutes instead of 1000 hours (yes, 1000 hours, i fucked up);</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 37, 0);
            $$renderer3.push(`cached data is now reused if user requests same content within 2 minutes;</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 38, 0);
            $$renderer3.push(`page render module is now even cleaner than before;</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 39, 0);
            $$renderer3.push(`proper support for bullet-points in loc strings.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 41, 0);
            $$renderer3.push(`you can suggest features or report bugs on `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->github`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> or `);
            OuterLink($$renderer3, {
              href: "https://twitter.com/justusecobalt",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->twitter`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->. both work just fine, use whichever you’re more comfortable with.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 48, 0);
            $$renderer3.push(`thank you for using cobalt, and thank you for reading this changelog.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 49, 0);
            $$renderer3.push(`you’re amazing, keep it up :)</p>`);
            pop_element();
          }),
          $$slots: { default: true }
        }
      ]));
    },
    __7_md
  );
}
__7_md.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  __7_md as default,
  metadata
};
//# sourceMappingURL=4.7.js.map
