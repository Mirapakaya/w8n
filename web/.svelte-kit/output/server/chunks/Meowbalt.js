import { c as attr_class, a as attr, b as stringify, s as store_get, u as unsubscribe_stores } from "./index2.js";
import { t } from "./translations.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
Meowbalt[FILENAME] = "src/components/misc/Meowbalt.svelte";
function Meowbalt($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      const { emotion, forceLoaded } = $$props;
      $$renderer2.push(`<img${attr_class(`meowbalt ${stringify(emotion)}`, "svelte-bq65aw", { "loaded": forceLoaded })}${attr("src", `/meowbalt/${stringify(emotion)}.png`)} height="152"${attr("alt", store_get($$store_subs ??= {}, "$t", t)("general.meowbalt"))} aria-hidden="true" onload="this.__e=event"/>`);
      push_element($$renderer2, "img", 6, 0);
      pop_element();
      if ($$store_subs) unsubscribe_stores($$store_subs);
    },
    Meowbalt
  );
}
Meowbalt.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  Meowbalt as M
};
//# sourceMappingURL=Meowbalt.js.map
