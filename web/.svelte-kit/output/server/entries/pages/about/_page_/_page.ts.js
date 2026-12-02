import { l as locale } from "../../../../chunks/locale.js";
import { g as get } from "../../../../chunks/index.js";
import { error } from "@sveltejs/kit";
import { d as defaultLocale } from "../../../../chunks/translations.js";
const pages = /* @__PURE__ */ Object.assign({ "/i18n/en/about/credits.md": () => import("../../../../chunks/credits.js"), "/i18n/en/about/general.md": () => import("../../../../chunks/general.js"), "/i18n/en/about/privacy.md": () => import("../../../../chunks/privacy.js"), "/i18n/en/about/terms.md": () => import("../../../../chunks/terms.js"), "/i18n/ru/about/credits.md": () => import("../../../../chunks/credits2.js"), "/i18n/ru/about/general.md": () => import("../../../../chunks/general2.js"), "/i18n/ru/about/privacy.md": () => import("../../../../chunks/privacy2.js"), "/i18n/ru/about/terms.md": () => import("../../../../chunks/terms2.js") });
const load = async ({ params }) => {
  const getPage = (locale2) => Object.keys(pages).find(
    (file) => file.endsWith(`${locale2}/about/${params.page}.md`)
  );
  const componentPath = getPage(get(locale)) || getPage(defaultLocale);
  if (componentPath) {
    const componentImport = pages[componentPath];
    return { component: (await componentImport()).default };
  }
  error(404, "Not found");
};
const prerender = true;
export {
  load,
  prerender
};
//# sourceMappingURL=_page.ts.js.map
