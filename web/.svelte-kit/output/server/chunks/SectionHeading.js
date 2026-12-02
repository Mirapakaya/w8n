import { a as attr, b as stringify, e as escape_html, s as store_get, u as unsubscribe_stores } from "./index2.js";
import "./client.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
import "./settings.js";
import { t } from "./translations.js";
import "./dialogs.js";
import { C as CopyIcon } from "./CopyIcon.js";
SectionHeading[FILENAME] = "src/components/misc/SectionHeading.svelte";
function SectionHeading($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      let {
        title,
        sectionId,
        beta = false,
        nolink = false,
        copyData = ""
      } = $$props;
      let copied = false;
      $$renderer2.push(`<div class="heading-container svelte-1nssi4q">`);
      push_element($$renderer2, "div", 11, 0);
      $$renderer2.push(`<h3${attr("id", `${stringify(sectionId)}-title`)} class="content-title">`);
      push_element($$renderer2, "h3", 12, 4);
      $$renderer2.push(`${escape_html(title)}</h3>`);
      pop_element();
      $$renderer2.push(` `);
      if (beta) {
        $$renderer2.push(`<!--[0--><div class="beta-label svelte-1nssi4q">`);
        push_element($$renderer2, "div", 17, 8);
        $$renderer2.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("general.beta"))}</div>`);
        pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      if (!nolink) {
        $$renderer2.push(`<!--[0--><button class="link-copy svelte-1nssi4q"${attr("aria-label", store_get($$store_subs ??= {}, "$t", t)(`button.copy${copyData ? "" : ".section"}`))}>`);
        push_element($$renderer2, "button", 23, 8);
        CopyIcon($$renderer2, { check: copied, regularIcon: !!copyData });
        $$renderer2.push(`<!----></button>`);
        pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--></div>`);
      pop_element();
      if ($$store_subs) unsubscribe_stores($$store_subs);
    },
    SectionHeading
  );
}
SectionHeading.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  SectionHeading as S
};
//# sourceMappingURL=SectionHeading.js.map
