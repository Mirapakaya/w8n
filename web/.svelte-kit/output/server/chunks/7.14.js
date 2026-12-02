import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification } from "./index2.js";
import { C as ChangelogEntryWrapper } from "./ChangelogEntryWrapper.js";
import { O as OuterLink } from "./OuterLink.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
__14_md[FILENAME] = "changelogs/7.14.md";
const metadata = {
  "title": "now helping over 1 million people monthly",
  "date": "May 17, 2024",
  "banner": {
    "file": "millionusers.webp",
    "alt": "collage of two photos, side by side. left photo: brown cake with 7 lit candles forming 1000000 and one ferrero rocher candy in the middle with cobalt (double greater than symbol) logo on it. right photo: chocolate cake with 7 lit candles forming 1000000 and cobalt logo formed with whipped cream on the cake. two plushes of meowth and pompompurin in party hats are seen behind the cake."
  }
};
const { title, date, banner } = metadata;
function __14_md($$renderer, $$props) {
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
            $$renderer3.push(`yesterday, cobalt hit 1 million users around the world! it’s an absolutely insane milestone for us and we’re incredibly grateful to everyone saving and creating what they love with help of cobalt. thank you for being our friends.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 12, 0);
            $$renderer3.push(`in anticipation of 7 figure user count, we’ve revamped the cobalt codebase and infrastructure to be faster and more reliable than ever. a combination of many changes has resulted into incredible download speeds (up to 30 MB/s, as tested by both developers in europe).</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 13, 0);
            $$renderer3.push(`note: there’s no backend instance in asia just yet, so if you’re there, you might experience average speeds <em>`);
            push_element($$renderer3, "em", 13, 111);
            $$renderer3.push(`for now</em>`);
            pop_element();
            $$renderer3.push(`. you can help us afford a dedicated server in asia by donating to cobalt in the “donate” menu.</p>`);
            pop_element();
            $$renderer3.push(` <span class="text-backdrop">`);
            push_element($$renderer3, "span", 14, 0);
            $$renderer3.push(`changes since the last major update</span>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 15, 0);
            $$renderer3.push(`service improvements:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 16, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 17, 0);
            $$renderer3.push(`youtube music support on the main instance is back!</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 18, 0);
            $$renderer3.push(`added support for pinterest images and gifs.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 19, 0);
            $$renderer3.push(`cobalt will now use original soundcloud mp3 file when available.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 20, 0);
            $$renderer3.push(`fixed a youtube bug that prevented some videos from downloading.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 22, 0);
            $$renderer3.push(`ui/ux improvements:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 23, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 24, 0);
            $$renderer3.push(`cobalt web app is now fully optimized for ipad. you can add it to home screen from share menu to make it act like a native app!</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 25, 0);
            $$renderer3.push(`majorly reduced vertical padding when viewing cobalt in mobile web browser, allowing for more content at once. most noticeable on smaller screens.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 26, 0);
            $$renderer3.push(`status bar color is now dynamic in the web browser on ios and web app on android.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 27, 0);
            $$renderer3.push(`web app on android feels way more native than before.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 28, 0);
            $$renderer3.push(`filename style icons are no longer blurry in safari.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 29, 0);
            $$renderer3.push(`changelog notification no longer overlaps with dynamic island on newer iphones when cobalt is installed as a web app.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 30, 0);
            $$renderer3.push(`fixed safe area padding.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 32, 0);
            $$renderer3.push(`other changes:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 33, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 34, 0);
            $$renderer3.push(`added support for `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/freebind.js",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->freebind`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->, made by one of the cobalt developers.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 38, 0);
            $$renderer3.push(`rate limit and max video length limits are now customizable through `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/blob/main/docs/run-an-instance.md#variables-for-api",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->environment variables`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 42, 0);
            $$renderer3.push(`cobalt api now returns rate limit headers at all times.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 43, 0);
            $$renderer3.push(`majorly cleaned up the codebase: removed unnecessary functions, rewrote those that were cryptic and confusing. it’s way more comprehensible and contribution-friendly than ever before.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 44, 0);
            $$renderer3.push(`moved the `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->cobalt repo`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> to our organization on github. everything stayed the same and all old links link back to it.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 49, 0);
            $$renderer3.push(`note for instance hosters:
along with cobalt repo, the docker image also moved! please update the url for it in your config along with watchtower args to include restarting containers (just in case) as seen in `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/blob/main/docs/examples/docker-compose.example.yml",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->updated docker compose example`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->. we’re mirroring packages to old url for now, but it won’t last forever.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 54, 0);
            $$renderer3.push(`that’s it for now! hope you have an amazing day and share the 1 million celebration with us :)</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 55, 0);
            $$renderer3.push(`join our `);
            OuterLink($$renderer3, {
              href: "https://discord.gg/pQPt8HBUPu",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->discord server`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> to discuss everything cobalt there</p>`);
            pop_element();
          }),
          $$slots: { default: true }
        }
      ]));
    },
    __14_md
  );
}
__14_md.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  __14_md as default,
  metadata
};
//# sourceMappingURL=7.14.js.map
