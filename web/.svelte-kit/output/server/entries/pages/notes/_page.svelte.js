import { n as head, p as prevent_snippet_stringification, e as escape_html, s as store_get, u as unsubscribe_stores, a as attr, b as stringify, c as attr_class, i as ensure_array_like } from "../../../chunks/index2.js";
import { t } from "../../../chunks/translations.js";
import { b as browser } from "../../../chunks/false.js";
import "../../../chunks/client.js";
import { p as push_element, a as pop_element } from "../../../chunks/Icon.js";
import { c as createDialog } from "../../../chunks/dialogs.js";
import { F as FILENAME } from "../../../chunks/constants.js";
import "../../../chunks/settings.js";
import { c as createSecretKeyString, a as encryptStringWithKey } from "../../../chunks/crypto.js";
import { c as createGhostNote, e as expiryToHours, a as createTextDrop } from "../../../chunks/api.js";
import { M as Mascot } from "../../../chunks/Mascot.js";
import { S as Switcher } from "../../../chunks/Switcher.js";
import { A as ActionButton } from "../../../chunks/ActionButton.js";
import { B as BulletExplain } from "../../../chunks/BulletExplain.js";
import { N as Notes } from "../../../chunks/notes.js";
import { L as Lock } from "../../../chunks/lock.js";
import { F as Flame } from "../../../chunks/flame.js";
import { S as Send } from "../../../chunks/send.js";
_page[FILENAME] = "src/routes/notes/+page.svelte";
function _page($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      let mood = "smile";
      let mode = "ghost";
      let noteTitle = "";
      let noteText = "";
      let expiry = "1d";
      let burnAfterRead = true;
      let dropLanguage = "plaintext";
      let busy = false;
      const showNotice = (title, bodyText, m = "error") => {
        mood = m;
        createDialog({
          id: "notes-dialog",
          type: "small",
          mascot: m,
          title,
          bodyText,
          buttons: [
            {
              text: store_get($$store_subs ??= {}, "$t", t)("button.gotit"),
              main: true,
              action: () => {
                mood = "smile";
              }
            }
          ]
        });
      };
      const handleCreate = async () => {
        if (!noteText.trim() || busy) return;
        busy = true;
        mood = "think";
        try {
          const secretKey = await createSecretKeyString();
          const enc = await encryptStringWithKey(noteText, secretKey);
          const origin = browser ? window.location.origin : "https://w8n.pw";
          if (mode === "ghost") {
            const res = await createGhostNote({
              ciphertext: enc.ciphertext,
              iv: enc.iv,
              burnAfterRead,
              ttlHours: expiryToHours(expiry)
            });
            const url = `${origin}/notes#${res.code}.${secretKey}`;
            mood = "done";
            noteText = "";
            createDialog({
              id: `ghost-${res.code}`,
              type: "saving",
              url,
              bodyText: `code: ${res.code}.${secretKey}`
            });
          }
        } catch (err) {
          showNotice("note error", err instanceof Error ? err.message : store_get($$store_subs ??= {}, "$t", t)("error.general"));
        } finally {
          busy = false;
        }
      };
      head("1iledwa", $$renderer2, ($$renderer3) => {
        $$renderer3.push(`<meta property="og:title"${attr("content", `${stringify(store_get($$store_subs ??= {}, "$t", t)("tabs.notes"))} ~ ${stringify(store_get($$store_subs ??= {}, "$t", t)("general.w8n"))}`)}/>`);
        push_element($$renderer3, "meta", 188, 4);
        pop_element();
        $$renderer3.title(($$renderer4) => {
          $$renderer4.push(`<title>${escape_html(store_get($$store_subs ??= {}, "$t", t)("tabs.notes"))} ~ ${escape_html(store_get($$store_subs ??= {}, "$t", t)("general.w8n"))}</title>`);
        });
      });
      $$renderer2.push(`<div id="notes-page-container" class="center-column-container svelte-1iledwa">`);
      push_element($$renderer2, "div", 194, 0);
      $$renderer2.push(`<main id="notes-main-content" tabindex="-1" data-first-focus="" class="svelte-1iledwa">`);
      push_element($$renderer2, "main", 195, 4);
      Mascot($$renderer2, { mood });
      $$renderer2.push(`<!----> <div class="tool-panel svelte-1iledwa">`);
      push_element($$renderer2, "div", 198, 8);
      Switcher($$renderer2, {
        big: true,
        children: prevent_snippet_stringification(($$renderer3) => {
          $$renderer3.push(`<button${attr_class("button", void 0, { "active": mode === "ghost" })}>`);
          push_element($$renderer3, "button", 200, 16);
          $$renderer3.push(`ghost note</button>`);
          pop_element();
          $$renderer3.push(` <button${attr_class("button", void 0, { "active": mode === "drop" })}>`);
          push_element($$renderer3, "button", 210, 16);
          $$renderer3.push(`text drop</button>`);
          pop_element();
          $$renderer3.push(` <button${attr_class("button", void 0, { "active": mode === "read" })}>`);
          push_element($$renderer3, "button", 220, 16);
          $$renderer3.push(`unlock note</button>`);
          pop_element();
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----> `);
      {
        $$renderer2.push("<!--[0-->");
        {
          $$renderer2.push("<!--[-1-->");
        }
        $$renderer2.push(`<!--]--> <textarea class="note-textarea svelte-1iledwa" placeholder="type or paste secret text here... encrypted in your browser before upload" rows="6">`);
        push_element($$renderer2, "textarea", 253, 16);
        const $$body = escape_html(noteText);
        if ($$body) {
          $$renderer2.push(`${$$body}`);
        }
        $$renderer2.push(`</textarea>`);
        pop_element();
        $$renderer2.push(` <div class="controls-row svelte-1iledwa">`);
        push_element($$renderer2, "div", 260, 16);
        Switcher($$renderer2, {
          children: prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<!--[-->`);
            const each_array = ensure_array_like(["1h", "1d", "4d", "7d"]);
            for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
              let opt = each_array[$$index];
              $$renderer3.push(`<button${attr_class("button", void 0, { "active": expiry === opt })}>`);
              push_element($$renderer3, "button", 263, 28);
              $$renderer3.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)(`save.expiry.${opt}`))}</button>`);
              pop_element();
            }
            $$renderer3.push(`<!--]-->`);
          }),
          $$slots: { default: true }
        });
        $$renderer2.push(`<!----> <div class="right-controls svelte-1iledwa">`);
        push_element($$renderer2, "div", 276, 20);
        Switcher($$renderer2, {
          children: prevent_snippet_stringification(($$renderer3) => {
            $$renderer3.push(`<button${attr_class("button", void 0, { "active": burnAfterRead })}>`);
            push_element($$renderer3, "button", 278, 28);
            Flame($$renderer3, {});
            $$renderer3.push(`<!----> ${escape_html(store_get($$store_subs ??= {}, "$t", t)("save.burn"))}</button>`);
            pop_element();
          }),
          $$slots: { default: true }
        });
        $$renderer2.push(`<!----> `);
        ActionButton($$renderer2, {
          id: "create-note",
          click: handleCreate,
          children: prevent_snippet_stringification(($$renderer3) => {
            Send($$renderer3, {});
            $$renderer3.push(`<!----> <span>`);
            push_element($$renderer3, "span", 293, 28);
            $$renderer3.push(`seal &amp; share</span>`);
            pop_element();
          }),
          $$slots: { default: true }
        });
        $$renderer2.push(`<!----></div>`);
        pop_element();
        $$renderer2.push(`</div>`);
        pop_element();
      }
      $$renderer2.push(`<!--]--></div>`);
      pop_element();
      $$renderer2.push(` <div class="explainer svelte-1iledwa">`);
      push_element($$renderer2, "div", 336, 8);
      BulletExplain($$renderer2, {
        title: store_get($$store_subs ??= {}, "$t", t)("notes.bullet.purpose.title"),
        description: store_get($$store_subs ??= {}, "$t", t)("notes.bullet.purpose.description"),
        icon: Notes
      });
      $$renderer2.push(`<!----> `);
      BulletExplain($$renderer2, {
        title: store_get($$store_subs ??= {}, "$t", t)("notes.bullet.burn.title"),
        description: store_get($$store_subs ??= {}, "$t", t)("notes.bullet.burn.description"),
        icon: Flame
      });
      $$renderer2.push(`<!----> `);
      BulletExplain($$renderer2, {
        title: store_get($$store_subs ??= {}, "$t", t)("notes.bullet.privacy.title"),
        description: store_get($$store_subs ??= {}, "$t", t)("notes.bullet.privacy.description"),
        icon: Lock
      });
      $$renderer2.push(`<!----></div>`);
      pop_element();
      $$renderer2.push(`</main>`);
      pop_element();
      $$renderer2.push(`</div>`);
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
  _page as default
};
