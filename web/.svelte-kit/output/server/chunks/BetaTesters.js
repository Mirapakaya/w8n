import { k as ensure_array_like, p as prevent_snippet_stringification, e as escape_html } from "./index2.js";
import { O as OuterLink } from "./OuterLink.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
BetaTesters[FILENAME] = "src/components/misc/BetaTesters.svelte";
function BetaTesters($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      const credits = [
        { name: "codfish246" },
        { name: "damir", url: "https://otomir23.me/" },
        { name: "Hunter" },
        { name: "hyperdefined", url: "https://hyper.lol/" },
        { name: "KwiatekMiki", url: "https://kwiatekmiki.com/" },
        { name: "Lao", url: "https://lao.ooo/" },
        { name: "lostdusty", url: "https://lostdusty.dev.br/" },
        { name: "noblereign", url: "https://fursona.directory/@frost" },
        { name: "Spax", url: "https://spax.zone/" },
        { name: "synzr", url: "https://synzr.space/" },
        { name: "vimae", url: "https://mae.wtf/" }
      ];
      $$renderer2.push(`<ul>`);
      push_element($$renderer2, "ul", 17, 0);
      $$renderer2.push(`<!--[-->`);
      const each_array = ensure_array_like(credits);
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let { name, url } = each_array[$$index];
        $$renderer2.push(`<li>`);
        push_element($$renderer2, "li", 19, 8);
        if (url) {
          $$renderer2.push("<!--[0-->");
          OuterLink($$renderer2, {
            href: url,
            children: prevent_snippet_stringification(($$renderer3) => {
              $$renderer3.push(`<!---->${escape_html(name)}`);
            }),
            $$slots: { default: true }
          });
        } else {
          $$renderer2.push(`<!--[-1-->${escape_html(name)}`);
        }
        $$renderer2.push(`<!--]--></li>`);
        pop_element();
      }
      $$renderer2.push(`<!--]--></ul>`);
      pop_element();
    },
    BetaTesters
  );
}
BetaTesters.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  BetaTesters as B
};
//# sourceMappingURL=BetaTesters.js.map
