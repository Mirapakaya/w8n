import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification } from "./index2.js";
import { C as ChangelogEntryWrapper } from "./ChangelogEntryWrapper.js";
import { O as OuterLink } from "./OuterLink.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
__0_md[FILENAME] = "changelogs/6.0.md";
const metadata = {
  "title": "better reliability, new infrastructure, pinterest support, and way more!",
  "date": "June 7, 2023",
  "banner": {
    "file": "catswitchboxes.webp",
    "alt": "a cat climbing into two empty boxes of asahi beer"
  }
};
const { title, date, banner } = metadata;
function __0_md($$renderer, $$props) {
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
            $$renderer3.push(`hey! long time no see, hopefully over 40 changes will make up for it :)</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 12, 0);
            $$renderer3.push(`cobalt now has an official community discord server. you can go there for news, support, or just to chat. `);
            OuterLink($$renderer3, {
              href: "https://discord.gg/pQPt8HBUPu",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->go check it out!`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----></p>`);
            pop_element();
            $$renderer3.push(` <span class="text-backdrop">`);
            push_element($$renderer3, "span", 16, 0);
            $$renderer3.push(`tl;dr</span>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 17, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 18, 0);
            $$renderer3.push(`new infra, new hosting structure, new main instance api url. developers, `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/blob/main/docs/api.md",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->get it here`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 22, 0);
            $$renderer3.push(`added support for pinterest, vine archive, tumblr audio, youtube vr videos.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 23, 0);
            $$renderer3.push(`better web app performance and look.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 24, 0);
            $$renderer3.push(`better stability thanks to load balancing.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 25, 0);
            $$renderer3.push(`(hopefully) no more random video/audio download drops.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 27, 0);
            $$renderer3.push(`service improvements:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 28, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 29, 0);
            $$renderer3.push(`added support for pinterest videos and stories (pr by `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/commit/40291c4d24cb5f441cdddfd26104f149bc4ee27c",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->@Snazzah`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->).</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 33, 0);
            $$renderer3.push(`added support for tumblr audio. sorry, tumblr.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 34, 0);
            $$renderer3.push(`added support for youtube vr videos. please note that they’re in youtube’s proprietary ratio.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 35, 0);
            $$renderer3.push(`added support for vine archive.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 36, 0);
            $$renderer3.push(`added support for ancient vk videos in 240p.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 37, 0);
            $$renderer3.push(`fixed an issue related to muted video downloads from tumblr.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 38, 0);
            $$renderer3.push(`moved to twitter v2 api.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 39, 0);
            $$renderer3.push(`soundcloud share links are now processed without errors.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 41, 0);
            $$renderer3.push(`ui improvements:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 42, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 43, 0);
            $$renderer3.push(`lazy image loading. should significantly speed up the page load.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 44, 0);
            $$renderer3.push(`fixed checkbox width on mobile devices.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 45, 0);
            $$renderer3.push(`addition of a temporary urgent notice.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 46, 0);
            $$renderer3.push(`added hover border to all buttons.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 47, 0);
            $$renderer3.push(`less annoying donation button highlight.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 48, 0);
            $$renderer3.push(`more consistent color scheme.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 49, 0);
            $$renderer3.push(`added link to a discord server into about popup.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 50, 0);
            $$renderer3.push(`remember celebratory emoji changes? they’ve been fixed, and are now dynamically loaded!</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 51, 0);
            $$renderer3.push(`changelog history now lets you try to load it again if first attempt failed for whatever reason.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 52, 0);
            $$renderer3.push(`padding (everywhere) has been slightly reduced to fit in more content and be consistent across ui.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 53, 0);
            $$renderer3.push(`added more info to the “how to save” popup for ios devices.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 54, 0);
            $$renderer3.push(`crypto wallet press-to-copy buttons now look like buttons.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 55, 0);
            $$renderer3.push(`improved ui layout for smallest screens (iphone 5, 5s, se, etc).</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 56, 0);
            $$renderer3.push(`removed partial translations for sake of clarity and consistency.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 58, 0);
            $$renderer3.push(`internal improvements:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 59, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 60, 0);
            $$renderer3.push(`separated web and api servers. they’re now completely independent and therefore more stress-resistant.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 61, 0);
            $$renderer3.push(`added a dedicated script for building the web app if you don’t want to reload the frontend server.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 62, 0);
            $$renderer3.push(`web app building improvements.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 63, 0);
            $$renderer3.push(`async localization preloading.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 64, 0);
            $$renderer3.push(`consistent server start time reporting.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 65, 0);
            $$renderer3.push(`dynamic stream and ip hashing salt generation.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 67, 0);
            $$renderer3.push(`infrastructure improvements:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 68, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 69, 0);
            $$renderer3.push(`load balancing: your api requests are now sent to the least busy server. yes, there are now several of them with more to come in the future.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 70, 0);
            $$renderer3.push(`when possible, server in closest region is used instead of a far-away one. this should help with download speeds.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 71, 0);
            $$renderer3.push(`currently there are multiple servers in europe. i will let you know when (and if) i manage to get an american one.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 73, 0);
            $$renderer3.push(`updates for developers and instance hosters:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 74, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 75, 0);
            $$renderer3.push(`server info api endpoint: you can now check up on the api server of choice. it reports all the basic info you may need. `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/blob/main/docs/api.md#get-apiserverinfo",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->check the api docs`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> for more info.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 79, 0);
            $$renderer3.push(`api names: each and every api instance should have a distinctive name. this will be useful in the future :)</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 80, 0);
            $$renderer3.push(`added docker compose sample config.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 81, 0);
            $$renderer3.push(`updated and more granular setup script.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 82, 0);
            $$renderer3.push(`better api scalability and faster server start up thanks to web and api separation.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 83, 0);
            $$renderer3.push(`added ability to specify ffmpeg threads. simply add ffmpegThreads to your environment variables!</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 85, 0);
            $$renderer3.push(`i’m still in awe from how popular cobalt has become. there are now over 200k of unique users monthly, and that number only keeps growing. i even had to come up with something to accommodate for larger traffic, it’s absolutely insane.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 86, 0);
            $$renderer3.push(`love you all, have a great day :D</p>`);
            pop_element();
          }),
          $$slots: { default: true }
        }
      ]));
    },
    __0_md
  );
}
__0_md.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  __0_md as default,
  metadata
};
//# sourceMappingURL=6.0.js.map
