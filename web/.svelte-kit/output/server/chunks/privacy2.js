import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification, s as store_get, u as unsubscribe_stores, b as stringify } from "./index2.js";
import { A as AboutPageWrapper } from "./AboutPageWrapper.js";
import { v as variables } from "./env.js";
import { t } from "./translations.js";
import { S as SectionHeading } from "./SectionHeading.js";
import { O as OuterLink } from "./OuterLink.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
Privacy_md[FILENAME] = "i18n/ru/about/privacy.md";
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
            $$renderer3.push(`политика конфиденциальности кобальта проста: мы ничего не собираем и не храним о
тебе. то, что ты делаешь, — это исключительно твоё дело, а не наше или чьё-либо
ещё.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 16, 0);
            $$renderer3.push(`эти условия применяются только при использовании официального инстанса кобальта.
в других случаях, возможно, придётся обратиться к хостеру инстанса за точной
информацией.</p>`);
            pop_element();
            $$renderer3.push(`</section>`);
            pop_element();
            $$renderer3.push(` <section id="local">`);
            push_element($$renderer3, "section", 20, 0);
            SectionHeading($$renderer3, {
              title: store_get($$store_subs ??= {}, "$t", t)("about.heading.local"),
              sectionId: "local"
            });
            $$renderer3.push(`<!----> <p>`);
            push_element($$renderer3, "p", 25, 0);
            $$renderer3.push(`инструменты, которые используют обработку на устройстве, работают офлайн,
локально и никогда никуда не отправляют обработанные данные. они явно помечены
как таковые, когда это применимо.</p>`);
            pop_element();
            $$renderer3.push(`</section>`);
            pop_element();
            $$renderer3.push(` <section id="saving">`);
            push_element($$renderer3, "section", 29, 0);
            SectionHeading($$renderer3, {
              title: store_get($$store_subs ??= {}, "$t", t)("about.heading.saving"),
              sectionId: "saving"
            });
            $$renderer3.push(`<!----> <p>`);
            push_element($$renderer3, "p", 34, 0);
            $$renderer3.push(`при использовании функции сохранения, кобальту может понадобиться проксировать
или ремуксировать/транскодировать файлы. если это так, то для этой цели
создаётся временный туннель, и минимально необходимая информация о медиа
хранится в течение 90 секунд.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 38, 0);
            $$renderer3.push(`на неизменённом и официальном инстансе кобальта <strong>`);
            push_element($$renderer3, "strong", 38, 51);
            $$renderer3.push(`все данные туннеля шифруются
ключом, к которому имеет доступ только конечный пользователь</strong>`);
            pop_element();
            $$renderer3.push(`.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 40, 0);
            $$renderer3.push(`зашифрованные данные туннеля могут включать:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 41, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 42, 0);
            $$renderer3.push(`название исходного сервиса.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 43, 0);
            $$renderer3.push(`исходные ссылки на медиафайлы.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 44, 0);
            $$renderer3.push(`необходимые внутренние аргументы для различения типов обработки.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 45, 0);
            $$renderer3.push(`ключевые метаданные файла (сгенерированное имя, заголовок, автор, год
создания, данные об авторских правах).</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 47, 0);
            $$renderer3.push(`минимальная информация об исходном запросе, которая может быть использована
для восстановления туннеля после ошибки ссылки во время скачивания.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 50, 0);
            $$renderer3.push(`эти данные безвозвратно удаляются из оперативной памяти сервера через 90 секунд.
никто не имеет доступа к кэшированным данным туннеля, даже владельцы инстансов,
если исходный код кобальта не изменён.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 53, 0);
            $$renderer3.push(`медиаданные из туннелей нигде не хранятся/кэшируются. всё обрабатывается в
реальном времени, даже при ремуксинге и транскодировании. туннели кобальта
работают как анонимный прокси.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 56, 0);
            $$renderer3.push(`если твоё устройство поддерживает локальную обработку, то зашифрованный туннель
содержит намного меньше информации, потому что она возвращается клиенту.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 58, 0);
            $$renderer3.push(`смотри `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/tree/main/api/src/stream",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->соответствующий исходный код на
github`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->, чтобы
узнать больше о том, как это работает.</p>`);
            pop_element();
            $$renderer3.push(`</section>`);
            pop_element();
            $$renderer3.push(` <section id="encryption">`);
            push_element($$renderer3, "section", 65, 0);
            SectionHeading($$renderer3, {
              title: store_get($$store_subs ??= {}, "$t", t)("about.heading.encryption"),
              sectionId: "encryption"
            });
            $$renderer3.push(`<!----> <p>`);
            push_element($$renderer3, "p", 70, 0);
            $$renderer3.push(`временно хранящиеся данные туннеля шифруются с использованием стандарта AES-256.
ключи расшифровки включены только в ссылку доступа и никогда не
логируются/кэшируются/хранятся где-либо. только конечный пользователь имеет
доступ к ссылке и ключам шифрования. ключи генерируются уникально для каждого
запрошенного туннеля.</p>`);
            pop_element();
            $$renderer3.push(`</section>`);
            pop_element();
            $$renderer3.push(` `);
            if (variables.PLAUSIBLE_ENABLED) {
              $$renderer3.push(`<!--[0--><section id="plausible">`);
              push_element($$renderer3, "section", 77, 0);
              SectionHeading($$renderer3, {
                title: store_get($$store_subs ??= {}, "$t", t)("about.heading.plausible"),
                sectionId: "plausible"
              });
              $$renderer3.push(`<!----> <p>`);
              push_element($$renderer3, "p", 82, 0);
              $$renderer3.push(`мы используем `);
              OuterLink($$renderer3, {
                href: "https://plausible.io/",
                rel: "nofollow",
                children: prevent_snippet_stringification(($$renderer4) => {
                  $$renderer4.push(`<!---->plausible`);
                }),
                $$slots: { default: true }
              });
              $$renderer3.push(`<!---->, чтобы знать приблизительное
число активных пользователей кобальта, полностью анонимно. никакая
идентифицирующая информация о тебе или твоих запросах никогда не хранится. все
данные анонимизированы и агрегированы. мы сами хостим и управляем `);
              OuterLink($$renderer3, {
                href: `https://${stringify(variables.PLAUSIBLE_HOST)}/`,
                rel: "nofollow",
                children: prevent_snippet_stringification(($$renderer4) => {
                  $$renderer4.push(`<!---->инстансом
plausible`);
                }),
                $$slots: { default: true }
              });
              $$renderer3.push(`<!---->, который использует кобальт.</p>`);
              pop_element();
              $$renderer3.push(` <p>`);
              push_element($$renderer3, "p", 93, 0);
              $$renderer3.push(`plausible не использует куки и полностью соответствует GDPR, CCPA и PECR.</p>`);
              pop_element();
              $$renderer3.push(` <p>`);
              push_element($$renderer3, "p", 94, 0);
              $$renderer3.push(`если ты хочешь отказаться от анонимной аналитики, то это можно сделать в `);
              OuterLink($$renderer3, {
                href: "/settings/privacy#analytics",
                children: prevent_snippet_stringification(($$renderer4) => {
                  $$renderer4.push(`<!---->настройках приватности`);
                }),
                $$slots: { default: true }
              });
              $$renderer3.push(`<!---->. после отказа скрипт
plausible не будет загружаться.</p>`);
              pop_element();
              $$renderer3.push(` <p>`);
              push_element($$renderer3, "p", 99, 0);
              OuterLink($$renderer3, {
                href: "https://plausible.io/privacy-focused-web-analytics",
                rel: "nofollow",
                children: prevent_snippet_stringification(($$renderer4) => {
                  $$renderer4.push(`<!---->узнай больше о преданности plausible к
приватности`);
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
            push_element($$renderer3, "section", 106, 0);
            SectionHeading($$renderer3, {
              title: store_get($$store_subs ??= {}, "$t", t)("about.heading.cloudflare"),
              sectionId: "cloudflare"
            });
            $$renderer3.push(`<!----> <p>`);
            push_element($$renderer3, "p", 111, 0);
            $$renderer3.push(`мы используем сервисы cloudflare для:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 112, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 113, 0);
            $$renderer3.push(`защиты от ddos и абьюза.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 114, 0);
            $$renderer3.push(`защиты от ботов (cloudflare turnstile).</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 115, 0);
            $$renderer3.push(`хостинга и деплоя статического веб-приложения (cloudflare workers).</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 117, 0);
            $$renderer3.push(`всё это необходимо для обеспечения лучшего опыта для всех. cloudflare — наиболее
приватный и надёжный провайдер всех упомянутых решений из всех известных нам
провайдеров.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 120, 0);
            $$renderer3.push(`cloudflare полностью соответствует требованиям GDPR и HIPAA.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 121, 0);
            OuterLink($$renderer3, {
              href: "https://www.cloudflare.com/trust-hub/privacy-and-data-protection/",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->узнай больше о преданности cloudflare к
приватности`);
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
//# sourceMappingURL=privacy2.js.map
