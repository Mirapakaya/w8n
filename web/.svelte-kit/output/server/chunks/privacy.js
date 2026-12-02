import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification, s as store_get, e as escape_html, u as unsubscribe_stores } from "./index2.js";
import { A as AboutPageWrapper } from "./AboutPageWrapper.js";
import { v as variables } from "./env.js";
import { t } from "./translations.js";
import { S as SectionHeading } from "./SectionHeading.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
Privacy_md[FILENAME] = "i18n/en/about/privacy.md";
function Privacy_md($$renderer, $$props) {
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
            $$renderer3.push(`w8n is operated by ${escape_html(variables.COMPANY_NAME)}. our privacy policy is simple: we do not require accounts, we do not run analytics or ad trackers, and we minimize what touches our servers.</p>`);
            pop_element();
            $$renderer3.push(`</section>`);
            pop_element();
            $$renderer3.push(` <section id="local">`);
            push_element($$renderer3, "section", 15, 0);
            SectionHeading($$renderer3, {
              title: store_get($$store_subs ??= {}, "$t", t)("about.heading.local"),
              sectionId: "local"
            });
            $$renderer3.push(`<!----> <p>`);
            push_element($$renderer3, "p", 20, 0);
            $$renderer3.push(`tools that use on-device processing (convert, qr maker, key gen, voice memo, screen rec, and local whiteboard exporting) run inside your browser and never upload your files anywhere.</p>`);
            pop_element();
            $$renderer3.push(`</section>`);
            pop_element();
            $$renderer3.push(` <section id="saving">`);
            push_element($$renderer3, "section", 22, 0);
            SectionHeading($$renderer3, {
              title: store_get($$store_subs ??= {}, "$t", t)("about.heading.saving"),
              sectionId: "saving"
            });
            $$renderer3.push(`<!----> <p>`);
            push_element($$renderer3, "p", 27, 0);
            $$renderer3.push(`when you create a warp share, ghost note, or text drop, your browser locks the content locally before uploading the ciphertext blob. each item is stored only until its chosen expiry window (1 hour, 1 day, 4 days, or 7 days) or until its first read when burn-after-reading is enabled.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 28, 0);
            $$renderer3.push(`once expired or burned, the stored ciphertext and metadata are permanently deleted.</p>`);
            pop_element();
            $$renderer3.push(`</section>`);
            pop_element();
            $$renderer3.push(` <section id="encryption">`);
            push_element($$renderer3, "section", 30, 0);
            SectionHeading($$renderer3, {
              title: store_get($$store_subs ??= {}, "$t", t)("about.heading.encryption"),
              sectionId: "encryption"
            });
            $$renderer3.push(`<!----> <p>`);
            push_element($$renderer3, "p", 35, 0);
            $$renderer3.push(`keys are generated in your browser using the standard Web Crypto API and placed in the URL fragment (<code>`);
            push_element($$renderer3, "code", 35, 104);
            $$renderer3.push(`#key=...</code>`);
            pop_element();
            $$renderer3.push(`). browsers do not send URL fragments in HTTP requests, so our servers only receive ciphertext.</p>`);
            pop_element();
            $$renderer3.push(`</section>`);
            pop_element();
            $$renderer3.push(` <section id="security">`);
            push_element($$renderer3, "section", 37, 0);
            SectionHeading($$renderer3, {
              title: store_get($$store_subs ??= {}, "$t", t)("about.heading.security"),
              sectionId: "security"
            });
            $$renderer3.push(`<!----> <p>`);
            push_element($$renderer3, "p", 42, 0);
            $$renderer3.push(`we rely on our infrastructure providers for network routing, TLS termination, and transient storage of expiring ciphertext blobs. you can wipe all local browser storage at any time from settings.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 43, 0);
            $$renderer3.push(`for privacy questions or requests, contact ${escape_html(variables.COMPANY_NAME)} at ${escape_html(variables.COMPANY_EMAIL)}.</p>`);
            pop_element();
            $$renderer3.push(`</section>`);
            pop_element();
          }),
          $$slots: { default: true }
        }
      ]));
      if ($$store_subs) unsubscribe_stores($$store_subs);
    },
    Privacy_md
  );
}
Privacy_md.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  Privacy_md as default
};
