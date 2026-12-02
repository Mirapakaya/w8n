import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification, s as store_get, u as unsubscribe_stores } from "./index2.js";
import { A as AboutPageWrapper } from "./AboutPageWrapper.js";
import { t } from "./translations.js";
import { a as docs, c as contacts } from "./env.js";
import { S as SectionHeading } from "./SectionHeading.js";
import { O as OuterLink } from "./OuterLink.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
General_md[FILENAME] = "i18n/ru/about/general.md";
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
            $$renderer3.push(`кобальт помогает сохранять что угодно с твоих любимых сайтов: видео, аудио, фото
или гифки. просто вставь ссылку и вперёд!</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 15, 0);
            $$renderer3.push(`никакой рекламы, трекеров, платных подписок и прочей ерунды. просто удобное
веб-приложение, которое работает где угодно и когда угодно.</p>`);
            pop_element();
            $$renderer3.push(`</section>`);
            pop_element();
            $$renderer3.push(` <section id="motivation">`);
            push_element($$renderer3, "section", 18, 0);
            SectionHeading($$renderer3, {
              title: store_get($$store_subs ??= {}, "$t", t)("about.heading.motivation"),
              sectionId: "motivation"
            });
            $$renderer3.push(`<!----> <p>`);
            push_element($$renderer3, "p", 23, 0);
            $$renderer3.push(`кобальт был создан для всеобщего блага, чтобы защитить людей от рекламы и
вредоносных программ, которые навязывают альтернативные загрузчики. мы верим,
что лучший софт — безопасный, открытый и доступный. все проекты imput следуют
этим принципам.</p>`);
            pop_element();
            $$renderer3.push(`</section>`);
            pop_element();
            $$renderer3.push(` <section id="privacy-efficiency">`);
            push_element($$renderer3, "section", 28, 0);
            SectionHeading($$renderer3, {
              title: store_get($$store_subs ??= {}, "$t", t)("about.heading.privacy_efficiency"),
              sectionId: "privacy-efficiency"
            });
            $$renderer3.push(`<!----> <p>`);
            push_element($$renderer3, "p", 33, 0);
            $$renderer3.push(`все запросы к бэкенду анонимны, и вся инфа о потенциальных файловых туннелях
зашифрована. у нас строгая политика нулевых логов, мы <em>`);
            push_element($$renderer3, "em", 34, 54);
            $$renderer3.push(`никогда</em>`);
            pop_element();
            $$renderer3.push(` не храним
идентифицирующую инфу о людях и никого не отслеживаем.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 36, 0);
            $$renderer3.push(`если запрос требует дополнительной обработки, например ремукса или
транскодирования, то кобальт обрабатывает медиафайлы прямо на твоём устройстве.
это обеспечивает максимальную эффективность и приватность.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 39, 0);
            $$renderer3.push(`если твоё устройство не поддерживает локальную обработку, то вместо неё
используется серверная обработка в реальном времени. в этом сценарии
обработанные медиаданные передаются напрямую клиенту, никогда не сохраняясь на
диске сервера.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 43, 0);
            $$renderer3.push(`ты можешь `);
            OuterLink($$renderer3, {
              href: "/settings/privacy#tunnel",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->включить принудительное туннелирование`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->,
чтобы ещё сильнее повысить приватность. когда оно включено, кобальт будет
туннелировать все скачиваемые файлы, а не только те, которым это необходимо.
никто не узнает, откуда и что ты скачиваешь, даже твой провайдер. всё, что они
увидят, это то, что ты используешь инстанс кобальта.</p>`);
            pop_element();
            $$renderer3.push(`</section>`);
            pop_element();
            $$renderer3.push(` <section id="community">`);
            push_element($$renderer3, "section", 51, 0);
            SectionHeading($$renderer3, {
              title: store_get($$store_subs ??= {}, "$t", t)("about.heading.community"),
              sectionId: "community"
            });
            $$renderer3.push(`<!----> <p>`);
            push_element($$renderer3, "p", 56, 0);
            $$renderer3.push(`кобальт используют бесчисленные артисты, преподаватели и прочие создатели
контента, чтобы заниматься любимым делом. мы всегда на связи с нашим сообществом
и работаем вместе, чтобы делать кобальт ещё полезнее. не стесняйся `);
            OuterLink($$renderer3, {
              href: "/about/community",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->присоединиться к разговору`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->!</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 62, 0);
            $$renderer3.push(`мы верим, что будущее интернета — открытое и свободное, поэтому кобальт
опубликован с `);
            OuterLink($$renderer3, {
              href: "https://sourcefirst.com/",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->открытым исходным кодом`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> и его можно
легко `);
            OuterLink($$renderer3, {
              href: docs.instanceHosting,
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->захостить самому`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 68, 0);
            $$renderer3.push(`если твой друг хостит инстанс обработки, просто попроси у него домен и `);
            OuterLink($$renderer3, {
              href: "/settings/instances#community",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->добавь
его в настройках инстанса`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 72, 0);
            $$renderer3.push(`ты можешь посмотреть исходный код и внести свой вклад `);
            OuterLink($$renderer3, {
              href: contacts.github,
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->на
github`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> в любое время. мы рады любым предложениям и помощи!</p>`);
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
//# sourceMappingURL=general2.js.map
