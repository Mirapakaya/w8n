import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification, h as slot } from "./index2.js";
import { I as Icon } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
Movie[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/movie.svelte";
function Movie($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        [
          "path",
          {
            "d": "M4 4m0 2a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2z"
          }
        ],
        ["path", { "d": "M8 4l0 16" }],
        ["path", { "d": "M16 4l0 16" }],
        ["path", { "d": "M4 8l4 0" }],
        ["path", { "d": "M4 16l4 0" }],
        ["path", { "d": "M4 12l16 0" }],
        ["path", { "d": "M16 8l4 0" }],
        ["path", { "d": "M16 16l4 0" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "movie" },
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
    Movie
  );
}
Movie.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Music[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/music.svelte";
function Music($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        ["path", { "d": "M3 17a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" }],
        ["path", { "d": "M13 17a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" }],
        ["path", { "d": "M9 17v-13h10v13" }],
        ["path", { "d": "M9 8h10" }]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "music" },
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
    Music
  );
}
Music.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  Movie as M,
  Music as a
};
//# sourceMappingURL=music.js.map
