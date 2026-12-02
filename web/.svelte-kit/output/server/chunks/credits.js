import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification, s as store_get, u as unsubscribe_stores } from "./index2.js";
import { A as AboutPageWrapper } from "./AboutPageWrapper.js";
import { p as partners, a as docs, c as contacts } from "./env.js";
import { t } from "./translations.js";
import { S as SectionHeading } from "./SectionHeading.js";
import { B as BetaTesters } from "./BetaTesters.js";
import { O as OuterLink } from "./OuterLink.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
Credits_md[FILENAME] = "i18n/en/about/credits.md";
function Credits_md($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      AboutPageWrapper($$renderer2, spread_props([
        $$sanitized_props,
        {
          children: prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<section id="imput">`);
            push_element($$renderer3, "section", 9, 0);
            SectionHeading($$renderer3, { title: "imput", sectionId: "imput" });
            $$renderer3.push(`<!----> <p>`);
            push_element($$renderer3, "p", 14, 0);
            $$renderer3.push(`cobalt is made with love and care by `);
            OuterLink($$renderer3, {
              href: "https://imput.net/",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->imput`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> ❤️</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 18, 0);
            $$renderer3.push(`we’re a small team of two guys, but we work really hard to make great software that benefits everyone.
if you like our work, please consider supporting it on the `);
            OuterLink($$renderer3, {
              href: "/donate",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->donate page`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->!</p>`);
            pop_element();
            $$renderer3.push(`</section>`);
            pop_element();
            $$renderer3.push(` <section id="testers">`);
            push_element($$renderer3, "section", 23, 0);
            SectionHeading($$renderer3, {
              title: store_get($$store_subs ??= {}, "$t", t)("about.heading.testers"),
              sectionId: "testers"
            });
            $$renderer3.push(`<!----> <p>`);
            push_element($$renderer3, "p", 28, 0);
            $$renderer3.push(`huge shout-out to our testers for testing updates early and making sure they’re stable.
they also helped us ship cobalt 10!</p>`);
            pop_element();
            $$renderer3.push(` `);
            BetaTesters($$renderer3);
            $$renderer3.push(`<!----> <p>`);
            push_element($$renderer3, "p", 31, 0);
            $$renderer3.push(`all links are external and lead to their personal websites or social media.</p>`);
            pop_element();
            $$renderer3.push(`</section>`);
            pop_element();
            $$renderer3.push(` <section id="partners">`);
            push_element($$renderer3, "section", 33, 0);
            SectionHeading($$renderer3, {
              title: store_get($$store_subs ??= {}, "$t", t)("about.heading.partners"),
              sectionId: "partners"
            });
            $$renderer3.push(`<!----> <p>`);
            push_element($$renderer3, "p", 38, 0);
            $$renderer3.push(`a portion of cobalt’s processing infrastructure
is provided by our long-standing partner, `);
            OuterLink($$renderer3, {
              href: partners.royalehosting,
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->royalehosting.net`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->!</p>`);
            pop_element();
            $$renderer3.push(`</section>`);
            pop_element();
            $$renderer3.push(` <section id="meowbalt">`);
            push_element($$renderer3, "section", 43, 0);
            SectionHeading($$renderer3, {
              title: store_get($$store_subs ??= {}, "$t", t)("general.meowbalt"),
              sectionId: "meowbalt"
            });
            $$renderer3.push(`<!----> <p>`);
            push_element($$renderer3, "p", 48, 0);
            $$renderer3.push(`meowbalt is cobalt’s speedy mascot, a very expressive cat who loves fast internet.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 49, 0);
            $$renderer3.push(`all amazing art of meowbalt that you see in cobalt
was made by `);
            OuterLink($$renderer3, {
              href: "https://glitchypsi.xyz/",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->GlitchyPSI`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->.
he’s also the original creator of the character.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 55, 0);
            $$renderer3.push(`imput holds legal rights to meowbalt’s character design,
but not specific artworks that were created by GlitchyPSI.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 57, 0);
            $$renderer3.push(`we love meowbalt, so we have to set a few rules in place to protect him:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 58, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 59, 0);
            $$renderer3.push(`you cannot use meowbalt’s character design in any form that isn’t fan art.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 60, 0);
            $$renderer3.push(`you cannot use meowbalt’s design or artworks commercially.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 61, 0);
            $$renderer3.push(`you cannot use meowbalt’s design or artworks in your own projects.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 62, 0);
            $$renderer3.push(`you cannot use or modify GlitchyPSI’s artworks of meowbalt in any form.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 64, 0);
            $$renderer3.push(`if you create fan art of meowbalt, please share it in `);
            OuterLink($$renderer3, {
              href: "/about/community",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->our discord server`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->, we’d love to see it!</p>`);
            pop_element();
            $$renderer3.push(`</section>`);
            pop_element();
            $$renderer3.push(` <section id="licenses">`);
            push_element($$renderer3, "section", 69, 0);
            SectionHeading($$renderer3, {
              title: store_get($$store_subs ??= {}, "$t", t)("about.heading.licenses"),
              sectionId: "licenses"
            });
            $$renderer3.push(`<!----> <p>`);
            push_element($$renderer3, "p", 74, 0);
            $$renderer3.push(`cobalt api (processing server) code is open source and licensed under `);
            OuterLink($$renderer3, {
              href: docs.apiLicense,
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->AGPL-3.0`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 77, 0);
            $$renderer3.push(`cobalt frontend code is `);
            OuterLink($$renderer3, {
              href: "https://sourcefirst.com/",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->source first`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> and is licensed under `);
            OuterLink($$renderer3, {
              href: docs.webLicense,
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->CC-BY-NC-SA 4.0`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 81, 0);
            $$renderer3.push(`we had to make frontend source first to stop grifters from profiting off our work
&amp; from creating malicious clones that deceive people and hurt our public identity.
other than commercial use, it follows same principles as many open source licenses.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 84, 0);
            $$renderer3.push(`we rely on many open source libraries, but also create &amp; distribute our own.
you can see the full list of dependencies on `);
            OuterLink($$renderer3, {
              href: contacts.github,
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->github`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->!</p>`);
            pop_element();
            $$renderer3.push(`</section>`);
            pop_element();
          }),
          $$slots: { default: true }
        }
      ]));
      if ($$store_subs) unsubscribe_stores($$store_subs);
    },
    Credits_md
  );
}
Credits_md.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  Credits_md as default
};
//# sourceMappingURL=credits.js.map
