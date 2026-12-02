import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification } from "./index2.js";
import { C as ChangelogEntryWrapper } from "./ChangelogEntryWrapper.js";
import { O as OuterLink } from "./OuterLink.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
_0_3_md[FILENAME] = "changelogs/10.3.md";
const metadata = {
  "title": "fastest cobalt yet, new youtube features, translation platform, and a lot more",
  "date": "4 Nov, 2024",
  "banner": {
    "file": "meowbalt_very_fast.webp",
    "alt": "meowbalt absolutely zooming through space and time (only meowbalt and his speed trail are pictured)."
  }
};
const { title, date, banner } = metadata;
function _0_3_md($$renderer, $$props) {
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
            $$renderer3.push(`oh-so-fast</h2>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 12, 0);
            $$renderer3.push(`starting from this update, cobalt can run several instances in parallel, reducing load on individual instances and making it much faster.
previously cobalt ran on <em>`);
            push_element($$renderer3, "em", 13, 25);
            $$renderer3.push(`only one thread</em>`);
            pop_element();
            $$renderer3.push(`, and it’s honestly impressive that it lasted this long.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 14, 0);
            $$renderer3.push(`we tested cobalt under peak traffic load &amp; same network conditions:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 15, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 16, 0);
            $$renderer3.push(`initial request processing is now <strong>`);
            push_element($$renderer3, "strong", 16, 38);
            $$renderer3.push(`~14 times faster than before</strong>`);
            pop_element();
            $$renderer3.push(`.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 17, 0);
            $$renderer3.push(`starting a tunnel is now <strong>`);
            push_element($$renderer3, "strong", 17, 29);
            $$renderer3.push(`~32 times faster</strong>`);
            pop_element();
            $$renderer3.push(`.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <div style="display: flex; justify-content: center;">`);
            push_element($$renderer3, "div", 19, 0);
            $$renderer3.push(`<table>`);
            push_element($$renderer3, "table", 20, 0);
            $$renderer3.push(`<thead>`);
            push_element($$renderer3, "thead", 21, 0);
            $$renderer3.push(`<tr>`);
            push_element($$renderer3, "tr", 22, 0);
            $$renderer3.push(`<th>`);
            push_element($$renderer3, "th", 23, 0);
            $$renderer3.push(`</th>`);
            pop_element();
            $$renderer3.push(`<th>`);
            push_element($$renderer3, "th", 24, 0);
            $$renderer3.push(`10.2</th>`);
            pop_element();
            $$renderer3.push(`<th>`);
            push_element($$renderer3, "th", 25, 0);
            $$renderer3.push(`<strong>`);
            push_element($$renderer3, "strong", 25, 4);
            $$renderer3.push(`10.3</strong>`);
            pop_element();
            $$renderer3.push(`</th>`);
            pop_element();
            $$renderer3.push(`</tr>`);
            pop_element();
            $$renderer3.push(`</thead>`);
            pop_element();
            $$renderer3.push(`<tbody>`);
            push_element($$renderer3, "tbody", 28, 0);
            $$renderer3.push(`<tr>`);
            push_element($$renderer3, "tr", 29, 0);
            $$renderer3.push(`<td>`);
            push_element($$renderer3, "td", 30, 0);
            $$renderer3.push(`processing</td>`);
            pop_element();
            $$renderer3.push(`<td>`);
            push_element($$renderer3, "td", 31, 0);
            $$renderer3.push(`14780ms</td>`);
            pop_element();
            $$renderer3.push(`<td>`);
            push_element($$renderer3, "td", 32, 0);
            $$renderer3.push(`<strong>`);
            push_element($$renderer3, "strong", 32, 4);
            $$renderer3.push(`1070ms</strong>`);
            pop_element();
            $$renderer3.push(`</td>`);
            pop_element();
            $$renderer3.push(`</tr>`);
            pop_element();
            $$renderer3.push(`<tr>`);
            push_element($$renderer3, "tr", 34, 0);
            $$renderer3.push(`<td>`);
            push_element($$renderer3, "td", 35, 0);
            $$renderer3.push(`starting a tunnel</td>`);
            pop_element();
            $$renderer3.push(`<td>`);
            push_element($$renderer3, "td", 36, 0);
            $$renderer3.push(`11660ms</td>`);
            pop_element();
            $$renderer3.push(`<td>`);
            push_element($$renderer3, "td", 37, 0);
            $$renderer3.push(`<strong>`);
            push_element($$renderer3, "strong", 37, 4);
            $$renderer3.push(`360ms</strong>`);
            pop_element();
            $$renderer3.push(`</td>`);
            pop_element();
            $$renderer3.push(`</tr>`);
            pop_element();
            $$renderer3.push(`</tbody>`);
            pop_element();
            $$renderer3.push(`</table>`);
            pop_element();
            $$renderer3.push(`</div>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 42, 0);
            $$renderer3.push(`these tests weren’t really scientific as we based them on screen recordings,
but the point still stands: cobalt no longer slows down and runs as fast as it can.</p>`);
            pop_element();
            $$renderer3.push(` <h2>`);
            push_element($$renderer3, "h2", 44, 0);
            $$renderer3.push(`youtube improvements</h2>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 45, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 46, 0);
            $$renderer3.push(`added a `);
            OuterLink($$renderer3, {
              href: "/settings/video#youtube-hls",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->new hls option`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> that allows for downloading <em>`);
            push_element($$renderer3, "em", 46, 119);
            $$renderer3.push(`more formats</em>`);
            pop_element();
            $$renderer3.push(` of youtube videos.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 47, 0);
            $$renderer3.push(`fixed an issue that caused long youtube videos to get abruptly cut off. if you still experience this issue, try enabling the `);
            OuterLink($$renderer3, {
              href: "/settings/video#youtube-hls",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->new hls option`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> in settings!</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 50, 0);
            $$renderer3.push(`added an option to `);
            OuterLink($$renderer3, {
              href: "/settings/audio#youtube-dub",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->pick any audio track language`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> for youtube videos in settings. all languages that youtube supports are listed, cobalt will fall back to default if preferred language isn’t available.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 53, 0);
            $$renderer3.push(`if a `);
            OuterLink($$renderer3, {
              href: "/settings/video#youtube-codec",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->youtube codec`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> isn’t available, cobalt will now fall back to the next best one.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <h2>`);
            push_element($$renderer3, "h2", 55, 0);
            $$renderer3.push(`meet weblate, a place where you can translate cobalt</h2>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 56, 0);
            $$renderer3.push(`we’re finally ready to invite you to translate cobalt to any language you like! your translation contributions are linked to your github account, so you’ll show up in cobalt’s contributors list.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 57, 0);
            $$renderer3.push(`you can start translating cobalt at `);
            OuterLink($$renderer3, {
              href: "https://i18n.imput.net/",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->i18n.imput.net`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> right now!</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 61, 0);
            $$renderer3.push(`thank you for showing such an overwhelming amount of interest in making cobalt more accessible around the world, we really appreciate it!</p>`);
            pop_element();
            $$renderer3.push(` <h2>`);
            push_element($$renderer3, "h2", 62, 0);
            $$renderer3.push(`other service improvements</h2>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 63, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 64, 0);
            $$renderer3.push(`added support for bookmark links from twitter.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 65, 0);
            $$renderer3.push(`fixed parsing of some mobile tiktok links.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 66, 0);
            $$renderer3.push(`fixed twitter gifs having an incorrect extension in the content picker.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 67, 0);
            $$renderer3.push(`fixed a bug that broke downloading older (shorter) links from streamable.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 68, 0);
            $$renderer3.push(`fixed video downloading from odnoklassniki (ok.ru).</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <h2>`);
            push_element($$renderer3, "h2", 70, 0);
            $$renderer3.push(`ui/ux improvements</h2>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 71, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 72, 0);
            OuterLink($$renderer3, {
              href: "/settings/privacy#tunnel",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->always-on file tunneling`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> is out of beta! feel free to use it if your isp tracks or filters your internet traffic.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 73, 0);
            $$renderer3.push(`redesigned the `);
            OuterLink($$renderer3, {
              href: "/about/community",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->community &amp; support page`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->, added bluesky and removed support email.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 74, 0);
            $$renderer3.push(`improved the debug page: added a button to copy data, added current states, fixed padding. if you’re curious, it can be enabled in `);
            OuterLink($$renderer3, {
              href: "/settings/advanced#debug",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->advanced settings`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 77, 0);
            $$renderer3.push(`reduced timeouts on action buttons in security warning popups as they were very annoying before.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 78, 0);
            $$renderer3.push(`added a message about cobalt not being fully usable without javascript when the page is loaded without it.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 79, 0);
            $$renderer3.push(`improved contrast of all emoji icons on the home/save page.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 80, 0);
            $$renderer3.push(`improved contrast of the toggle button.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 81, 0);
            $$renderer3.push(`fixed the color of text selection, it’s no longer hideous.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 82, 0);
            $$renderer3.push(`audio bitrate section now gets greyed out when it’s not applicable.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 83, 0);
            $$renderer3.push(`fixed cursor state (pointer, arrow, etc) on various buttons.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 84, 0);
            $$renderer3.push(`fixed a bug when iphone landscape mode optimizations were applied incorrectly (fix for a bug in ios firefox).</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 85, 0);
            $$renderer3.push(`various text/phrasing improvements across ui.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 86, 0);
            $$renderer3.push(`small padding improvements across ui.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 87, 0);
            $$renderer3.push(`other small improvements.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <h2>`);
            push_element($$renderer3, "h2", 89, 0);
            $$renderer3.push(`documentation improvements</h2>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 90, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 91, 0);
            $$renderer3.push(`all `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->documentation on github`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> was majorly improved. all projects and docs are now listed in the main readme. all docs are now easier to read and follow.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 95, 0);
            $$renderer3.push(`added a new document outlining all `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/blob/main/docs/protect-an-instance.md",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->instance protection methods`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> along with step-by-step tutorials on how to configure them.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 99, 0);
            $$renderer3.push(`added a tutorial for `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/blob/main/docs/configure-for-youtube.md",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->configuring a cobalt instance for youtube downloading`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 103, 0);
            $$renderer3.push(`updated `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/blob/main/CONTRIBUTING.md",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->contribution guidelines`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 107, 0);
            $$renderer3.push(`updated `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/tree/main/docs/examples",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->examples`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> for cookie &amp; docker compose files. we now recommend running cobalt api as <strong>`);
            push_element($$renderer3, "strong", 110, 99);
            $$renderer3.push(`read only</strong>`);
            pop_element();
            $$renderer3.push(` image, as it ensures that it wasn’t tampered with. we do it on our servers, too.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <h2>`);
            push_element($$renderer3, "h2", 112, 0);
            $$renderer3.push(`internal improvements for nerds</h2>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 113, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 114, 0);
            $$renderer3.push(`added support for api keys, api instance hosters are now able to limit access to a set of people. you can see `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/blob/main/docs/protect-an-instance.md#configure-api-keys",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->how to configure them on github`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 118, 0);
            $$renderer3.push(`cobalt api docker image is now running alpine &amp; node 23. it’s also much smaller than before.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 119, 0);
            $$renderer3.push(`instances now log whether they were able to load cookies or api keys. no more guessing if your config works or not.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 120, 0);
            $$renderer3.push(`updated the console error when cobalt api is configured incorrectly.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 121, 0);
            $$renderer3.push(`majorly refactored the youtube module.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 122, 0);
            $$renderer3.push(`lots of general api code refactoring.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 123, 0);
            $$renderer3.push(`improved settings schema migration on frontend.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 124, 0);
            $$renderer3.push(`removed outdated api functions, util scripts, and docs.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <h2>`);
            push_element($$renderer3, "h2", 126, 0);
            $$renderer3.push(`fixed a XSS vulnerability that wasn’t exploited</h2>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 127, 0);
            $$renderer3.push(`a malicious cobalt instance could serve links with the javascript: protocol, resulting in XSS when the user tries to download an item from a picker.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 128, 0);
            $$renderer3.push(`as far as we know, this vulnerability was never found and exploited in the wild, but we still urge all frontend instance hosters to <strong>`);
            push_element($$renderer3, "strong", 128, 135);
            $$renderer3.push(`update their instances asap</strong>`);
            pop_element();
            $$renderer3.push(`. cobalt.tools and all other instances that configured CSP correctly weren’t affected by this vulnerability.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 129, 0);
            $$renderer3.push(`this issue was fully fixed in `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/commit/c4be1d3a37b0deb6b6087ec7a815262ac942daf1",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->c4be1d3`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> and `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/security/advisories/GHSA-cm4c-v4cm-3735",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->an advisory with CVE was posted on github`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 136, 0);
            $$renderer3.push(`if you ever discover a security vulnerability in cobalt, please report it responsibly `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/security/advisories/new",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->on github`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->. we’ll make sure to fix it as soon as possible!</p>`);
            pop_element();
            $$renderer3.push(` <h2>`);
            push_element($$renderer3, "h2", 140, 0);
            $$renderer3.push(`where’s 10.2?</h2>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 141, 0);
            $$renderer3.push(`we were very excited to release the first part of changes, so we bumped the version early. then, we decided to make cobalt faster, so now we’re at 10.3!</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 142, 0);
            $$renderer3.push(`<em>`);
            push_element($$renderer3, "em", 142, 3);
            $$renderer3.push(`we also silently released changes in prod before the announcement, teehee :3c</em>`);
            pop_element();
            $$renderer3.push(`</p>`);
            pop_element();
            $$renderer3.push(` <h2>`);
            push_element($$renderer3, "h2", 143, 0);
            $$renderer3.push(`all changes are on github</h2>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 144, 0);
            $$renderer3.push(`as always, you can check `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/compare/f461b02...c021293",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->all commits since the 10.1 release on github`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> for even more details.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 148, 0);
            $$renderer3.push(`we hope you enjoy this update as much as you enjoy fresh air, because it really feels like one!</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 149, 0);
            $$renderer3.push(`~ your friends at imput ❤️</p>`);
            pop_element();
          }),
          $$slots: { default: true }
        }
      ]));
    },
    _0_3_md
  );
}
_0_3_md.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  _0_3_md as default,
  metadata
};
//# sourceMappingURL=10.3.js.map
