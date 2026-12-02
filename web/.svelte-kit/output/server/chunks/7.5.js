import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification } from "./index2.js";
import { C as ChangelogEntryWrapper } from "./ChangelogEntryWrapper.js";
import { p as push_element, a as pop_element } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
__5_md[FILENAME] = "changelogs/7.5.md";
const metadata = {
  "title": "support for twitch clips and rutube!",
  "date": "September 16, 2023",
  "banner": {
    "file": "twitchupdate.webp",
    "alt": "meowth plush staring into the camera, laptop with generic purple service in the background"
  }
};
const { title, date, banner } = metadata;
function __5_md($$renderer, $$props) {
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
            $$renderer3.push(`hey! this update (finally) adds support for twitch clips and rutube, among other smaller changes.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 12, 0);
            $$renderer3.push(`service improvements:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 13, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 14, 0);
            $$renderer3.push(`added support for twitch clips. no vods, they’re unnecessary. just clip whatever you want to download!</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 15, 0);
            $$renderer3.push(`added support for rutube in case you ever wanted to download something russian.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 17, 0);
            $$renderer3.push(`interface improvements:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 18, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 19, 0);
            $$renderer3.push(`added a note about cobalt not being affiliated with any supported services.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 20, 0);
            $$renderer3.push(`added a note about meta (the company) in russian.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 21, 0);
            $$renderer3.push(`better russian localization. will keep improving it to make it sound not so robotic over time.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 23, 0);
            $$renderer3.push(`other improvements:</p>`);
            pop_element();
            $$renderer3.push(` <ul>`);
            push_element($$renderer3, "ul", 24, 0);
            $$renderer3.push(`<li>`);
            push_element($$renderer3, "li", 25, 0);
            $$renderer3.push(`all official servers are now using the docker package. and so should you!</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 26, 0);
            $$renderer3.push(`moved the load balancer to poland. requests should be slightly faster now.</li>`);
            pop_element();
            $$renderer3.push(` <li>`);
            push_element($$renderer3, "li", 27, 0);
            $$renderer3.push(`minor codebase clean up.</li>`);
            pop_element();
            $$renderer3.push(`</ul>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 29, 0);
            $$renderer3.push(`if you’re confused about the new domain, read the older changelog! just scroll lower and press “expand”.</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 30, 0);
            $$renderer3.push(`i hope you find this update useful and have a wonderful day :)</p>`);
            pop_element();
            $$renderer3.push(` <p>`);
            push_element($$renderer3, "p", 31, 0);
            $$renderer3.push(`btw, cobalt has a pretty active community server on discord. go to about > support &amp; source code to join!</p>`);
            pop_element();
          }),
          $$slots: { default: true }
        }
      ]));
    },
    __5_md
  );
}
__5_md.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
export {
  __5_md as default,
  metadata
};
//# sourceMappingURL=7.5.js.map
