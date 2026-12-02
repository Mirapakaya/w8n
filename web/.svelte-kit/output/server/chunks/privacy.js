import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification, s as store_get, u as unsubscribe_stores, b as stringify } from "./index2.js";
import { A as AboutPageWrapper } from "./AboutPageWrapper.js";
import { v as variables } from "./env.js";
import { t } from "./translations.js";
import { S as SectionHeading } from "./SectionHeading.js";
import { O as OuterLink } from "./OuterLink.js";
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
            $$renderer3.push(`cobalt’s privacy policy is simple: we don’t collect or store anything about you.
what you do is solely your business, not ours or anyone else’s.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 15, 0);
            $$renderer3.push(`these terms are applicable only when using the official cobalt instance.
in other cases, you may need to contact the instance hoster for accurate info.</p>`);
            pop_element();
            $$renderer3.push(`</section>`);
            pop_element();
            $$renderer3.push(` <section id="local">`);
            push_element($$renderer3, "section", 18, 0);
            SectionHeading($$renderer3, {
              title: store_get($$store_subs ??= {}, "$t", t)("about.heading.local"),
              sectionId: "local"
            });
            $$renderer3.push(`<!----> <p>`);
            push_element($$renderer3, "p", 23, 0);
            $$renderer3.push(`tools that use on-device processing work offline, locally,
and never send any processed data anywhere.
they are explicitly marked as such whenever applicable.</p>`);
            pop_element();
            $$renderer3.push(`</section>`);
            pop_element();
            $$renderer3.push(` <section id="saving">`);
            push_element($$renderer3, "section", 27, 0);
            SectionHeading($$renderer3, {
              title: store_get($$store_subs ??= {}, "$t", t)("about.heading.saving"),
              sectionId: "saving"
            });
            $$renderer3.push(`<!----> <p>`);
            push_element($$renderer3, "p", 32, 0);
            $$renderer3.push(`when using saving functionality, cobalt may need to proxy or remux/transcode files.
if that’s the case, then a temporary tunnel is created for this purpose
and minimal required information about the media is stored for 90 seconds.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 35, 0);
            $$renderer3.push(`on an unmodified &amp; official cobalt instance, <strong>`);
            push_element($$renderer3, "strong", 36, 0);
            $$renderer3.push(`all tunnel data is encrypted with a key that only the end user has access to</strong>`);
            pop_element();
            $$renderer3.push(`.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 37, 0);
            $$renderer3.push(`encrypted tunnel data may include:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 38, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 39, 0);
            $$renderer3.push(`origin service’s name.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 40, 0);
            $$renderer3.push(`original URLs for media files.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 41, 0);
            $$renderer3.push(`internal arguments needed to differentiate between types of processing.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 42, 0);
            $$renderer3.push(`minimal file metadata (generated filename, title, author, creation year, copyright info).</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 43, 0);
            $$renderer3.push(`minimal information about the original request that may be used in case of an URL failure during the tunnelling process.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 45, 0);
            $$renderer3.push(`this data is irreversibly purged from server’s RAM after 90 seconds.
no one has access to cached tunnel data, even instance owners,
as long as cobalt’s source code is not modified.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 48, 0);
            $$renderer3.push(`media data from tunnels is never stored/cached anywhere.
everything is processed live, even during remuxing and transcoding.
cobalt tunnels function like an anonymous proxy.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 51, 0);
            $$renderer3.push(`if your device supports local processing,
then encrypted tunnel info includes way less info, because it’s returned to client instead.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 53, 0);
            $$renderer3.push(`see the `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/tree/main/api/src/stream",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->related source code on github`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> to learn more about how it works.</p>`);
            pop_element();
            $$renderer3.push(`</section>`);
            pop_element();
            $$renderer3.push(` <section id="encryption">`);
            push_element($$renderer3, "section", 59, 0);
            SectionHeading($$renderer3, {
              title: store_get($$store_subs ??= {}, "$t", t)("about.heading.encryption"),
              sectionId: "encryption"
            });
            $$renderer3.push(`<!----> <p>`);
            push_element($$renderer3, "p", 64, 0);
            $$renderer3.push(`temporarily stored tunnel data is encrypted using the AES-256 standard.
decryption keys are only included in the access link and never logged/cached/stored anywhere.
only the end user has access to the link &amp; encryption keys.
keys are generated uniquely for each requested tunnel.</p>`);
            pop_element();
            $$renderer3.push(`</section>`);
            pop_element();
            $$renderer3.push(` `);
            if (variables.PLAUSIBLE_ENABLED) {
              $$renderer3.push(`<!--[0--><section id="plausible">`);
              push_element($$renderer3, "section", 70, 0);
              SectionHeading($$renderer3, {
                title: store_get($$store_subs ??= {}, "$t", t)("about.heading.plausible"),
                sectionId: "plausible"
              });
              $$renderer3.push(`<!----> <p>`);
              push_element($$renderer3, "p", 75, 0);
              $$renderer3.push(`we use `);
              OuterLink($$renderer3, {
                href: "https://plausible.io/",
                rel: "nofollow",
                children: prevent_snippet_stringification(($$renderer4) => {
                  $$renderer4.push(`<!---->plausible`);
                }),
                $$slots: { default: true }
              });
              $$renderer3.push(`<!----> to get an approximate number
of active cobalt users, fully anonymously. no identifiable information about
you or your requests is ever stored. all data is anonymized and aggregated.
we self-host and manage the `);
              OuterLink($$renderer3, {
                href: `https://${stringify(variables.PLAUSIBLE_HOST)}/`,
                rel: "nofollow",
                children: prevent_snippet_stringification(($$renderer4) => {
                  $$renderer4.push(`<!---->plausible instance`);
                }),
                $$slots: { default: true }
              });
              $$renderer3.push(`<!----> that cobalt uses.</p>`);
              pop_element();
              $$renderer3.push(` <p>`);
              push_element($$renderer3, "p", 82, 0);
              $$renderer3.push(`plausible doesn’t use cookies and is fully compliant with GDPR, CCPA, and PECR.</p>`);
              pop_element();
              $$renderer3.push(` <p>`);
              push_element($$renderer3, "p", 83, 0);
              $$renderer3.push(`if you wish to opt out of anonymous analytics, you can do it in `);
              OuterLink($$renderer3, {
                href: "/settings/privacy#analytics",
                children: prevent_snippet_stringification(($$renderer4) => {
                  $$renderer4.push(`<!---->privacy settings`);
                }),
                $$slots: { default: true }
              });
              $$renderer3.push(`<!---->.
if you opt out, the plausible script will not be loaded at all.</p>`);
              pop_element();
              $$renderer3.push(` <p>`);
              push_element($$renderer3, "p", 87, 0);
              OuterLink($$renderer3, {
                href: "https://plausible.io/privacy-focused-web-analytics",
                rel: "nofollow",
                children: prevent_snippet_stringification(($$renderer4) => {
                  $$renderer4.push(`<!---->learn more about plausible’s dedication to privacy`);
                }),
                $$slots: { default: true }
              });
              $$renderer3.push(`<!---->.</p>`);
              pop_element();
              $$renderer3.push(`</section>`);
              pop_element();
            } else {
              $$renderer3.push("<!--[-1-->");
            }
            $$renderer3.push(`<!--]--> <section id="cloudflare">`);
            push_element($$renderer3, "section", 93, 0);
            SectionHeading($$renderer3, {
              title: store_get($$store_subs ??= {}, "$t", t)("about.heading.cloudflare"),
              sectionId: "cloudflare"
            });
            $$renderer3.push(`<!----> <p>`);
            push_element($$renderer3, "p", 98, 0);
            $$renderer3.push(`we use cloudflare services for:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 99, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 100, 0);
            $$renderer3.push(`ddos &amp; abuse protection.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 101, 0);
            $$renderer3.push(`bot protection (cloudflare turnstile).</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 102, 0);
            $$renderer3.push(`hosting &amp; deploying the statically rendered web app (cloudflare workers).</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 104, 0);
            $$renderer3.push(`all of these are required to provide the best experience for everyone.
cloudflare is the most private &amp; reliable provider for all mentioned solutions that we know of.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 106, 0);
            $$renderer3.push(`cloudflare is fully compliant with GDPR and HIPAA.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 107, 0);
            OuterLink($$renderer3, {
              href: "https://www.cloudflare.com/trust-hub/privacy-and-data-protection/",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->learn more about cloudflare’s dedication to privacy`);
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
    Privacy_md
  );
}
Privacy_md.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  Privacy_md as default
};
//# sourceMappingURL=privacy.js.map
