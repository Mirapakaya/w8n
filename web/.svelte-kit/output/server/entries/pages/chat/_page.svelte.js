import { n as head, c as attr_class, e as escape_html, p as prevent_snippet_stringification, i as ensure_array_like, a as attr, s as store_get, u as unsubscribe_stores, b as stringify } from "../../../chunks/index2.js";
import { o as onDestroy } from "../../../chunks/index-server.js";
import "../../../chunks/client.js";
import "socket.io-client";
import { t } from "../../../chunks/translations.js";
import { F as FILENAME } from "../../../chunks/constants.js";
import "../../../chunks/settings.js";
import "../../../chunks/dialogs.js";
import { r as randomShortCode, c as createSecretKeyString, a as encryptStringWithKey } from "../../../chunks/crypto.js";
import { M as Mascot } from "../../../chunks/Mascot.js";
import { A as ActionButton } from "../../../chunks/ActionButton.js";
import { B as BulletExplain } from "../../../chunks/BulletExplain.js";
import { M as Messages } from "../../../chunks/messages.js";
import { L as Lock } from "../../../chunks/lock.js";
import { F as Flame } from "../../../chunks/flame.js";
import { S as Send } from "../../../chunks/send.js";
import { C as Copy } from "../../../chunks/copy.js";
import { R as Refresh } from "../../../chunks/refresh.js";
import { p as push_element, a as pop_element } from "../../../chunks/Icon.js";
_page[FILENAME] = "src/routes/chat/+page.svelte";
function _page($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      let mood = "smile";
      let roomCode = "";
      let roomKey = "";
      let alias = `melon-${randomShortCode(4).toLowerCase()}`;
      let draft = "";
      let connected = false;
      let messages = [];
      let socket = null;
      const startNewRoom = async () => {
        roomCode = randomShortCode(8);
        roomKey = await createSecretKeyString();
        messages = [];
      };
      onDestroy(() => {
      });
      const sendMessage = async () => {
        const text = draft.trim();
        if (!text || !roomCode || !roomKey) return;
        draft = "";
        const msgId = randomShortCode(8);
        messages = [
          ...messages,
          {
            id: msgId,
            sender: alias,
            text,
            timestamp: Date.now(),
            self: true
          }
        ];
        try {
          const enc = await encryptStringWithKey(text, roomKey);
          socket?.emit("chat-msg", {
            room: roomCode,
            id: msgId,
            sender: alias,
            text: enc.ciphertext,
            encrypted: true,
            iv: enc.iv
          });
        } catch {
          mood = "error";
        }
      };
      const copyInviteLink = async () => {
        return;
      };
      const nukeRoom = () => {
        messages = [];
        mood = "fast";
      };
      head("23dtxz", $$renderer2, ($$renderer3) => {
        $$renderer3.push(`<meta property="og:title"${attr("content", `${stringify(store_get($$store_subs ??= {}, "$t", t)("tabs.chat"))} ~ ${stringify(store_get($$store_subs ??= {}, "$t", t)("general.w8n"))}`)}/>`);
        push_element($$renderer3, "meta", 160, 4);
        pop_element();
        $$renderer3.title(($$renderer4) => {
          $$renderer4.push(`<title>${escape_html(store_get($$store_subs ??= {}, "$t", t)("tabs.chat"))} ~ ${escape_html(store_get($$store_subs ??= {}, "$t", t)("general.w8n"))}</title>`);
        });
      });
      $$renderer2.push(`<div id="chat-page-container" class="center-column-container svelte-23dtxz">`);
      push_element($$renderer2, "div", 166, 0);
      $$renderer2.push(`<main id="chat-main-content" tabindex="-1" data-first-focus="" class="svelte-23dtxz">`);
      push_element($$renderer2, "main", 167, 4);
      Mascot($$renderer2, { mood });
      $$renderer2.push(`<!----> <div class="chat-shell svelte-23dtxz">`);
      push_element($$renderer2, "div", 170, 8);
      $$renderer2.push(`<div class="room-bar svelte-23dtxz">`);
      push_element($$renderer2, "div", 171, 12);
      $$renderer2.push(`<div class="room-badge svelte-23dtxz">`);
      push_element($$renderer2, "div", 172, 16);
      $$renderer2.push(`<span${attr_class("dot svelte-23dtxz", void 0, { "online": connected })}>`);
      push_element($$renderer2, "span", 173, 20);
      $$renderer2.push(`</span>`);
      pop_element();
      $$renderer2.push(` <span>`);
      push_element($$renderer2, "span", 174, 20);
      $$renderer2.push(`room: ${escape_html(roomCode || "---")}</span>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(` <div class="room-actions svelte-23dtxz">`);
      push_element($$renderer2, "div", 176, 16);
      ActionButton($$renderer2, {
        id: "copy-room",
        click: copyInviteLink,
        children: prevent_snippet_stringification(($$renderer3) => {
          Copy($$renderer3, {});
          $$renderer3.push(`<!----> <span>`);
          push_element($$renderer3, "span", 179, 24);
          $$renderer3.push(`invite link</span>`);
          pop_element();
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----> `);
      ActionButton($$renderer2, {
        id: "new-room",
        click: startNewRoom,
        children: prevent_snippet_stringification(($$renderer3) => {
          Refresh($$renderer3, {});
          $$renderer3.push(`<!----> <span>`);
          push_element($$renderer3, "span", 183, 24);
          $$renderer3.push(`new room</span>`);
          pop_element();
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----> `);
      ActionButton($$renderer2, {
        id: "nuke-room",
        click: nukeRoom,
        children: prevent_snippet_stringification(($$renderer3) => {
          Flame($$renderer3, {});
          $$renderer3.push(`<!----> <span>`);
          push_element($$renderer3, "span", 187, 24);
          $$renderer3.push(`wipe</span>`);
          pop_element();
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----></div>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(` <div class="message-list svelte-23dtxz" aria-live="polite">`);
      push_element($$renderer2, "div", 192, 12);
      if (messages.length === 0) {
        $$renderer2.push(`<!--[0--><div class="empty-hint subtext">`);
        push_element($$renderer2, "div", 194, 20);
        $$renderer2.push(`share the invite link to start chatting. messages are
                        encrypted in your browser with the room key in the url
                        hash.</div>`);
        pop_element();
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> <!--[-->`);
      const each_array = ensure_array_like(messages);
      for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
        let msg = each_array[$$index];
        $$renderer2.push(`<div${attr_class("message-row svelte-23dtxz", void 0, { "self": msg.self })}>`);
        push_element($$renderer2, "div", 201, 20);
        $$renderer2.push(`<span class="sender svelte-23dtxz">`);
        push_element($$renderer2, "span", 202, 24);
        $$renderer2.push(`${escape_html(msg.sender)}:</span>`);
        pop_element();
        $$renderer2.push(` <span class="body svelte-23dtxz">`);
        push_element($$renderer2, "span", 203, 24);
        $$renderer2.push(`${escape_html(msg.text)}</span>`);
        pop_element();
        $$renderer2.push(`</div>`);
        pop_element();
      }
      $$renderer2.push(`<!--]--></div>`);
      pop_element();
      $$renderer2.push(` <div class="composer-row svelte-23dtxz">`);
      push_element($$renderer2, "div", 208, 12);
      $$renderer2.push(`<input class="chat-input svelte-23dtxz"${attr("value", draft)} placeholder="write a message..." maxlength="2000"/>`);
      push_element($$renderer2, "input", 209, 16);
      pop_element();
      $$renderer2.push(` `);
      ActionButton($$renderer2, {
        id: "send-chat",
        click: sendMessage,
        children: prevent_snippet_stringification(($$renderer3) => {
          Send($$renderer3, {});
          $$renderer3.push(`<!----> <span>`);
          push_element($$renderer3, "span", 220, 20);
          $$renderer3.push(`send</span>`);
          pop_element();
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----></div>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(` <div class="explainer svelte-23dtxz">`);
      push_element($$renderer2, "div", 225, 8);
      BulletExplain($$renderer2, {
        title: store_get($$store_subs ??= {}, "$t", t)("chat.bullet.purpose.title"),
        description: store_get($$store_subs ??= {}, "$t", t)("chat.bullet.purpose.description"),
        icon: Messages
      });
      $$renderer2.push(`<!----> `);
      BulletExplain($$renderer2, {
        title: store_get($$store_subs ??= {}, "$t", t)("chat.bullet.ephemeral.title"),
        description: store_get($$store_subs ??= {}, "$t", t)("chat.bullet.ephemeral.description"),
        icon: Flame
      });
      $$renderer2.push(`<!----> `);
      BulletExplain($$renderer2, {
        title: store_get($$store_subs ??= {}, "$t", t)("chat.bullet.privacy.title"),
        description: store_get($$store_subs ??= {}, "$t", t)("chat.bullet.privacy.description"),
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
