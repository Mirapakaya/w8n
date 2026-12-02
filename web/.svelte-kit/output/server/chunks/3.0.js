import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification } from "./index2.js";
import { C as ChangelogEntryWrapper } from "./ChangelogEntryWrapper.js";
import { O as OuterLink } from "./OuterLink.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
__0_md[FILENAME] = "changelogs/3.0.md";
const metadata = {
  "title": "everything what you've been waiting for. welcome to cobalt 3.0 :)",
  "date": "Aug 12, 2022"
};
const { title, date } = metadata;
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
            $$renderer3.push(`follow cobalt’s twitter account for polls, updates, and more: `);
            OuterLink($$renderer3, {
              href: "https://twitter.com/justusecobalt",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->@justusecobalt`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----></p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 15, 0);
            $$renderer3.push(`stuff that you can notice:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 16, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 17, 0);
            $$renderer3.push(`<p>`);
            push_element($$renderer3, "p", 18, 0);
            $$renderer3.push(`you can now download audio from any supported service, in any format that you set in settings (+). yes, that includes mp3, which you all have been waiting for :D</p>`);
            pop_element();
            $$renderer3.push(`</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 20, 0);
            $$renderer3.push(`<p>`);
            push_element($$renderer3, "p", 21, 0);
            $$renderer3.push(`it’s now easier to switch between download modes (just a single toggle on the bottom).</p>`);
            pop_element();
            $$renderer3.push(`</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 23, 0);
            $$renderer3.push(`<p>`);
            push_element($$renderer3, "p", 24, 0);
            $$renderer3.push(`your youtube download format has been reset, sorry, but that was required to implement all audio downloads.</p>`);
            pop_element();
            $$renderer3.push(`</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 26, 0);
            $$renderer3.push(`<p>`);
            push_element($$renderer3, "p", 27, 0);
            $$renderer3.push(`default download format for youtube videos on all platforms is now webm. except for ios.</p>`);
            pop_element();
            $$renderer3.push(`</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 29, 0);
            $$renderer3.push(`<p>`);
            push_element($$renderer3, "p", 30, 0);
            $$renderer3.push(`cobalt now has emoji, just to spice up the black and white ui. all of them have been tuned to look the best in both themes. isn’t it cool?</p>`);
            pop_element();
            $$renderer3.push(`</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 32, 0);
            $$renderer3.push(`<p>`);
            push_element($$renderer3, "p", 33, 0);
            $$renderer3.push(`about, changelog, and donation popups have been merged into just one, for covnenience.</p>`);
            pop_element();
            $$renderer3.push(`</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 35, 0);
            $$renderer3.push(`<p>`);
            push_element($$renderer3, "p", 36, 0);
            $$renderer3.push(`changelog got a huge upgrade (as you can see), and now there are both major changes and latest commit info, just so commits can finally go back to being batshit insane.</p>`);
            pop_element();
            $$renderer3.push(`</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 38, 0);
            $$renderer3.push(`<p>`);
            push_element($$renderer3, "p", 39, 0);
            $$renderer3.push(`changelog popup appears on every major update, but you can disable it in settings, if you want to.</p>`);
            pop_element();
            $$renderer3.push(`</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 41, 0);
            $$renderer3.push(`<p>`);
            push_element($$renderer3, "p", 42, 0);
            $$renderer3.push(`changelog now opens by default when pressing ”?” button. i don’t think anyone reads “about” as often.</p>`);
            pop_element();
            $$renderer3.push(`</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 44, 0);
            $$renderer3.push(`<p>`);
            push_element($$renderer3, "p", 45, 0);
            $$renderer3.push(`settings (+) have been split into three tabs, also for convenience and ease of use.</p>`);
            pop_element();
            $$renderer3.push(`</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 47, 0);
            $$renderer3.push(`<p>`);
            push_element($$renderer3, "p", 48, 0);
            $$renderer3.push(`added support for donation links. you can now donate through boosty, not only via crypto :D</p>`);
            pop_element();
            $$renderer3.push(`</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 50, 0);
            $$renderer3.push(`<p>`);
            push_element($$renderer3, "p", 51, 0);
            $$renderer3.push(`donate popup has been rearranged and tuned just a tiny bit.</p>`);
            pop_element();
            $$renderer3.push(`</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 53, 0);
            $$renderer3.push(`<p>`);
            push_element($$renderer3, "p", 54, 0);
            $$renderer3.push(`you can now click away from any popup by pressing the void behind it.</p>`);
            pop_element();
            $$renderer3.push(`</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 56, 0);
            $$renderer3.push(`<p>`);
            push_element($$renderer3, "p", 57, 0);
            $$renderer3.push(`you can also press “escape” key on keyboard to close any popup.</p>`);
            pop_element();
            $$renderer3.push(`</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 59, 0);
            $$renderer3.push(`<p>`);
            push_element($$renderer3, "p", 60, 0);
            $$renderer3.push(`switchers and buttons are now way easier on eye. white border is gone from where it’s unneeded.</p>`);
            pop_element();
            $$renderer3.push(`</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 62, 0);
            $$renderer3.push(`<p>`);
            push_element($$renderer3, "p", 63, 0);
            $$renderer3.push(`buttons are now very satisfying to press.</p>`);
            pop_element();
            $$renderer3.push(`</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 65, 0);
            $$renderer3.push(`<p>`);
            push_element($$renderer3, "p", 66, 0);
            $$renderer3.push(`switchers are scrollable if there’s not enough space to fit all contents on screen.</p>`);
            pop_element();
            $$renderer3.push(`</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 68, 0);
            $$renderer3.push(`<p>`);
            push_element($$renderer3, "p", 69, 0);
            $$renderer3.push(`scaling is now even better than before.</p>`);
            pop_element();
            $$renderer3.push(`</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 72, 0);
            $$renderer3.push(`internal stuff:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 73, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 74, 0);
            $$renderer3.push(`frontend won’t send video related stuff if audio mode is on.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 75, 0);
            $$renderer3.push(`matching has, yet again, gone through mitosis, and is now probably the cleanest it can get.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 76, 0);
            $$renderer3.push(`page rendering is now modular, something like what frameworks have but way lighter. this makes adding new features WAY easier.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 77, 0);
            $$renderer3.push(`removed some stuff that didn’t make sense (like storing language of stream request).</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 78, 0);
            $$renderer3.push(`cleaned up insides of cobalt, of course.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 79, 0);
            $$renderer3.push(`almost all links now open in new tab, just like they should have from the very beginning.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 81, 0);
            $$renderer3.push(`known issues:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 82, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 83, 0);
            $$renderer3.push(`impossible to download audio from vk. i’ll try to fix it in the next update.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 84, 0);
            $$renderer3.push(`headers are not sticky in tabbed popups. maybe this is a good thing, i’ll think about it.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 86, 0);
            $$renderer3.push(`if you ever notice any issues, make sure to report them on github. your report doesn’t have to sound professional, just do your best to describe the issue.</p>`);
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
//# sourceMappingURL=3.0.js.map
