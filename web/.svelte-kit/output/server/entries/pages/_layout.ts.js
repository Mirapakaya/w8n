import { l as loadTranslations, d as defaultLocale } from "../../chunks/translations.js";
const prerender = true;
const ssr = true;
const load = async ({ url }) => {
  const { pathname } = url;
  let preferredLocale = defaultLocale;
  await loadTranslations(preferredLocale, pathname);
  return {};
};
export {
  load,
  prerender,
  ssr
};
//# sourceMappingURL=_layout.ts.js.map
