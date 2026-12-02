import { F as FILENAME } from "./constants.js";
import "clsx";
import { p as prevent_snippet_stringification } from "./index2.js";
import { C as ChangelogEntry } from "./_page.js";
import "./OuterLink.js";
ChangelogEntryWrapper[FILENAME] = "src/components/changelog/ChangelogEntryWrapper.svelte";
function ChangelogEntryWrapper($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const { version, title, date, banner, children } = $$props;
      ChangelogEntry($$renderer2, {
        version,
        title,
        date,
        banner,
        children: prevent_snippet_stringification(($$renderer3) => {
          children?.($$renderer3);
          $$renderer3.push(`<!---->`);
        })
      });
    },
    ChangelogEntryWrapper
  );
}
ChangelogEntryWrapper.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  ChangelogEntryWrapper as C
};
//# sourceMappingURL=ChangelogEntryWrapper.js.map
