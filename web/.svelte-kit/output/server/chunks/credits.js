import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification, s as store_get, e as escape_html, u as unsubscribe_stores } from "./index2.js";
import { A as AboutPageWrapper, O as OuterLink } from "./AboutPageWrapper.js";
import { v as variables } from "./env.js";
import { t } from "./translations.js";
import { S as SectionHeading } from "./SectionHeading.js";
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
            $$renderer3.push(`<section id="licenses">`);
            push_element($$renderer3, "section", 8, 0);
            SectionHeading($$renderer3, {
              title: store_get($$store_subs ??= {}, "$t", t)("about.heading.licenses"),
              sectionId: "licenses"
            });
            $$renderer3.push(`<!----> <p>`);
            push_element($$renderer3, "p", 13, 0);
            $$renderer3.push(`The w8n web interface is based on cobalt by imput (`);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->https://github.com/imputnet/cobalt`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->), licensed CC-BY-NC-SA-4.0. We changed: replaced the cobalt name, logo, and meowbalt mascot with w8n and an original watermelon mascot, removed media-downloader services and social/donate pages, and adapted the interface for w8n’s file sharing, ghost notes, ephemeral chat, burner mail, local media/image conversion, and utility tools.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 17, 0);
            $$renderer3.push(`w8n is operated by ${escape_html(variables.COMPANY_NAME)}. the frontend modifications in <code>`);
            push_element($$renderer3, "code", 17, 72);
            $$renderer3.push(`web/</code>`);
            pop_element();
            $$renderer3.push(` are distributed under the same CC-BY-NC-SA-4.0 license (<code>`);
            push_element($$renderer3, "code", 17, 146);
            $$renderer3.push(`web/LICENSE</code>`);
            pop_element();
            $$renderer3.push(`).</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 18, 0);
            $$renderer3.push(`local media remuxing and transcoding workers use libav.js (an optimized browser build of ffmpeg), Tabler Icons (MIT), IBM Plex Mono (OFL), Noto Sans Mono (OFL), and Redaction (OFL).</p>`);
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
