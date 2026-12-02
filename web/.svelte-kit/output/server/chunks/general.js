import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification, s as store_get, u as unsubscribe_stores } from "./index2.js";
import { A as AboutPageWrapper } from "./AboutPageWrapper.js";
import { t } from "./translations.js";
import { a as docs, c as contacts } from "./env.js";
import { S as SectionHeading } from "./SectionHeading.js";
import { O as OuterLink } from "./OuterLink.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
General_md[FILENAME] = "i18n/en/about/general.md";
function General_md($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      AboutPageWrapper($$renderer2, spread_props([
        $$sanitized_props,
        {
          children: prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<section id="summary">`);
            push_element($$renderer3, "section", 8, 0);
            SectionHeading($$renderer3, {
              title: store_get($$store_subs ??= {}, "$t", t)("about.heading.summary"),
              sectionId: "summary"
            });
            $$renderer3.push(`<!----> <p>`);
            push_element($$renderer3, "p", 13, 0);
            $$renderer3.push(`cobalt helps you save anything from your favorite websites: video, audio, photos or gifs. just paste the link and you’re ready to rock!</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 14, 0);
            $$renderer3.push(`no ads, trackers, paywalls, or other nonsense. just a convenient web app that works anywhere, whenever you need it.</p>`);
            pop_element();
            $$renderer3.push(`</section>`);
            pop_element();
            $$renderer3.push(` <section id="motivation">`);
            push_element($$renderer3, "section", 16, 0);
            SectionHeading($$renderer3, {
              title: store_get($$store_subs ??= {}, "$t", t)("about.heading.motivation"),
              sectionId: "motivation"
            });
            $$renderer3.push(`<!----> <p>`);
            push_element($$renderer3, "p", 21, 0);
            $$renderer3.push(`cobalt was created for public benefit, to protect people from ads and malware pushed by alternative downloaders.
we believe that the best software is safe, open, and accessible. all imput project follow these basic principles.</p>`);
            pop_element();
            $$renderer3.push(`</section>`);
            pop_element();
            $$renderer3.push(` <section id="privacy-efficiency">`);
            push_element($$renderer3, "section", 24, 0);
            SectionHeading($$renderer3, {
              title: store_get($$store_subs ??= {}, "$t", t)("about.heading.privacy_efficiency"),
              sectionId: "privacy-efficiency"
            });
            $$renderer3.push(`<!----> <p>`);
            push_element($$renderer3, "p", 29, 0);
            $$renderer3.push(`all requests to the backend are anonymous and all information about potential file tunnels is encrypted.
we have a strict zero log policy and don’t store or track <em>`);
            push_element($$renderer3, "em", 30, 58);
            $$renderer3.push(`anything</em>`);
            pop_element();
            $$renderer3.push(` about individual people.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 31, 0);
            $$renderer3.push(`if a request requires additional processing, such as remuxing or transcoding, cobalt processes media
directly on your device. this ensures best efficiency and privacy.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 33, 0);
            $$renderer3.push(`if your device doesn’t support local processing, then server-based live processing is used instead.
in this scenario, processed media is streamed directly to client, without ever being stored on server’s disk.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 35, 0);
            $$renderer3.push(`you can `);
            OuterLink($$renderer3, {
              href: "/settings/privacy#tunnel",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->enable forced tunneling`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> to boost privacy even further.
when enabled, cobalt will tunnel all downloaded files, not just those that require it.
no one will know where you download something from, even your network provider.
all they’ll see is that you’re using a cobalt instance.</p>`);
            pop_element();
            $$renderer3.push(`</section>`);
            pop_element();
            $$renderer3.push(` <section id="community">`);
            push_element($$renderer3, "section", 40, 0);
            SectionHeading($$renderer3, {
              title: store_get($$store_subs ??= {}, "$t", t)("about.heading.community"),
              sectionId: "community"
            });
            $$renderer3.push(`<!----> <p>`);
            push_element($$renderer3, "p", 45, 0);
            $$renderer3.push(`cobalt is used by countless artists, educators, and content creators to do what they love.
we’re always on the line with our community and work together to make cobalt even more useful.
feel free to `);
            OuterLink($$renderer3, {
              href: "/about/community",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->join the conversation`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->!</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 50, 0);
            $$renderer3.push(`we believe that the future of the internet is open, which is why cobalt is `);
            OuterLink($$renderer3, {
              href: "https://sourcefirst.com/",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->source first`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> and `);
            OuterLink($$renderer3, {
              href: docs.instanceHosting,
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->easily self-hostable`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 55, 0);
            $$renderer3.push(`if your friend hosts a processing instance, just ask them for a domain and `);
            OuterLink($$renderer3, {
              href: "/settings/instances#community",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->add it in instance settings`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 58, 0);
            $$renderer3.push(`you can check the source code and contribute `);
            OuterLink($$renderer3, {
              href: contacts.github,
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->on github`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> at any time.
we welcome all contributions and suggestions!</p>`);
            pop_element();
            $$renderer3.push(`</section>`);
            pop_element();
          }),
          $$slots: { default: true }
        }
      ]));
      if ($$store_subs) unsubscribe_stores($$store_subs);
    },
    General_md
  );
}
General_md.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  General_md as default
};
//# sourceMappingURL=general.js.map
