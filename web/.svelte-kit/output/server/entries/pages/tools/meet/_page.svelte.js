import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification, h as slot, s as store_get, u as unsubscribe_stores, e as escape_html, a as attr } from "../../../../chunks/index2.js";
import { o as onDestroy } from "../../../../chunks/index-server.js";
import "socket.io-client";
import { t } from "../../../../chunks/translations.js";
import { F as FILENAME } from "../../../../chunks/constants.js";
import "../../../../chunks/settings.js";
import { r as randomShortCode } from "../../../../chunks/crypto.js";
import { S as SettingsCategory } from "../../../../chunks/SettingsCategory.js";
import { A as ActionButton } from "../../../../chunks/ActionButton.js";
import { V as Video } from "../../../../chunks/video.js";
import { M as Microphone } from "../../../../chunks/microphone.js";
import { C as Copy } from "../../../../chunks/copy.js";
import { I as Icon, p as push_element, a as pop_element } from "../../../../chunks/Icon.js";
Player_stop[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/player-stop.svelte";
function Player_stop($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        [
          "path",
          {
            "d": "M5 5m0 2a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2z"
          }
        ]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "player-stop" },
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
    Player_stop
  );
}
Player_stop.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
_page[FILENAME] = "src/routes/tools/meet/+page.svelte";
function _page($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      let roomCode = randomShortCode(8);
      let active = false;
      let statusText = "ready to start local camera & microphone";
      let peer = null;
      let socket = null;
      const cleanup = () => {
        peer?.close();
        peer = null;
        socket?.disconnect();
        socket = null;
        active = false;
        statusText = "call ended";
      };
      const startMeet = async () => {
        return;
      };
      const toggleMic = () => {
        return;
      };
      const toggleCam = () => {
        return;
      };
      const copyRoom = async () => {
        return;
      };
      onDestroy(() => {
        cleanup();
      });
      SettingsCategory($$renderer2, {
        sectionId: "meet",
        title: store_get($$store_subs ??= {}, "$t", t)("tools.page.meet"),
        children: prevent_snippet_stringification(($$renderer3) => {
          $$renderer3.push(`<div class="subtext">`);
          push_element($$renderer3, "div", 157, 4);
          $$renderer3.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("tools.meet.description"))}</div>`);
          pop_element();
          $$renderer3.push(` <div class="meet-stack svelte-riq548">`);
          push_element($$renderer3, "div", 159, 4);
          $$renderer3.push(`<div class="room-controls svelte-riq548">`);
          push_element($$renderer3, "div", 160, 8);
          $$renderer3.push(`<input class="room-input svelte-riq548"${attr("value", roomCode)} placeholder="room code"${attr("disabled", active, true)} maxlength="24"/>`);
          push_element($$renderer3, "input", 161, 12);
          pop_element();
          $$renderer3.push(` `);
          ActionButton($$renderer3, {
            id: "copy-meet-code",
            click: copyRoom,
            children: prevent_snippet_stringification(($$renderer4) => {
              Copy($$renderer4, {});
              $$renderer4.push(`<!----> <span>`);
              push_element($$renderer4, "span", 170, 16);
              $$renderer4.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("button.copy"))} code</span>`);
              pop_element();
            }),
            $$slots: { default: true }
          });
          $$renderer3.push(`<!----> `);
          if (!active) {
            $$renderer3.push("<!--[0-->");
            ActionButton($$renderer3, {
              id: "start-meet",
              click: startMeet,
              children: prevent_snippet_stringification(($$renderer4) => {
                Video($$renderer4, {});
                $$renderer4.push(`<!----> <span>`);
                push_element($$renderer4, "span", 175, 20);
                $$renderer4.push(`join room</span>`);
                pop_element();
              }),
              $$slots: { default: true }
            });
          } else {
            $$renderer3.push("<!--[-1-->");
            ActionButton($$renderer3, {
              id: "mute-mic",
              click: toggleMic,
              children: prevent_snippet_stringification(($$renderer4) => {
                Microphone($$renderer4, {});
                $$renderer4.push(`<!----> <span>`);
                push_element($$renderer4, "span", 180, 20);
                $$renderer4.push(`${escape_html("mute")}</span>`);
                pop_element();
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> `);
            ActionButton($$renderer3, {
              id: "toggle-cam",
              click: toggleCam,
              children: prevent_snippet_stringification(($$renderer4) => {
                Video($$renderer4, {});
                $$renderer4.push(`<!----> <span>`);
                push_element($$renderer4, "span", 184, 20);
                $$renderer4.push(`${escape_html("hide cam")}</span>`);
                pop_element();
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!----> `);
            ActionButton($$renderer3, {
              id: "stop-meet",
              click: cleanup,
              children: prevent_snippet_stringification(($$renderer4) => {
                Player_stop($$renderer4, {});
                $$renderer4.push(`<!----> <span>`);
                push_element($$renderer4, "span", 188, 20);
                $$renderer4.push(`leave</span>`);
                pop_element();
              }),
              $$slots: { default: true }
            });
            $$renderer3.push(`<!---->`);
          }
          $$renderer3.push(`<!--]--></div>`);
          pop_element();
          $$renderer3.push(` <div class="subtext">`);
          push_element($$renderer3, "div", 193, 8);
          $$renderer3.push(`${escape_html(statusText)}</div>`);
          pop_element();
          $$renderer3.push(` <div class="video-grid svelte-riq548">`);
          push_element($$renderer3, "div", 195, 8);
          $$renderer3.push(`<video class="video-tile svelte-riq548" autoplay="" muted="" playsinline="">`);
          push_element($$renderer3, "video", 196, 12);
          $$renderer3.push(`</video>`);
          pop_element();
          $$renderer3.push(` <video class="video-tile svelte-riq548" autoplay="" playsinline="">`);
          push_element($$renderer3, "video", 203, 12);
          $$renderer3.push(`</video>`);
          pop_element();
          $$renderer3.push(`</div>`);
          pop_element();
          $$renderer3.push(`</div>`);
          pop_element();
        }),
        $$slots: { default: true }
      });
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
