import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification } from "./index2.js";
import { C as ChangelogEntryWrapper } from "./ChangelogEntryWrapper.js";
import { O as OuterLink } from "./OuterLink.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
__4_md[FILENAME] = "changelogs/7.4.md";
const metadata = {
  "title": "new domain, what's coming in future, bug fixes, and more!",
  "date": "September 9, 2023",
  "banner": {
    "file": "newdomain.webp",
    "alt": "text: new domain, same cobalt"
  }
};
const { title, date, banner } = metadata;
function __4_md($$renderer, $$props) {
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
            $$renderer3.push(`cobalt is finally moving to its own domain! many of you have been anticipating this, and many kept forgetting the link due to how cryptic it was.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 12, 0);
            $$renderer3.push(`well, worry no more - <span class="text-backdrop">`);
            push_element($$renderer3, "span", 12, 25);
            $$renderer3.push(`cobalt.tools</span>`);
            pop_element();
            $$renderer3.push(` is here.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 13, 0);
            $$renderer3.push(`if you haven’t yet, open `);
            OuterLink($$renderer3, {
              href: "https://co.wukko.me",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->co.wukko.me`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> to transfer your settings here! no additional action from you is required. just open the old link and cobalt will do everything for you :)</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 17, 0);
            $$renderer3.push(`make sure to <span class="text-backdrop">`);
            push_element($$renderer3, "span", 17, 16);
            $$renderer3.push(`update your bookmarks</span>`);
            pop_element();
            $$renderer3.push(` and reinstall the web app!</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 18, 0);
            $$renderer3.push(`here’s what domain change means:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 19, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 20, 0);
            $$renderer3.push(`still no ads, same owner, same features, same reliability. just a way more rememberable link (it’s literally two words).</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 21, 0);
            $$renderer3.push(`cobalt.tools makes it clear that cobalt is a tool and that it’s “cobalt”, not “wukko”.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 22, 0);
            $$renderer3.push(`i can host various versions of cobalt on subdomains without links looking awkward.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 23, 0);
            $$renderer3.push(`i can host cobalt-related websites without polluting my personal domain’s dns (such as crowdin).</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 24, 0);
            $$renderer3.push(`i stand by same privacy policies (and in fact am using the same exact server as before).</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 26, 0);
            $$renderer3.push(`the domain change is required for the future of cobalt.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 27, 0);
            $$renderer3.push(`here’s what’s coming soon:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 28, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 29, 0);
            $$renderer3.push(`support for many top-requested sites, such as (but not limited to) twitch and niconico.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 30, 0);
            $$renderer3.push(`education version of cobalt, as often requested by students and educators.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 31, 0);
            $$renderer3.push(`major localization system upgrade, allowing for simpler community contributions.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 32, 0);
            $$renderer3.push(`region-specific versions with 100% translations and tweaks.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 33, 0);
            $$renderer3.push(`native clients for desktop and mobile (not sure about this one, i’m no superman).</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 34, 0);
            $$renderer3.push(`…and more!</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 36, 0);
            $$renderer3.push(`now, here’s what’s new in 7.4:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 37, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 38, 0);
            $$renderer3.push(`tabs in popups now scroll to top on tab bar tap.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 39, 0);
            $$renderer3.push(`padding across web app was tuned.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 40, 0);
            $$renderer3.push(`(obviously) a migration agent. soon will be used for importing and exporting settings.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 41, 0);
            $$renderer3.push(`some minor clean ups in codebase.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 43, 0);
            $$renderer3.push(`if you want to help cobalt achieve goals listed above, consider donating! donations are the only way i can keep cobalt ad-less, powerful, (basically) limitless, and also 100% free.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 44, 0);
            $$renderer3.push(`in fact, donations have helped me grow cobalt more than i’ve ever anticipated. just imagine how much better it will be in a year.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 45, 0);
            $$renderer3.push(`go to donations down below to find ways to donate!</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 46, 0);
            $$renderer3.push(`thank you for reading through all of this. i hope you enjoy this update and have a great day :D</p>`);
            pop_element();
          }),
          $$slots: { default: true }
        }
      ]));
    },
    __4_md
  );
}
__4_md.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  __4_md as default,
  metadata
};
//# sourceMappingURL=7.4.js.map
