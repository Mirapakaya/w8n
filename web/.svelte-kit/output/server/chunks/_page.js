import { c as attr_class, e as escape_html, a as attr, k as ensure_array_like, s as store_get, i as head, u as unsubscribe_stores, b as stringify, r as await_block, g as spread_props } from "./index2.js";
import { p as page } from "./stores.js";
import { t } from "./translations.js";
import { compareVersions } from "compare-versions";
import { p as push_element, a as pop_element } from "./Icon.js";
import { S as Skeleton } from "./Skeleton.js";
import { F as FILENAME } from "./constants.js";
import { A as Arrow_left } from "./arrow-left.js";
import { A as Arrow_right } from "./arrow-right.js";
function getVersionFromPath(path) {
  return path.split("/").pop()?.split(".md").shift();
}
function getAllChangelogs() {
  const changelogImports = /* @__PURE__ */ Object.assign({ "/changelogs/10.0.md": () => import("./10.0.js"), "/changelogs/10.1.md": () => import("./10.1.js"), "/changelogs/10.3.md": () => import("./10.3.js"), "/changelogs/10.5.md": () => import("./10.5.js"), "/changelogs/11.0.md": () => import("./11.0.js"), "/changelogs/11.2.md": () => import("./11.2.js"), "/changelogs/2.0.md": () => import("./2.0.js"), "/changelogs/2.2.5.md": () => import("./2.2.5.js"), "/changelogs/2.2.6.md": () => import("./2.2.6.js"), "/changelogs/2.2.8.md": () => import("./2.2.8.js"), "/changelogs/2.2.9.md": () => import("./2.2.9.js"), "/changelogs/2.2.md": () => import("./2.2.js"), "/changelogs/3.0.md": () => import("./3.0.js"), "/changelogs/3.1.md": () => import("./3.1.js"), "/changelogs/3.2.md": () => import("./3.2.js"), "/changelogs/3.4.md": () => import("./3.4.js"), "/changelogs/3.5.2.md": () => import("./3.5.2.js"), "/changelogs/3.5.4.md": () => import("./3.5.4.js"), "/changelogs/3.5.md": () => import("./3.5.js"), "/changelogs/3.6.3.md": () => import("./3.6.3.js"), "/changelogs/3.6.md": () => import("./3.6.js"), "/changelogs/3.7.md": () => import("./3.7.js"), "/changelogs/4.0.md": () => import("./4.0.js"), "/changelogs/4.1.md": () => import("./4.1.js"), "/changelogs/4.2.md": () => import("./4.2.js"), "/changelogs/4.3.2.md": () => import("./4.3.2.js"), "/changelogs/4.3.md": () => import("./4.3.js"), "/changelogs/4.4.md": () => import("./4.4.js"), "/changelogs/4.5.md": () => import("./4.5.js"), "/changelogs/4.6.md": () => import("./4.6.js"), "/changelogs/4.7.md": () => import("./4.7.js"), "/changelogs/4.8.md": () => import("./4.8.js"), "/changelogs/5.0.md": () => import("./5.0.js"), "/changelogs/5.1.md": () => import("./5.1.js"), "/changelogs/5.2.md": () => import("./5.2.js"), "/changelogs/5.3.md": () => import("./5.3.js"), "/changelogs/5.4.md": () => import("./5.4.js"), "/changelogs/6.0.md": () => import("./6.0.js"), "/changelogs/6.2.md": () => import("./6.2.js"), "/changelogs/7.0.md": () => import("./7.0.js"), "/changelogs/7.1.md": () => import("./7.1.js"), "/changelogs/7.11.md": () => import("./7.11.js"), "/changelogs/7.13.md": () => import("./7.13.js"), "/changelogs/7.14.md": () => import("./7.14.js"), "/changelogs/7.3.md": () => import("./7.3.js"), "/changelogs/7.4.md": () => import("./7.4.js"), "/changelogs/7.5.md": () => import("./7.5.js"), "/changelogs/7.6.md": () => import("./7.6.js"), "/changelogs/7.7.md": () => import("./7.7.js"), "/changelogs/7.8.md": () => import("./7.8.js"), "/changelogs/7.9.md": () => import("./7.9.js") });
  const sortedVersions = Object.keys(changelogImports).map((path) => [path, getVersionFromPath(path)]).sort(([, a], [, b]) => compareVersions(a, b));
  const sortedChangelogs = sortedVersions.reduce(
    (obj, [path, version]) => ({
      [version]: changelogImports[path],
      ...obj
    }),
    {}
  );
  return sortedChangelogs;
}
ChangelogEntry[FILENAME] = "src/components/changelog/ChangelogEntry.svelte";
function ChangelogEntry($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const { version, title, date, banner, skeleton, children } = $$props;
      let hideSkeleton = false;
      const formatDate = (dateString) => {
        const date2 = new Date(dateString);
        const months = [
          "January",
          "February",
          "March",
          "April",
          "May",
          "June",
          "July",
          "August",
          "September",
          "October",
          "November",
          "December"
        ];
        return [
          months[date2.getMonth()],
          date2.getDate() + ",",
          date2.getFullYear()
        ].join(" ");
      };
      $$renderer2.push(`<main id="changelog-parent" class="svelte-uqbver">`);
      push_element($$renderer2, "main", 30, 0);
      $$renderer2.push(`<div id="changelog-header"${attr_class("svelte-uqbver", void 0, { "no-padding": !banner && !skeleton })}>`);
      push_element($$renderer2, "div", 31, 4);
      $$renderer2.push(`<div class="changelog-info svelte-uqbver">`);
      push_element($$renderer2, "div", 32, 8);
      $$renderer2.push(`<div class="changelog-version svelte-uqbver" data-first-focus="" tabindex="-1">`);
      push_element($$renderer2, "div", 33, 12);
      $$renderer2.push(`${escape_html(version)}</div>`);
      pop_element();
      $$renderer2.push(` <div class="changelog-date svelte-uqbver">`);
      push_element($$renderer2, "div", 40, 12);
      if (skeleton) {
        $$renderer2.push("<!--[0-->");
        Skeleton($$renderer2, { width: "8em", height: "16px" });
      } else if (date) {
        $$renderer2.push(`<!--[1-->${escape_html(formatDate(date))}`);
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(` `);
      if (skeleton) {
        $$renderer2.push("<!--[0-->");
        Skeleton($$renderer2, { width: "100%", height: "27.59px" });
      } else {
        $$renderer2.push(`<!--[-1--><h1 class="changelog-title svelte-uqbver">`);
        push_element($$renderer2, "h1", 51, 12);
        $$renderer2.push(`${escape_html(title)}</h1>`);
        pop_element();
      }
      $$renderer2.push(`<!--]--></div>`);
      pop_element();
      $$renderer2.push(` <div class="changelog-content svelte-uqbver">`);
      push_element($$renderer2, "div", 54, 4);
      if (banner) {
        $$renderer2.push(`<!--[0--><div class="changelog-banner-container svelte-uqbver">`);
        push_element($$renderer2, "div", 56, 12);
        $$renderer2.push(`<img${attr("src", `/update-banners/${banner.file}`)}${attr("alt", banner.alt)}${attr_class("changelog-banner svelte-uqbver", void 0, { "loading": true })} onload="this.__e=event"/>`);
        push_element($$renderer2, "img", 57, 16);
        pop_element();
        $$renderer2.push(` `);
        Skeleton($$renderer2, { class: "big changelog-banner", hidden: hideSkeleton });
        $$renderer2.push(`<!----></div>`);
        pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (skeleton) {
        $$renderer2.push("<!--[0-->");
        Skeleton($$renderer2, { class: "big changelog-banner", width: "100%" });
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> <div class="changelog-body long-text svelte-uqbver">`);
      push_element($$renderer2, "div", 71, 8);
      if (skeleton) {
        $$renderer2.push(`<!--[0--><!--[-->`);
        const each_array = ensure_array_like({ length: 3 + Math.random() * 5 });
        for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
          each_array[$$index];
          $$renderer2.push(`<p>`);
          push_element($$renderer2, "p", 74, 20);
          Skeleton($$renderer2, { width: "100%", height: Math.random() * 84 + 16 + "px" });
          $$renderer2.push(`<!----></p>`);
          pop_element();
        }
        $$renderer2.push(`<!--]-->`);
      } else {
        $$renderer2.push("<!--[-1-->");
        children?.($$renderer2);
        $$renderer2.push(`<!---->`);
      }
      $$renderer2.push(`<!--]--></div>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(`</main>`);
      pop_element();
    },
    ChangelogEntry
  );
}
ChangelogEntry.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
_page[FILENAME] = "src/routes/updates/+page.svelte";
function _page($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      let prev, next;
      const changelogs = getAllChangelogs();
      const versions = Object.keys(changelogs);
      let changelog;
      let currentIndex = 0;
      {
        const hash = store_get($$store_subs ??= {}, "$page", page).url.hash.replace("#", "");
        const versionIndex = versions.indexOf(hash);
        if (versionIndex !== -1 && currentIndex !== versionIndex) {
          currentIndex = versionIndex;
        }
      }
      const loadChangelog = async () => {
        const version = versions[currentIndex];
        changelog = { version, page: changelogs[version]() };
        await changelog.page;
      };
      prev = versions[currentIndex - 1];
      next = versions[currentIndex + 1];
      loadChangelog();
      head("tk0old", $$renderer2, ($$renderer3) => {
        $$renderer3.push(`<meta property="og:title"${attr("content", `${stringify(store_get($$store_subs ??= {}, "$t", t)("tabs.updates"))} ~ ${stringify(store_get($$store_subs ??= {}, "$t", t)("general.cobalt"))}`)}/>`);
        push_element($$renderer3, "meta", 68, 4);
        pop_element();
        $$renderer3.title(($$renderer4) => {
          $$renderer4.push(`<title>
        ${escape_html(store_get($$store_subs ??= {}, "$t", t)("tabs.updates"))} ~ ${escape_html(store_get($$store_subs ??= {}, "$t", t)("general.cobalt"))}
    </title>`);
        });
      });
      $$renderer2.push(`<div class="news svelte-tk0old" tabindex="-1">`);
      push_element($$renderer2, "div", 76, 0);
      if (changelog) {
        $$renderer2.push(`<!--[0--><div id="left-button" class="button-wrapper-desktop svelte-tk0old">`);
        push_element($$renderer2, "div", 78, 8);
        if (prev) {
          $$renderer2.push(`<!--[0--><button${attr("aria-label", store_get($$store_subs ??= {}, "$t", t)("updates.button.previous", { value: prev }))} class="svelte-tk0old">`);
          push_element($$renderer2, "button", 80, 16);
          Arrow_left($$renderer2, {});
          $$renderer2.push(`<!----> ${escape_html(prev || "")}</button>`);
          pop_element();
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--></div>`);
        pop_element();
        $$renderer2.push(` <div class="changelog-wrapper svelte-tk0old">`);
        push_element($$renderer2, "div", 89, 8);
        await_block(
          $$renderer2,
          changelog.page,
          () => {
            $$renderer2.push(`<!---->`);
            {
              ChangelogEntry($$renderer2, { version: changelog.version, skeleton: true });
            }
            $$renderer2.push(`<!---->`);
          },
          (page2) => {
            if (page2.default) {
              $$renderer2.push("<!--[-->");
              page2.default($$renderer2, spread_props([page2.metadata, { version: changelog.version }]));
              $$renderer2.push("<!--]-->");
            } else {
              $$renderer2.push("<!--[!-->");
              $$renderer2.push("<!--]-->");
            }
          }
        );
        $$renderer2.push(`<!--]--> <div${attr_class("button-wrapper-mobile svelte-tk0old", void 0, { "only-right": !prev })}>`);
        push_element($$renderer2, "div", 105, 12);
        if (prev) {
          $$renderer2.push(`<!--[0--><button${attr("aria-label", store_get($$store_subs ??= {}, "$t", t)("updates.button.previous", { value: prev }))} class="svelte-tk0old">`);
          push_element($$renderer2, "button", 107, 20);
          Arrow_left($$renderer2, {});
          $$renderer2.push(`<!----> ${escape_html(prev || "")}</button>`);
          pop_element();
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--> `);
        if (next) {
          $$renderer2.push(`<!--[0--><button${attr("aria-label", store_get($$store_subs ??= {}, "$t", t)("updates.button.next", { value: next }))} class="svelte-tk0old">`);
          push_element($$renderer2, "button", 116, 20);
          $$renderer2.push(`${escape_html(next || "")} `);
          Arrow_right($$renderer2, {});
          $$renderer2.push(`<!----></button>`);
          pop_element();
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--></div>`);
        pop_element();
        $$renderer2.push(`</div>`);
        pop_element();
        $$renderer2.push(` <div id="right-button" class="button-wrapper-desktop svelte-tk0old">`);
        push_element($$renderer2, "div", 128, 8);
        if (next) {
          $$renderer2.push(`<!--[0--><button${attr("aria-label", store_get($$store_subs ??= {}, "$t", t)("updates.button.next", { value: next }))} class="svelte-tk0old">`);
          push_element($$renderer2, "button", 130, 16);
          $$renderer2.push(`${escape_html(next || "")} `);
          Arrow_right($$renderer2, {});
          $$renderer2.push(`<!----></button>`);
          pop_element();
        } else {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--></div>`);
        pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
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
  ChangelogEntry as C,
  _page as _
};
//# sourceMappingURL=_page.js.map
