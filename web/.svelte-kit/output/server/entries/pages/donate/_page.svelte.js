import { e as escape_html, s as store_get, u as unsubscribe_stores, a as attr, d as bind_props, c as attr_class, b as stringify, h as slot, f as sanitize_props, g as spread_props, p as prevent_snippet_stringification, k as ensure_array_like, i as head } from "../../../chunks/index2.js";
import { d as donate } from "../../../chunks/env.js";
import { t } from "../../../chunks/translations.js";
import { F as FILENAME } from "../../../chunks/constants.js";
import "clsx";
import { p as push_element, a as pop_element, I as Icon } from "../../../chunks/Icon.js";
import { M as Meowbalt } from "../../../chunks/Meowbalt.js";
import { f as fallback } from "../../../chunks/utils2.js";
import { d as device, s as settings } from "../../../chunks/settings.js";
import "../../../chunks/dialogs.js";
import { C as CopyIcon } from "../../../chunks/CopyIcon.js";
import { E as External_link, a as Brand_github, B as Brand_twitter } from "../../../chunks/brand-twitter.js";
import { l as locale } from "../../../chunks/locale.js";
import { S as Share_2, P as Photo } from "../../../chunks/share-2.js";
import { A as Arrow_left } from "../../../chunks/arrow-left.js";
import { A as Arrow_right } from "../../../chunks/arrow-right.js";
Imput[FILENAME] = "src/components/icons/Imput.svelte";
function Imput($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      $$renderer2.push(`<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 532 283">`);
      push_element($$renderer2, "svg", 1, 0);
      $$renderer2.push(`<path fill="#fff" d="M0 282.717v-62.5886h531.441v62.5886z">`);
      push_element($$renderer2, "path", 2, 4);
      $$renderer2.push(`</path>`);
      pop_element();
      $$renderer2.push(`<path fill="#fff" d="m103.176 35.2625 54.20331759-31.2943 139.958 242.41436693-54.20331759 31.2943z">`);
      push_element($$renderer2, "path", 3, 4);
      $$renderer2.push(`</path>`);
      pop_element();
      $$renderer2.push(`<path fill="#fff" d="m368.95 0 54.20331759 31.2943-134.6 233.1340387L234.35 233.1340387z">`);
      push_element($$renderer2, "path", 4, 4);
      $$renderer2.push(`</path>`);
      pop_element();
      $$renderer2.push(`</svg>`);
      pop_element();
    },
    Imput
  );
}
Imput.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
DonateBanner[FILENAME] = "src/components/donate/DonateBanner.svelte";
function DonateBanner($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      $$renderer2.push(`<header id="banner" class="svelte-ys8v6t">`);
      push_element($$renderer2, "header", 7, 0);
      $$renderer2.push(`<div id="banner-contents" class="svelte-ys8v6t">`);
      push_element($$renderer2, "div", 8, 4);
      $$renderer2.push(`<div id="banner-left" class="svelte-ys8v6t">`);
      push_element($$renderer2, "div", 9, 8);
      $$renderer2.push(`<div id="imput-logo" class="svelte-ys8v6t">`);
      push_element($$renderer2, "div", 10, 12);
      Imput($$renderer2);
      $$renderer2.push(`<!----></div>`);
      pop_element();
      $$renderer2.push(` <div id="banner-title" class="redaction svelte-ys8v6t" tabindex="-1" data-first-focus="">`);
      push_element($$renderer2, "div", 13, 12);
      $$renderer2.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("donate.banner.title"))}</div>`);
      pop_element();
      $$renderer2.push(` <div id="banner-subtitle" class="svelte-ys8v6t">`);
      push_element($$renderer2, "div", 21, 12);
      $$renderer2.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("donate.banner.subtitle"))}</div>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(` <div id="banner-right" class="svelte-ys8v6t">`);
      push_element($$renderer2, "div", 23, 8);
      Meowbalt($$renderer2, { emotion: "fast" });
      $$renderer2.push(`<!----></div>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(` <div id="banner-background" class="svelte-ys8v6t">`);
      push_element($$renderer2, "div", 27, 4);
      $$renderer2.push(`<div id="banner-background-animation" class="svelte-ys8v6t">`);
      push_element($$renderer2, "div", 28, 8);
      $$renderer2.push(`<div id="banner-background-inner" class="svelte-ys8v6t">`);
      push_element($$renderer2, "div", 29, 12);
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(`</header>`);
      pop_element();
      if ($$store_subs) unsubscribe_stores($$store_subs);
    },
    DonateBanner
  );
}
DonateBanner.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
DonateAltItem[FILENAME] = "src/components/donate/DonateAltItem.svelte";
function DonateAltItem($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      let type = $$props["type"];
      let name = $$props["name"];
      let address = $$props["address"];
      let title = fallback($$props["title"], "");
      let copied = false;
      $$renderer2.push(`<div class="wallet-holder svelte-b65td7">`);
      push_element($$renderer2, "div", 18, 0);
      $$renderer2.push(`<button class="button wallet svelte-b65td7"${attr("aria-label", store_get($$store_subs ??= {}, "$t", t)(`donate.alt.${type}`, { value: name }))}>`);
      push_element($$renderer2, "button", 19, 4);
      $$renderer2.push(`<div class="wallet-icon svelte-b65td7">`);
      push_element($$renderer2, "div", 36, 8);
      if (type === "copy") {
        $$renderer2.push("<!--[0-->");
        CopyIcon($$renderer2, { regularIcon: true, check: copied });
      } else {
        $$renderer2.push("<!--[-1-->");
        External_link($$renderer2, {});
      }
      $$renderer2.push(`<!--]--></div>`);
      pop_element();
      $$renderer2.push(` <div class="wallet-text svelte-b65td7">`);
      push_element($$renderer2, "div", 44, 8);
      $$renderer2.push(`<div class="wallet-name svelte-b65td7">`);
      push_element($$renderer2, "div", 45, 12);
      $$renderer2.push(`${escape_html(name)}</div>`);
      pop_element();
      $$renderer2.push(` <span class="wallet-address svelte-b65td7">`);
      push_element($$renderer2, "span", 46, 12);
      if (title) {
        $$renderer2.push(`<!--[0-->${escape_html(title)}`);
      } else if (type === "copy") {
        $$renderer2.push(`<!--[1-->${escape_html(address)}`);
      } else {
        $$renderer2.push(`<!--[-1-->${escape_html(address.split("//", 2)[1])}`);
      }
      $$renderer2.push(`<!--]--></span>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(`</button>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      if ($$store_subs) unsubscribe_stores($$store_subs);
      bind_props($$props, { type, name, address, title });
    },
    DonateAltItem
  );
}
DonateAltItem.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
DonateCardContainer[FILENAME] = "src/components/donate/DonateCardContainer.svelte";
function DonateCardContainer($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let id = $$props["id"];
      let classes = fallback($$props["classes"], "");
      $$renderer2.push(`<div${attr("id", id)}${attr_class(`donate-card ${stringify(classes)}`)}>`);
      push_element($$renderer2, "div", 5, 0);
      $$renderer2.push(`<!--[-->`);
      slot($$renderer2, $$props, "default", {});
      $$renderer2.push(`<!--]--></div>`);
      pop_element();
      bind_props($$props, { id, classes });
    },
    DonateCardContainer
  );
}
DonateCardContainer.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Mood_smile_beam[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/mood-smile-beam.svelte";
function Mood_smile_beam($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        ["path", { "d": "M12 21a9 9 0 1 1 0 -18a9 9 0 0 1 0 18z" }],
        ["path", { "d": "M10 10c-.5 -1 -2.5 -1 -3 0" }],
        ["path", { "d": "M17 10c-.5 -1 -2.5 -1 -3 0" }],
        ["path", { "d": "M14.5 15a3.5 3.5 0 0 1 -5 0" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "mood-smile-beam" },
        $$sanitized_props,
        {
          iconNode,
          children: prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<!--[-->`);
            slot($$renderer3, $$props, "default", {});
            $$renderer3.push(`<!--]-->`);
          }),
          $$slots: { default: true }
        }
      ]));
    },
    Mood_smile_beam
  );
}
Mood_smile_beam.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
CobaltQR[FILENAME] = "src/components/icons/CobaltQR.svelte";
function CobaltQR($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      $$renderer2.push(`<svg xmlns="http://www.w3.org/2000/svg" width="378" height="378" viewBox="0 0 29 29">`);
      push_element($$renderer2, "svg", 1, 0);
      $$renderer2.push(`<rect width="100%" height="100%" style="fill:#fff">`);
      push_element($$renderer2, "rect", 2, 2);
      $$renderer2.push(`</rect>`);
      pop_element();
      $$renderer2.push(`<path d="M4 4h1v1H4zm1 0h1v1H5zm1 0h1v1H6zm1 0h1v1H7zm1 0h1v1H8zm1 0h1v1H9zm1 0h1v1h-1zm3 0h1v1h-1zm1 0h1v1h-1zm4 0h1v1h-1zm1 0h1v1h-1zm1 0h1v1h-1zm1 0h1v1h-1zm1 0h1v1h-1zm1 0h1v1h-1zm1 0h1v1h-1zM4 5h1v1H4zm6 0h1v1h-1zm2 0h1v1h-1zm1 0h1v1h-1zm5 0h1v1h-1zm6 0h1v1h-1zM4 6h1v1H4zm2 0h1v1H6zm1 0h1v1H7zm1 0h1v1H8zm2 0h1v1h-1zm3 0h1v1h-1zm2 0h1v1h-1zm1 0h1v1h-1zm2 0h1v1h-1zm2 0h1v1h-1zm1 0h1v1h-1zm1 0h1v1h-1zm2 0h1v1h-1zM4 7h1v1H4zm2 0h1v1H6zm1 0h1v1H7zm1 0h1v1H8zm2 0h1v1h-1zm5 0h1v1h-1zm3 0h1v1h-1zm2 0h1v1h-1zm1 0h1v1h-1zm1 0h1v1h-1zm2 0h1v1h-1zM4 8h1v1H4zm2 0h1v1H6zm1 0h1v1H7zm1 0h1v1H8zm2 0h1v1h-1zm2 0h1v1h-1zm2 0h1v1h-1zm2 0h1v1h-1zm2 0h1v1h-1zm2 0h1v1h-1zm1 0h1v1h-1zm1 0h1v1h-1zm2 0h1v1h-1zM4 9h1v1H4zm6 0h1v1h-1zm5 0h1v1h-1zm3 0h1v1h-1zm6 0h1v1h-1zM4 10h1v1H4zm1 0h1v1H5zm1 0h1v1H6zm1 0h1v1H7zm1 0h1v1H8zm1 0h1v1H9zm1 0h1v1h-1zm2 0h1v1h-1zm2 0h1v1h-1zm2 0h1v1h-1zm2 0h1v1h-1zm1 0h1v1h-1zm1 0h1v1h-1zm1 0h1v1h-1zm1 0h1v1h-1zm1 0h1v1h-1zm1 0h1v1h-1zm-9 1h1v1h-1zm1 0h1v1h-1zM4 12h1v1H4zm2 0h1v1H6zm2 0h1v1H8zm2 0h1v1h-1zm3 0h1v1h-1zm7 0h1v1h-1zm3 0h1v1h-1zM6 13h1v1H6zm5 0h1v1h-1zm1 0h1v1h-1zm1 0h1v1h-1zm5 0h1v1h-1zm2 0h1v1h-1zm1 0h1v1h-1zm1 0h1v1h-1zm1 0h1v1h-1zm1 0h1v1h-1zM4 14h1v1H4zm1 0h1v1H5zm2 0h1v1H7zm1 0h1v1H8zm2 0h1v1h-1zm2 0h1v1h-1zm2 0h1v1h-1zm3 0h1v1h-1zm3 0h1v1h-1zM4 15h1v1H4zm1 0h1v1H5zm1 0h1v1H6zm5 0h1v1h-1zm1 0h1v1h-1zm2 0h1v1h-1zm2 0h1v1h-1zm1 0h1v1h-1zm2 0h1v1h-1zM4 16h1v1H4zm2 0h1v1H6zm1 0h1v1H7zm1 0h1v1H8zm1 0h1v1H9zm1 0h1v1h-1zm1 0h1v1h-1zm1 0h1v1h-1zm3 0h1v1h-1zm1 0h1v1h-1zm3 0h1v1h-1zm1 0h1v1h-1zm4 0h1v1h-1zm-12 1h1v1h-1zm3 0h1v1h-1zm3 0h1v1h-1zm2 0h1v1h-1zm4 0h1v1h-1zM4 18h1v1H4zm1 0h1v1H5zm1 0h1v1H6zm1 0h1v1H7zm1 0h1v1H8zm1 0h1v1H9zm1 0h1v1h-1zm4 0h1v1h-1zm2 0h1v1h-1zm1 0h1v1h-1zm3 0h1v1h-1zm1 0h1v1h-1zm1 0h1v1h-1zm2 0h1v1h-1zM4 19h1v1H4zm6 0h1v1h-1zm3 0h1v1h-1zm4 0h1v1h-1zm2 0h1v1h-1zm1 0h1v1h-1zm3 0h1v1h-1zm1 0h1v1h-1zM4 20h1v1H4zm2 0h1v1H6zm1 0h1v1H7zm1 0h1v1H8zm2 0h1v1h-1zm2 0h1v1h-1zm1 0h1v1h-1zm1 0h1v1h-1zm1 0h1v1h-1zm1 0h1v1h-1zm1 0h1v1h-1zm3 0h1v1h-1zm2 0h1v1h-1zM4 21h1v1H4zm2 0h1v1H6zm1 0h1v1H7zm1 0h1v1H8zm2 0h1v1h-1zm3 0h1v1h-1zm1 0h1v1h-1zm1 0h1v1h-1zm2 0h1v1h-1zm1 0h1v1h-1zm5 0h1v1h-1zM4 22h1v1H4zm2 0h1v1H6zm1 0h1v1H7zm1 0h1v1H8zm2 0h1v1h-1zm2 0h1v1h-1zm2 0h1v1h-1zm1 0h1v1h-1zm2 0h1v1h-1zm2 0h1v1h-1zm5 0h1v1h-1zM4 23h1v1H4zm6 0h1v1h-1zm3 0h1v1h-1zm1 0h1v1h-1zm2 0h1v1h-1zm1 0h1v1h-1zm1 0h1v1h-1zm3 0h1v1h-1zm2 0h1v1h-1zm1 0h1v1h-1zM4 24h1v1H4zm1 0h1v1H5zm1 0h1v1H6zm1 0h1v1H7zm1 0h1v1H8zm1 0h1v1H9zm1 0h1v1h-1zm2 0h1v1h-1zm3 0h1v1h-1zm2 0h1v1h-1zm2 0h1v1h-1zm2 0h1v1h-1zm3 0h1v1h-1z">`);
      push_element($$renderer2, "path", 3, 2);
      $$renderer2.push(`</path>`);
      pop_element();
      $$renderer2.push(`</svg>`);
      pop_element();
    },
    CobaltQR
  );
}
CobaltQR.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
DonateShareCard[FILENAME] = "src/components/donate/DonateShareCard.svelte";
function DonateShareCard($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      let copied = false;
      let expanded = false;
      DonateCardContainer($$renderer2, {
        id: "share-box",
        classes: "",
        children: prevent_snippet_stringification(($$renderer3) => {
          $$renderer3.push(`<div id="share-card-header" class="svelte-pgp344">`);
          push_element($$renderer3, "div", 25, 4);
          $$renderer3.push(`<div class="share-header-icon svelte-pgp344">`);
          push_element($$renderer3, "div", 26, 8);
          Mood_smile_beam($$renderer3, {});
          $$renderer3.push(`<!----></div>`);
          pop_element();
          $$renderer3.push(` <div class="donate-card-title">`);
          push_element($$renderer3, "div", 27, 8);
          $$renderer3.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("donate.share.title"))}</div>`);
          pop_element();
          $$renderer3.push(`</div>`);
          pop_element();
          $$renderer3.push(` <div id="share-card-body" class="svelte-pgp344">`);
          push_element($$renderer3, "div", 29, 4);
          $$renderer3.push(`<button id="share-qr"${attr("aria-label", store_get($$store_subs ??= {}, "$t", t)(`a11y.donate.share.qr.${"expand"}`))} class="svelte-pgp344">`);
          push_element($$renderer3, "button", 30, 8);
          CobaltQR($$renderer3);
          $$renderer3.push(`<!----></button>`);
          pop_element();
          $$renderer3.push(` <div id="action-buttons" class="svelte-pgp344">`);
          push_element($$renderer3, "div", 41, 8);
          $$renderer3.push(`<button id="action-button-copy" class="action-button svelte-pgp344"${attr("aria-label", "")}>`);
          push_element($$renderer3, "button", 42, 12);
          $$renderer3.push(`<div class="action-button-icon svelte-pgp344">`);
          push_element($$renderer3, "div", 54, 16);
          CopyIcon($$renderer3, { check: copied });
          $$renderer3.push(`<!----></div>`);
          pop_element();
          $$renderer3.push(` ${escape_html(store_get($$store_subs ??= {}, "$t", t)("button.copy"))}</button>`);
          pop_element();
          $$renderer3.push(` `);
          if (device.supports.share) {
            $$renderer3.push(`<!--[0--><button id="action-button-share" class="action-button svelte-pgp344">`);
            push_element($$renderer3, "button", 61, 16);
            $$renderer3.push(`<div class="action-button-icon svelte-pgp344">`);
            push_element($$renderer3, "div", 66, 20);
            Share_2($$renderer3, {});
            $$renderer3.push(`<!----></div>`);
            pop_element();
            $$renderer3.push(` ${escape_html(store_get($$store_subs ??= {}, "$t", t)("button.share"))}</button>`);
            pop_element();
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--> <button id="action-button-github" class="action-button svelte-pgp344">`);
          push_element($$renderer3, "button", 73, 12);
          $$renderer3.push(`<div class="action-button-icon svelte-pgp344">`);
          push_element($$renderer3, "div", 78, 16);
          Brand_github($$renderer3, {});
          $$renderer3.push(`<!----></div>`);
          pop_element();
          $$renderer3.push(` ${escape_html(store_get($$store_subs ??= {}, "$t", t)("button.star"))}</button>`);
          pop_element();
          $$renderer3.push(` `);
          if (store_get($$store_subs ??= {}, "$locale", locale) !== "ru") {
            $$renderer3.push(`<!--[0--><button id="action-button-twitter" class="action-button svelte-pgp344">`);
            push_element($$renderer3, "button", 85, 16);
            $$renderer3.push(`<div class="action-button-icon svelte-pgp344">`);
            push_element($$renderer3, "div", 90, 20);
            Brand_twitter($$renderer3, {});
            $$renderer3.push(`<!----></div>`);
            pop_element();
            $$renderer3.push(` ${escape_html(store_get($$store_subs ??= {}, "$t", t)("button.follow"))}</button>`);
            pop_element();
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--></div>`);
          pop_element();
          $$renderer3.push(`</div>`);
          pop_element();
          $$renderer3.push(` <div${attr_class("donate-card-subtitle share-footer-link svelte-pgp344", void 0, { "centered": expanded })}>`);
          push_element($$renderer3, "div", 98, 4);
          $$renderer3.push(`cobalt.tools</div>`);
          pop_element();
        }),
        $$slots: { default: true }
      });
      if ($$store_subs) unsubscribe_stores($$store_subs);
    },
    DonateShareCard
  );
}
DonateShareCard.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
DonationOption[FILENAME] = "src/components/donate/DonationOption.svelte";
function DonationOption($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let price = $$props["price"];
      let desc = $$props["desc"];
      let href = $$props["href"];
      let icon = $$props["icon"];
      const USD = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0 });
      $$renderer2.push(`<button class="donation-option svelte-3g70jb">`);
      push_element($$renderer2, "button", 12, 0);
      $$renderer2.push(`<div class="donate-card-title">`);
      push_element($$renderer2, "div", 18, 4);
      if (icon) {
        $$renderer2.push("<!--[-->");
        icon($$renderer2, {});
        $$renderer2.push("<!--]-->");
      } else {
        $$renderer2.push("<!--[!-->");
        $$renderer2.push("<!--]-->");
      }
      $$renderer2.push(` ${escape_html(USD.format(price))}</div>`);
      pop_element();
      $$renderer2.push(` <div class="donate-card-subtitle svelte-3g70jb">`);
      push_element($$renderer2, "div", 22, 4);
      $$renderer2.push(`${escape_html(desc)}</div>`);
      pop_element();
      $$renderer2.push(`</button>`);
      pop_element();
      bind_props($$props, { price, desc, href, icon });
    },
    DonationOption
  );
}
DonationOption.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Coin[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/coin.svelte";
function Coin($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        [
          "path",
          { "d": "M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" }
        ],
        [
          "path",
          {
            "d": "M14.8 9a2 2 0 0 0 -1.8 -1h-2a2 2 0 1 0 0 4h2a2 2 0 1 1 0 4h-2a2 2 0 0 1 -1.8 -1"
          }
        ],
        ["path", { "d": "M12 7v10" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "coin" },
        $$sanitized_props,
        {
          iconNode,
          children: prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<!--[-->`);
            slot($$renderer3, $$props, "default", {});
            $$renderer3.push(`<!--]-->`);
          }),
          $$slots: { default: true }
        }
      ]));
    },
    Coin
  );
}
Coin.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Calendar_repeat[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/calendar-repeat.svelte";
function Calendar_repeat($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        [
          "path",
          {
            "d": "M12.5 21h-6.5a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v3"
          }
        ],
        ["path", { "d": "M16 3v4" }],
        ["path", { "d": "M8 3v4" }],
        ["path", { "d": "M4 11h12" }],
        ["path", { "d": "M20 14l2 2h-3" }],
        ["path", { "d": "M20 18l2 -2" }],
        ["path", { "d": "M19 16a3 3 0 1 0 2 5.236" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "calendar-repeat" },
        $$sanitized_props,
        {
          iconNode,
          children: prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<!--[-->`);
            slot($$renderer3, $$props, "default", {});
            $$renderer3.push(`<!--]-->`);
          }),
          $$slots: { default: true }
        }
      ]));
    },
    Calendar_repeat
  );
}
Calendar_repeat.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Cup[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/cup.svelte";
function Cup($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        ["path", { "d": "M5 11h14v-3h-14z" }],
        ["path", { "d": "M17.5 11l-1.5 10h-8l-1.5 -10" }],
        ["path", { "d": "M6 8v-1a2 2 0 0 1 2 -2h8a2 2 0 0 1 2 2v1" }],
        ["path", { "d": "M15 5v-2" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "cup" },
        $$sanitized_props,
        {
          iconNode,
          children: prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<!--[-->`);
            slot($$renderer3, $$props, "default", {});
            $$renderer3.push(`<!--]-->`);
          }),
          $$slots: { default: true }
        }
      ]));
    },
    Cup
  );
}
Cup.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Pizza[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/pizza.svelte";
function Pizza($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        [
          "path",
          {
            "d": "M12 21.5c-3.04 0 -5.952 -.714 -8.5 -1.983l8.5 -16.517l8.5 16.517a19.09 19.09 0 0 1 -8.5 1.983z"
          }
        ],
        [
          "path",
          {
            "d": "M5.38 15.866a14.94 14.94 0 0 0 6.815 1.634a14.944 14.944 0 0 0 6.502 -1.479"
          }
        ],
        ["path", { "d": "M13 11.01v-.01" }],
        ["path", { "d": "M11 14v-.01" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "pizza" },
        $$sanitized_props,
        {
          iconNode,
          children: prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<!--[-->`);
            slot($$renderer3, $$props, "default", {});
            $$renderer3.push(`<!--]-->`);
          }),
          $$slots: { default: true }
        }
      ]));
    },
    Pizza
  );
}
Pizza.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Tools_kitchen_2[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/tools-kitchen-2.svelte";
function Tools_kitchen_2($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        [
          "path",
          {
            "d": "M19 3v12h-5c-.023 -3.681 .184 -7.406 5 -12zm0 12v6h-1v-3m-10 -14v17m-3 -17v3a3 3 0 1 0 6 0v-3"
          }
        ]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "tools-kitchen-2" },
        $$sanitized_props,
        {
          iconNode,
          children: prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<!--[-->`);
            slot($$renderer3, $$props, "default", {});
            $$renderer3.push(`<!--]-->`);
          }),
          $$slots: { default: true }
        }
      ]));
    },
    Tools_kitchen_2
  );
}
Tools_kitchen_2.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Paper_bag[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/paper-bag.svelte";
function Paper_bag($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        [
          "path",
          {
            "d": "M8 3h8a2 2 0 0 1 2 2v1.82a5 5 0 0 0 .528 2.236l.944 1.888a5 5 0 0 1 .528 2.236v5.82a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-5.82a5 5 0 0 1 .528 -2.236l1.472 -2.944v-3a2 2 0 0 1 2 -2z"
          }
        ],
        ["path", { "d": "M14 15m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" }],
        [
          "path",
          {
            "d": "M6 21a2 2 0 0 0 2 -2v-5.82a5 5 0 0 0 -.528 -2.236l-1.472 -2.944"
          }
        ],
        ["path", { "d": "M11 7h2" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "paper-bag" },
        $$sanitized_props,
        {
          iconNode,
          children: prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<!--[-->`);
            slot($$renderer3, $$props, "default", {});
            $$renderer3.push(`<!--]-->`);
          }),
          $$slots: { default: true }
        }
      ]));
    },
    Paper_bag
  );
}
Paper_bag.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Soup[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/soup.svelte";
function Soup($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        [
          "path",
          {
            "d": "M4 11h16a1 1 0 0 1 1 1v.5c0 1.5 -2.517 5.573 -4 6.5v1a1 1 0 0 1 -1 1h-8a1 1 0 0 1 -1 -1v-1c-1.687 -1.054 -4 -5 -4 -6.5v-.5a1 1 0 0 1 1 -1z"
          }
        ],
        [
          "path",
          { "d": "M12 4a2.4 2.4 0 0 0 -1 2a2.4 2.4 0 0 0 1 2" }
        ],
        [
          "path",
          { "d": "M16 4a2.4 2.4 0 0 0 -1 2a2.4 2.4 0 0 0 1 2" }
        ],
        ["path", { "d": "M8 4a2.4 2.4 0 0 0 -1 2a2.4 2.4 0 0 0 1 2" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "soup" },
        $$sanitized_props,
        {
          iconNode,
          children: prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<!--[-->`);
            slot($$renderer3, $$props, "default", {});
            $$renderer3.push(`<!--]-->`);
          }),
          $$slots: { default: true }
        }
      ]));
    },
    Soup
  );
}
Soup.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Fridge[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/fridge.svelte";
function Fridge($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        [
          "path",
          {
            "d": "M5 3m0 2a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2z"
          }
        ],
        ["path", { "d": "M5 10h14" }],
        ["path", { "d": "M9 13v3" }],
        ["path", { "d": "M9 6v1" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "fridge" },
        $$sanitized_props,
        {
          iconNode,
          children: prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<!--[-->`);
            slot($$renderer3, $$props, "default", {});
            $$renderer3.push(`<!--]-->`);
          }),
          $$slots: { default: true }
        }
      ]));
    },
    Fridge
  );
}
Fridge.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Armchair[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/armchair.svelte";
function Armchair($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        [
          "path",
          {
            "d": "M5 11a2 2 0 0 1 2 2v2h10v-2a2 2 0 1 1 4 0v4a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-4a2 2 0 0 1 2 -2z"
          }
        ],
        ["path", { "d": "M5 11v-5a3 3 0 0 1 3 -3h8a3 3 0 0 1 3 3v5" }],
        ["path", { "d": "M6 19v2" }],
        ["path", { "d": "M18 19v2" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "armchair" },
        $$sanitized_props,
        {
          iconNode,
          children: prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<!--[-->`);
            slot($$renderer3, $$props, "default", {});
            $$renderer3.push(`<!--]-->`);
          }),
          $$slots: { default: true }
        }
      ]));
    },
    Armchair
  );
}
Armchair.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Device_laptop[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/device-laptop.svelte";
function Device_laptop($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        ["path", { "d": "M3 19l18 0" }],
        [
          "path",
          {
            "d": "M5 6m0 1a1 1 0 0 1 1 -1h12a1 1 0 0 1 1 1v8a1 1 0 0 1 -1 1h-12a1 1 0 0 1 -1 -1z"
          }
        ]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "device-laptop" },
        $$sanitized_props,
        {
          iconNode,
          children: prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<!--[-->`);
            slot($$renderer3, $$props, "default", {});
            $$renderer3.push(`<!--]-->`);
          }),
          $$slots: { default: true }
        }
      ]));
    },
    Device_laptop
  );
}
Device_laptop.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Apple[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/apple.svelte";
function Apple($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        [
          "path",
          { "d": "M12 14m-7 0a7 7 0 1 0 14 0a7 7 0 1 0 -14 0" }
        ],
        [
          "path",
          { "d": "M12 11v-6a2 2 0 0 1 2 -2h2v1a2 2 0 0 1 -2 2h-2" }
        ],
        ["path", { "d": "M10 10.5c1.333 .667 2.667 .667 4 0" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "apple" },
        $$sanitized_props,
        {
          iconNode,
          children: prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<!--[-->`);
            slot($$renderer3, $$props, "default", {});
            $$renderer3.push(`<!--]-->`);
          }),
          $$slots: { default: true }
        }
      ]));
    },
    Apple
  );
}
Apple.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
World_www[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/world-www.svelte";
function World_www($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        [
          "path",
          { "d": "M19.5 7a9 9 0 0 0 -7.5 -4a8.991 8.991 0 0 0 -7.484 4" }
        ],
        ["path", { "d": "M11.5 3a16.989 16.989 0 0 0 -1.826 4" }],
        ["path", { "d": "M12.5 3a16.989 16.989 0 0 1 1.828 4" }],
        [
          "path",
          { "d": "M19.5 17a9 9 0 0 1 -7.5 4a8.991 8.991 0 0 1 -7.484 -4" }
        ],
        ["path", { "d": "M11.5 21a16.989 16.989 0 0 1 -1.826 -4" }],
        ["path", { "d": "M12.5 21a16.989 16.989 0 0 0 1.828 -4" }],
        ["path", { "d": "M2 10l1 4l1.5 -4l1.5 4l1 -4" }],
        ["path", { "d": "M17 10l1 4l1.5 -4l1.5 4l1 -4" }],
        ["path", { "d": "M9.5 10l1 4l1.5 -4l1.5 4l1 -4" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "world-www" },
        $$sanitized_props,
        {
          iconNode,
          children: prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<!--[-->`);
            slot($$renderer3, $$props, "default", {});
            $$renderer3.push(`<!--]-->`);
          }),
          $$slots: { default: true }
        }
      ]));
    },
    World_www
  );
}
World_www.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Bath[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/bath.svelte";
function Bath($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        [
          "path",
          {
            "d": "M4 12h16a1 1 0 0 1 1 1v3a4 4 0 0 1 -4 4h-10a4 4 0 0 1 -4 -4v-3a1 1 0 0 1 1 -1z"
          }
        ],
        ["path", { "d": "M6 12v-7a2 2 0 0 1 2 -2h3v2.25" }],
        ["path", { "d": "M4 21l1 -1.5" }],
        ["path", { "d": "M20 21l-1 -1.5" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "bath" },
        $$sanitized_props,
        {
          iconNode,
          children: prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<!--[-->`);
            slot($$renderer3, $$props, "default", {});
            $$renderer3.push(`<!--]-->`);
          }),
          $$slots: { default: true }
        }
      ]));
    },
    Bath
  );
}
Bath.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
DonateOptionsCard[FILENAME] = "src/components/donate/DonateOptionsCard.svelte";
function DonateOptionsCard($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      let showLeftScroll, showRightScroll;
      let customInputValue;
      let customFocused = false;
      const PRESET_DONATION_AMOUNTS = {
        5: Cup,
        10: Pizza,
        15: Soup,
        30: Tools_kitchen_2,
        50: Paper_bag,
        100: World_www,
        200: Fridge,
        500: Armchair,
        1599: Device_laptop,
        4900: Apple,
        7398: Device_laptop,
        8629: Photo,
        9433: Bath
      };
      let processor = "stripe";
      const donationMethods = {
        stripe: (amount) => {
          const url = new URL(donate.stripe);
          url.searchParams.set("__prefilled_amount", amount.toString());
          return url.toString();
        },
        liberapay: (amount) => {
          const url = new URL(donate.liberapay);
          url.searchParams.set("currency", "USD");
          url.searchParams.set("period", "monthly");
          url.searchParams.set("amount", (amount / 100).toString());
          return url.toString();
        }
      };
      store_get($$store_subs ??= {}, "$settings", settings).accessibility.reduceMotion ? "instant" : "smooth";
      showLeftScroll = false;
      showRightScroll = true;
      DonateCardContainer($$renderer2, {
        id: "donation-box",
        children: prevent_snippet_stringification(($$renderer3) => {
          $$renderer3.push(`<div id="donation-types" role="tablist" aria-orientation="horizontal" class="svelte-wag8ff">`);
          push_element($$renderer3, "div", 85, 4);
          $$renderer3.push(`<button id="donation-type-once"${attr_class("donation-type svelte-wag8ff", void 0, { "selected": processor === "stripe" })}${attr("aria-selected", processor === "stripe")} role="tab">`);
          push_element($$renderer3, "button", 86, 8);
          $$renderer3.push(`<div class="donation-type-icon svelte-wag8ff">`);
          push_element($$renderer3, "div", 94, 12);
          Coin($$renderer3, {});
          $$renderer3.push(`<!----></div>`);
          pop_element();
          $$renderer3.push(` <div class="donation-type-text svelte-wag8ff">`);
          push_element($$renderer3, "div", 95, 12);
          $$renderer3.push(`<div class="donate-card-title">`);
          push_element($$renderer3, "div", 96, 16);
          $$renderer3.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("donate.card.once"))}</div>`);
          pop_element();
          $$renderer3.push(` <div class="donate-card-subtitle">`);
          push_element($$renderer3, "div", 97, 16);
          $$renderer3.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("donate.card.processor", { value: "stripe" }))}</div>`);
          pop_element();
          $$renderer3.push(`</div>`);
          pop_element();
          $$renderer3.push(`</button>`);
          pop_element();
          $$renderer3.push(` <button id="donation-type-recurring"${attr_class("donation-type svelte-wag8ff", void 0, { "selected": processor === "liberapay" })}${attr("aria-selected", processor === "liberapay")} role="tab">`);
          push_element($$renderer3, "button", 103, 8);
          $$renderer3.push(`<div class="donation-type-icon svelte-wag8ff">`);
          push_element($$renderer3, "div", 111, 12);
          Calendar_repeat($$renderer3, {});
          $$renderer3.push(`<!----></div>`);
          pop_element();
          $$renderer3.push(` <div class="donation-type-text svelte-wag8ff">`);
          push_element($$renderer3, "div", 112, 12);
          $$renderer3.push(`<div class="donate-card-title">`);
          push_element($$renderer3, "div", 113, 16);
          $$renderer3.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("donate.card.recurring"))}</div>`);
          pop_element();
          $$renderer3.push(` <div class="donate-card-subtitle">`);
          push_element($$renderer3, "div", 114, 16);
          $$renderer3.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("donate.card.processor", { value: "liberapay" }))}</div>`);
          pop_element();
          $$renderer3.push(`</div>`);
          pop_element();
          $$renderer3.push(`</button>`);
          pop_element();
          $$renderer3.push(`</div>`);
          pop_element();
          $$renderer3.push(` <div id="donation-options-container" class="svelte-wag8ff">`);
          push_element($$renderer3, "div", 121, 4);
          if (!device.is.mobile) {
            $$renderer3.push(`<!--[0--><div id="donation-options-scroll" aria-hidden="true" class="svelte-wag8ff">`);
            push_element($$renderer3, "div", 123, 12);
            $$renderer3.push(`<button${attr_class("scroll-button left svelte-wag8ff", void 0, { "hidden": !showLeftScroll })}>`);
            push_element($$renderer3, "button", 124, 16);
            Arrow_left($$renderer3, {});
            $$renderer3.push(`<!----></button>`);
            pop_element();
            $$renderer3.push(` <button${attr_class("scroll-button right svelte-wag8ff", void 0, { "hidden": !showRightScroll })}>`);
            push_element($$renderer3, "button", 133, 16);
            Arrow_right($$renderer3, {});
            $$renderer3.push(`<!----></button>`);
            pop_element();
            $$renderer3.push(`</div>`);
            pop_element();
          } else {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--> <div id="donation-options"${attr_class("svelte-wag8ff", void 0, {
            "mask-both": !device.is.mobile && showLeftScroll && showRightScroll,
            "mask-left": !device.is.mobile && showLeftScroll && !showRightScroll,
            "mask-right": !device.is.mobile && showRightScroll && !showLeftScroll
          })}>`);
          push_element($$renderer3, "div", 145, 8);
          $$renderer3.push(`<!--[-->`);
          const each_array = ensure_array_like(Object.entries(PRESET_DONATION_AMOUNTS));
          for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
            let [amount, icon] = each_array[$$index];
            DonationOption($$renderer3, {
              price: +amount,
              desc: store_get($$store_subs ??= {}, "$t", t)(`donate.card.option.${amount}`),
              href: donationMethods[processor](+amount * 100),
              icon
            });
          }
          $$renderer3.push(`<!--]--></div>`);
          pop_element();
          $$renderer3.push(`</div>`);
          pop_element();
          $$renderer3.push(` <div id="donation-custom" class="svelte-wag8ff">`);
          push_element($$renderer3, "div", 169, 4);
          $$renderer3.push(`<div id="input-container"${attr_class("svelte-wag8ff", void 0, { "focused": customFocused })}>`);
          push_element($$renderer3, "div", 170, 8);
          {
            $$renderer3.push("<!--[-1-->");
          }
          $$renderer3.push(`<!--]--> <input id="donation-custom-input" type="number" min="2" max="10000" step=".01" required=""${attr("placeholder", store_get($$store_subs ??= {}, "$t", t)("donate.card.custom"))}${attr("value", customInputValue)} class="svelte-wag8ff"/>`);
          push_element($$renderer3, "input", 175, 12);
          pop_element();
          $$renderer3.push(`</div>`);
          pop_element();
          $$renderer3.push(` <button id="donation-custom-submit"${attr("aria-label", store_get($$store_subs ??= {}, "$t", t)("donate.card.custom.submit"))} type="submit" class="svelte-wag8ff">`);
          push_element($$renderer3, "button", 192, 8);
          Arrow_right($$renderer3, {});
          $$renderer3.push(`<!----></button>`);
          pop_element();
          $$renderer3.push(`</div>`);
          pop_element();
        }),
        $$slots: { default: true }
      });
      if ($$store_subs) unsubscribe_stores($$store_subs);
    },
    DonateOptionsCard
  );
}
DonateOptionsCard.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Diamond[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/diamond.svelte";
function Diamond($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        [
          "path",
          { "d": "M6 5h12l3 5l-8.5 9.5a.7 .7 0 0 1 -1 0l-8.5 -9.5l3 -5" }
        ],
        ["path", { "d": "M10 12l-2 -2.2l.6 -1" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "diamond" },
        $$sanitized_props,
        {
          iconNode,
          children: prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<!--[-->`);
            slot($$renderer3, $$props, "default", {});
            $$renderer3.push(`<!--]-->`);
          }),
          $$slots: { default: true }
        }
      ]));
    },
    Diamond
  );
}
Diamond.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
_page[FILENAME] = "src/routes/donate/+page.svelte";
function _page($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      head("5j3k8c", $$renderer2, ($$renderer3) => {
        $$renderer3.push(`<meta property="og:title"${attr("content", `${stringify(store_get($$store_subs ??= {}, "$t", t)("tabs.donate"))} ~ ${stringify(store_get($$store_subs ??= {}, "$t", t)("general.cobalt"))}`)}/>`);
        push_element($$renderer3, "meta", 15, 4);
        pop_element();
        $$renderer3.title(($$renderer4) => {
          $$renderer4.push(`<title>
        ${escape_html(store_get($$store_subs ??= {}, "$t", t)("tabs.donate"))} ~ ${escape_html(store_get($$store_subs ??= {}, "$t", t)("general.cobalt"))}
    </title>`);
        });
      });
      $$renderer2.push(`<div id="donate-page-wrapper" class="svelte-5j3k8c">`);
      push_element($$renderer2, "div", 21, 0);
      $$renderer2.push(`<main id="donate-page" class="svelte-5j3k8c">`);
      push_element($$renderer2, "main", 22, 4);
      DonateBanner($$renderer2);
      $$renderer2.push(`<!----> <section id="support-options" class="svelte-5j3k8c">`);
      push_element($$renderer2, "section", 25, 8);
      DonateOptionsCard($$renderer2);
      $$renderer2.push(`<!----> `);
      DonateShareCard($$renderer2);
      $$renderer2.push(`<!----></section>`);
      pop_element();
      $$renderer2.push(` <section id="motivation" class="long-text svelte-5j3k8c">`);
      push_element($$renderer2, "section", 30, 8);
      $$renderer2.push(`<p class="svelte-5j3k8c">`);
      push_element($$renderer2, "p", 31, 12);
      $$renderer2.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("donate.body.motivation"))}</p>`);
      pop_element();
      $$renderer2.push(` <p class="svelte-5j3k8c">`);
      push_element($$renderer2, "p", 32, 12);
      $$renderer2.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("donate.body.no_bullshit"))}</p>`);
      pop_element();
      $$renderer2.push(` <p class="svelte-5j3k8c">`);
      push_element($$renderer2, "p", 33, 12);
      $$renderer2.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("donate.body.keep_going"))}</p>`);
      pop_element();
      $$renderer2.push(`</section>`);
      pop_element();
      $$renderer2.push(` <section id="crypto" class="svelte-5j3k8c">`);
      push_element($$renderer2, "section", 36, 8);
      $$renderer2.push(`<div id="crypto-section-header" class="svelte-5j3k8c">`);
      push_element($$renderer2, "div", 37, 12);
      Diamond($$renderer2, {});
      $$renderer2.push(`<!----> <h3 id="crypto-title">`);
      push_element($$renderer2, "h3", 39, 16);
      $$renderer2.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("donate.alternative.title"))}</h3>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(` <div id="wallet-grid" class="svelte-5j3k8c">`);
      push_element($$renderer2, "div", 41, 12);
      $$renderer2.push(`<!--[-->`);
      const each_array = ensure_array_like(Object.entries(donate.crypto));
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let [name, address] = each_array[$$index];
        DonateAltItem($$renderer2, { type: "copy", name, address });
      }
      $$renderer2.push(`<!--]--> <!--[-->`);
      const each_array_1 = ensure_array_like(Object.entries(donate.other));
      for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
        let [name, address] = each_array_1[$$index_1];
        DonateAltItem($$renderer2, { type: "open", name, address });
      }
      $$renderer2.push(`<!--]--></div>`);
      pop_element();
      $$renderer2.push(`</section>`);
      pop_element();
      $$renderer2.push(`</main>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      if ($$store_subs) unsubscribe_stores($$store_subs);
    },
    _page
  );
}
_page.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  _page as default
};
//# sourceMappingURL=_page.svelte.js.map
