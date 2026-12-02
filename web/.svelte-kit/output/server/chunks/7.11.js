import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification } from "./index2.js";
import { C as ChangelogEntryWrapper } from "./ChangelogEntryWrapper.js";
import { O as OuterLink } from "./OuterLink.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
__11_md[FILENAME] = "changelogs/7.11.md";
const metadata = {
  "title": "cache encryption, meowbalt, dailymotion, bilibili, and much more!",
  "date": "March 6, 2024",
  "banner": {
    "file": "meowth7eleven.webp",
    "alt": "meowth plush in front of 7-eleven store"
  }
};
const { title, date, banner } = metadata;
function __11_md($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      ChangelogEntryWrapper($$renderer2, spread_props([
        $$sanitized_props,
        metadata,
        {
          children: prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<p>`);
            push_element($$renderer3, "p", 11, 0);
            $$renderer3.push(`cobalt may not have as many groceries as 7-eleven, but it sure does have lots of big changes in this update!</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 12, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 13, 0);
            $$renderer3.push(`all cached stream info is now encrypted and can only be decrypted with a link you get from cobalt.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 14, 0);
            $$renderer3.push(`new popup style featuring meowbalt, cobalt’s speedy mascot. you will see him more often from now on!</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 15, 0);
            $$renderer3.push(`added support for dailymotion (including short links).</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 16, 0);
            $$renderer3.push(`added support for bilibili.tv, fixed support for bilibili.com, and added support for all related short links.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 17, 0);
            $$renderer3.push(`added support for unlisted vimeo links.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 18, 0);
            $$renderer3.push(`added support for tumblr audio and revamped the entire module.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 19, 0);
            $$renderer3.push(`added support for embed ok.ru links.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 21, 0);
            $$renderer3.push(`we also updated the privacy policy to reflect the addition of data encryption, go check it out.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 22, 0);
            $$renderer3.push(`for people with iphones:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 23, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 24, 0);
            $$renderer3.push(`clearer ios saving tutorial.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 25, 0);
            $$renderer3.push(`added “save to files” ios shortcut.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 26, 0);
            $$renderer3.push(`updated save to photos shortcut.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 28, 0);
            $$renderer3.push(`make sure to save both shortcuts and read the updated tutorial!</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 29, 0);
            $$renderer3.push(`for people who host a cobalt instance:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 30, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 31, 0);
            $$renderer3.push(`updated all environment variables TO_BE_LIKE_THIS. time to update your configs! for now cobalt is backwards compatible with old variable names, but it won’t last forever.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 32, 0);
            $$renderer3.push(`added a list of all environment variables and their descriptions to `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/blob/main/docs/run-an-instance.md#list-of-all-environment-variables",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->run-an-instance doc`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 36, 0);
            $$renderer3.push(`updated `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/blob/main/docs/examples/cookies.example.json",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->cookie file example`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> with more services and improved examples.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 40, 0);
            $$renderer3.push(`updated `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/blob/main/docs/examples/docker-compose.example.yml",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->docker compose example`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> with better explanations and up-to-date env variable samples.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 44, 0);
            $$renderer3.push(`updated some packages to get rid of all unnecessary messages in console.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 46, 0);
            $$renderer3.push(`want to host an instance? `);
            OuterLink($$renderer3, {
              href: "https://github.com/imputnet/cobalt/blob/main/docs/run-an-instance.md",
              rel: "nofollow",
              children: prevent_snippet_stringification(($$renderer4) => {
                $$renderer4.push(`<!---->learn how to do it here`);
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 50, 0);
            $$renderer3.push(`frontend changes:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 51, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 52, 0);
            $$renderer3.push(`removed migration popup.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 53, 0);
            $$renderer3.push(`corners across ui are even more round now.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 54, 0);
            $$renderer3.push(`bottom glass bkg in popups is no longer rounded on top right.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 55, 0);
            $$renderer3.push(`small popup no longer stretches like gum, it’s fixed in size on desktop.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 56, 0);
            $$renderer3.push(`small popup animation no longer lags on mobile.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 57, 0);
            $$renderer3.push(`better ui scaling across resolutions.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 58, 0);
            $$renderer3.push(`updated donation text.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 60, 0);
            $$renderer3.push(`thank you for using cobalt, all 750k of you. hope you like this update as much as we enjoyed making it :D</p>`);
            pop_element();
          }),
          $$slots: { default: true }
        }
      ]));
    },
    __11_md
  );
}
__11_md.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  __11_md as default,
  metadata
};
//# sourceMappingURL=7.11.js.map
