import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification, s as store_get, e as escape_html, u as unsubscribe_stores } from "./index2.js";
import { A as AboutPageWrapper } from "./AboutPageWrapper.js";
import { v as variables } from "./env.js";
import { t } from "./translations.js";
import { S as SectionHeading } from "./SectionHeading.js";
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
            push_element($$renderer3, "section", 8, 0);
            SectionHeading($$renderer3, {
              title: store_get($$store_subs ??= {}, "$t", t)("about.heading.general"),
              sectionId: "general"
            });
            $$renderer3.push(`<!----> <p>`);
            push_element($$renderer3, "p", 13, 0);
            $$renderer3.push(`these terms govern your use of w8n (w8n.pw), operated by ${escape_html(variables.COMPANY_NAME)}. by using w8n, you agree to use the service lawfully and responsibly.</p>`);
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
            $$renderer3.push(`w8n provides temporary file sharing, notes, ephemeral chat rooms, disposable mail, short links, and local browser utilities on an “as-is” basis. temporary items expire automatically according to the selected timer or burn setting, and ${escape_html(variables.COMPANY_NAME)} is not liable for data loss or expired shares.</p>`);
            pop_element();
            $$renderer3.push(`</section>`);
            pop_element();
            $$renderer3.push(` <section id="responsibility">`);
            push_element($$renderer3, "section", 22, 0);
            SectionHeading($$renderer3, {
              title: store_get($$store_subs ??= {}, "$t", t)("about.heading.responsibility"),
              sectionId: "responsibility"
            });
            $$renderer3.push(`<!----> <p>`);
            push_element($$renderer3, "p", 27, 0);
            $$renderer3.push(`you are solely responsible for the files, text, and links you share or process through w8n. you must not use w8n to distribute malware, unlawful material, or content that infringes the rights of others.</p>`);
            pop_element();
            $$renderer3.push(`</section>`);
            pop_element();
            $$renderer3.push(` <section id="abuse">`);
            push_element($$renderer3, "section", 29, 0);
            SectionHeading($$renderer3, {
              title: store_get($$store_subs ??= {}, "$t", t)("about.heading.abuse"),
              sectionId: "abuse"
            });
            $$renderer3.push(`<!----> <p>`);
            push_element($$renderer3, "p", 34, 0);
            $$renderer3.push(`to report abuse or legal concerns, contact ${escape_html(variables.COMPANY_NAME)}:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 35, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 36, 0);
            $$renderer3.push(`support &amp; abuse contact: ${escape_html(variables.COMPANY_EMAIL)}</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 37, 0);
            $$renderer3.push(`grievance officer: ${escape_html(variables.COMPANY_GRIEVANCE)}</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 38, 0);
            $$renderer3.push(`address: ${escape_html(variables.COMPANY_ADDRESS)}</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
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
