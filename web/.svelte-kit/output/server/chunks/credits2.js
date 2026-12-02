import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification, s as store_get, u as unsubscribe_stores } from "./index2.js";
import { A as AboutPageWrapper } from "./AboutPageWrapper.js";
import { p as partners, a as docs, c as contacts } from "./env.js";
import { t } from "./translations.js";
import { S as SectionHeading } from "./SectionHeading.js";
import { B as BetaTesters } from "./BetaTesters.js";
import { O as OuterLink } from "./OuterLink.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
Credits_md[FILENAME] = "i18n/ru/about/credits.md";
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
            $$renderer3.push(`кобальт сделан с любовью и заботой руками `);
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
            $$renderer3.push(`мы маленькая команда из двух человек, но мы очень усердно работаем, чтобы делать
классный софт, который приносит пользу всем. если тебе нравится то, что мы
делаем, поддержи нас на `);
            OuterLink($$renderer3, {
              href: "/donate",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->странице донатов`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->!</p>`);
            pop_element();
            $$renderer3.push(`</section>`);
            pop_element();
            $$renderer3.push(` <section id="testers">`);
            push_element($$renderer3, "section", 24, 0);
            SectionHeading($$renderer3, {
              title: store_get($$store_subs ??= {}, "$t", t)("about.heading.testers"),
              sectionId: "testers"
            });
            $$renderer3.push(`<!----> <p>`);
            push_element($$renderer3, "p", 29, 0);
            $$renderer3.push(`огромное спасибо нашим тестерам за то, что они тестировали обновления заранее и
следили за их стабильностью. они ещё помогли нам выпустить cobalt 10!</p>`);
            pop_element();
            $$renderer3.push(` `);
            BetaTesters($$renderer3);
            $$renderer3.push(`<!----> <p>`);
            push_element($$renderer3, "p", 32, 0);
            $$renderer3.push(`все ссылки внешние и ведут на их личные сайты или соцсети.</p>`);
            pop_element();
            $$renderer3.push(`</section>`);
            pop_element();
            $$renderer3.push(` <section id="partners">`);
            push_element($$renderer3, "section", 34, 0);
            SectionHeading($$renderer3, {
              title: store_get($$store_subs ??= {}, "$t", t)("about.heading.partners"),
              sectionId: "partners"
            });
            $$renderer3.push(`<!----> <p>`);
            push_element($$renderer3, "p", 39, 0);
            $$renderer3.push(`часть инфраструктуры кобальта предоставлена нашим давним партнёром, `);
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
            push_element($$renderer3, "section", 44, 0);
            SectionHeading($$renderer3, {
              title: store_get($$store_subs ??= {}, "$t", t)("general.meowbalt"),
              sectionId: "meowbalt"
            });
            $$renderer3.push(`<!----> <p>`);
            push_element($$renderer3, "p", 49, 0);
            $$renderer3.push(`мяубальт — это шустрый маскот кобальта, очень выразительный кот, который любит
быстрый интернет.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 51, 0);
            $$renderer3.push(`весь потрясающий арт мяубальта, который ты видишь в кобальте, был сделан `);
            OuterLink($$renderer3, {
              href: "https://glitchypsi.xyz/",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->GlitchyPSI`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->. он ещё и оригинальный создатель этого
персонажа.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 57, 0);
            $$renderer3.push(`imput владеет юридическими правами на дизайн персонажа мяубальта, но не на
конкретные арты, которые были созданы GlitchyPSI.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 59, 0);
            $$renderer3.push(`мы любим мяубальта, поэтому мы вынуждены установить пару правил, чтобы его
защитить:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 61, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 62, 0);
            $$renderer3.push(`ты не можешь использовать дизайн персонажа мяубальта ни в какой форме, кроме
фанарта.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 64, 0);
            $$renderer3.push(`ты не можешь использовать дизайн или арты мяубальта в коммерческих целях.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 65, 0);
            $$renderer3.push(`ты не можешь использовать дизайн или арты мяубальта в своих проектах.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 66, 0);
            $$renderer3.push(`ты не можешь использовать или изменять работы GlitchyPSI с мяубальтом ни в
каком виде.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 69, 0);
            $$renderer3.push(`если ты нарисуешь фанарт мяубальта, не стесняйся делиться им в `);
            OuterLink($$renderer3, {
              href: "/about/community",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->нашем
дискорд-сервере`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->, мы с нетерпением ждём!</p>`);
            pop_element();
            $$renderer3.push(`</section>`);
            pop_element();
            $$renderer3.push(` <section id="licenses">`);
            push_element($$renderer3, "section", 74, 0);
            SectionHeading($$renderer3, {
              title: store_get($$store_subs ??= {}, "$t", t)("about.heading.licenses"),
              sectionId: "licenses"
            });
            $$renderer3.push(`<!----> <p>`);
            push_element($$renderer3, "p", 79, 0);
            $$renderer3.push(`код api (сервера обработки) кобальта — open source и распространяется по
лицензии `);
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
            push_element($$renderer3, "p", 83, 0);
            $$renderer3.push(`код фронтенда кобальта — `);
            OuterLink($$renderer3, {
              href: "https://sourcefirst.com/",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->source first`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> и
распространяется по лицензии `);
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
            push_element($$renderer3, "p", 90, 0);
            $$renderer3.push(`нам пришлось сделать фронтенд source first, чтобы грифтеры не наживались на
нашем труде и не создавали вредоносные клоны для обмана людей и порче нашей
репутации. кроме коммерческого использования, у этого типа лицензии те же
принципы, что и у многих open source лицензий.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 94, 0);
            $$renderer3.push(`мы используем много опенсорсных библиотек, но также создаём и распространяем
свои собственные. полный список зависимостей можно посмотреть на `);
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
//# sourceMappingURL=credits2.js.map
