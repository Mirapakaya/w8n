import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification, s as store_get, e as escape_html, u as unsubscribe_stores } from "./index2.js";
import { A as AboutPageWrapper } from "./AboutPageWrapper.js";
import { v as variables } from "./env.js";
import { t } from "./translations.js";
import { S as SectionHeading } from "./SectionHeading.js";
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
            $$renderer3.push(`w8n (say “watermelon”) is a suite of fast, ephemeral utility tools operated by ${escape_html(variables.COMPANY_NAME)} at w8n.pw. share files, drop burn-after-reading notes, open temporary chat rooms, generate disposable mail addresses, or convert media locally in your browser.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 14, 0);
            $$renderer3.push(`no accounts, ads, trackers, paywalls, or other nonsense. just a clean web app that works anywhere, whenever you need it.</p>`);
            pop_element();
            $$renderer3.push(`</section>`);
            pop_element();
            $$renderer3.push(` <section id="privacy-efficiency">`);
            push_element($$renderer3, "section", 16, 0);
            SectionHeading($$renderer3, {
              title: store_get($$store_subs ??= {}, "$t", t)("about.heading.privacy_efficiency"),
              sectionId: "privacy-efficiency"
            });
            $$renderer3.push(`<!----> <p>`);
            push_element($$renderer3, "p", 21, 0);
            $$renderer3.push(`when you share a file or write a ghost note, your browser locks the payload locally with the Web Crypto API before uploading ciphertext. the unlock key stays in the URL hash after <code>`);
            push_element($$renderer3, "code", 21, 183);
            $$renderer3.push(`#</code>`);
            pop_element();
            $$renderer3.push(` and is never sent to our servers.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 22, 0);
            $$renderer3.push(`for media remuxing, image conversion, QR generation, key generation, voice memos, and screen recording, w8n processes everything directly on your device so your files never leave your browser.</p>`);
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
