import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification, s as store_get, u as unsubscribe_stores } from "./index2.js";
import { A as AboutPageWrapper } from "./AboutPageWrapper.js";
import { t } from "./translations.js";
import { S as SectionHeading } from "./SectionHeading.js";
import { O as OuterLink } from "./OuterLink.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
Terms_md[FILENAME] = "i18n/en/about/terms.md";
function Terms_md($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      AboutPageWrapper($$renderer2, spread_props([
        $$sanitized_props,
        {
          children: prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<section id="general">`);
            push_element($$renderer3, "section", 7, 0);
            SectionHeading($$renderer3, {
              title: store_get($$store_subs ??= {}, "$t", t)("about.heading.general"),
              sectionId: "general"
            });
            $$renderer3.push(`<!----> <p>`);
            push_element($$renderer3, "p", 12, 0);
            $$renderer3.push(`these terms are applicable only when using the official cobalt instance.
in other cases, you may need to contact the instance hoster for accurate info.</p>`);
            pop_element();
            $$renderer3.push(`</section>`);
            pop_element();
            $$renderer3.push(` <section id="saving">`);
            push_element($$renderer3, "section", 15, 0);
            SectionHeading($$renderer3, {
              title: store_get($$store_subs ??= {}, "$t", t)("about.heading.saving"),
              sectionId: "saving"
            });
            $$renderer3.push(`<!----> <p>`);
            push_element($$renderer3, "p", 20, 0);
            $$renderer3.push(`saving functionality simplifies downloading content from the internet
and we take zero liability for what the saved content is used for.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 22, 0);
            $$renderer3.push(`processing servers operate like advanced proxies and don’t ever write any requested content to disk.
everything is handled in RAM and permanently purged once the tunnel is completed.
we have no downloading logs and cannot identify anyone.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 25, 0);
            $$renderer3.push(`you can learn more about how tunnels work in `);
            OuterLink($$renderer3, {
              href: "/about/privacy",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->privacy policy`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->.</p>`);
            pop_element();
            $$renderer3.push(`</section>`);
            pop_element();
            $$renderer3.push(` <section id="responsibility">`);
            push_element($$renderer3, "section", 29, 0);
            SectionHeading($$renderer3, {
              title: store_get($$store_subs ??= {}, "$t", t)("about.heading.responsibility"),
              sectionId: "responsibility"
            });
            $$renderer3.push(`<!----> <p>`);
            push_element($$renderer3, "p", 34, 0);
            $$renderer3.push(`you (end user) are responsible for what you do with our tools, how you use and distribute resulting content.
please be mindful when using content of others and always credit original creators.
make sure you don’t violate any terms or licenses.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 37, 0);
            $$renderer3.push(`when used in educational purposes, always cite sources and credit original creators.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 38, 0);
            $$renderer3.push(`fair use and credits benefit everyone.</p>`);
            pop_element();
            $$renderer3.push(`</section>`);
            pop_element();
            $$renderer3.push(` <section id="abuse">`);
            push_element($$renderer3, "section", 40, 0);
            SectionHeading($$renderer3, {
              title: store_get($$store_subs ??= {}, "$t", t)("about.heading.abuse"),
              sectionId: "abuse"
            });
            $$renderer3.push(`<!----> <p>`);
            push_element($$renderer3, "p", 45, 0);
            $$renderer3.push(`we have no way of detecting abusive behavior automatically because cobalt is fully anonymous.
however, you can report such activities to us via email and we’ll do our best to comply manually: abuse[at]imput.net</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 47, 0);
            $$renderer3.push(`<strong>`);
            push_element($$renderer3, "strong", 47, 3);
            $$renderer3.push(`this email is not intended for user support, you will not get a response if your concern is not related to abuse.</strong>`);
            pop_element();
            $$renderer3.push(`</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 48, 0);
            $$renderer3.push(`if you’re experiencing issues, you can reach out for support via any preferred method on `);
            OuterLink($$renderer3, {
              href: "/about/community",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->the community page`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->.</p>`);
            pop_element();
            $$renderer3.push(`</section>`);
            pop_element();
          }),
          $$slots: { default: true }
        }
      ]));
      if ($$store_subs) unsubscribe_stores($$store_subs);
    },
    Terms_md
  );
}
Terms_md.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  Terms_md as default
};
//# sourceMappingURL=terms.js.map
