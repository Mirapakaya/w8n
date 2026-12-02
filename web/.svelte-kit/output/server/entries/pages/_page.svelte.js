import { a as attr, s as store_get, u as unsubscribe_stores, d as bind_props, e as escape_html, c as attr_class, p as prevent_snippet_stringification, k as derived, m as store_set, n as head } from "../../chunks/index2.js";
import { t } from "../../chunks/translations.js";
import { b as browser } from "../../chunks/false.js";
import { s as settings } from "../../chunks/settings.js";
import { w as writable } from "../../chunks/index.js";
import { d as dialogs, c as createDialog } from "../../chunks/dialogs.js";
import { c as createSecretKeyString, e as encryptBytesWithKey, a as encryptStringWithKey, d as decryptBytesWithKey, b as decryptStringWithKey } from "../../chunks/crypto.js";
import { u as uploadEncryptedShareFiles, s as shortenUrl, c as createGhostNote, e as expiryToHours, g as getShareMeta, d as downloadShareBytes, r as readGhostNote } from "../../chunks/api.js";
import { o as onDestroy, t as tick } from "../../chunks/index-server.js";
import "../../chunks/client.js";
import { F as FILENAME } from "../../chunks/constants.js";
import { X, L as Loader_2 } from "../../chunks/loader-2.js";
import { p as push_element, a as pop_element } from "../../chunks/Icon.js";
import { f as fallback } from "../../chunks/utils2.js";
import { S as Switcher } from "../../chunks/Switcher.js";
import { L as Link } from "../../chunks/link.js";
import { A as ActionButton } from "../../chunks/ActionButton.js";
import { S as SettingsButton } from "../../chunks/SettingsButton.js";
import { F as Flame } from "../../chunks/flame.js";
import { U as Upload, D as DropReceiver } from "../../chunks/DropReceiver.js";
import { M as Mascot } from "../../chunks/Mascot.js";
const link = writable("");
const downloadButtonState = writable("idle");
const allowedLinkTypes = /* @__PURE__ */ new Set(["text/plain", "text/uri-list"]);
const pasteLinkFromClipboard = async () => {
  const clipboard = await navigator.clipboard.read();
  if (clipboard?.length) {
    const clipboardItem = clipboard[0];
    for (const type of clipboardItem.types) {
      if (allowedLinkTypes.has(type)) {
        const blob = await clipboardItem.getType(type);
        const blobText = await blob.text();
        return blobText;
      }
    }
  }
};
ClearButton[FILENAME] = "src/components/save/buttons/ClearButton.svelte";
function ClearButton($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      let click = $$props["click"];
      $$renderer2.push(`<button id="clear-button" class="button svelte-1t798fv"${attr("aria-label", store_get($$store_subs ??= {}, "$t", t)("a11y.save.clear_input"))}>`);
      push_element($$renderer2, "button", 9, 0);
      X($$renderer2, {});
      $$renderer2.push(`<!----></button>`);
      pop_element();
      if ($$store_subs) unsubscribe_stores($$store_subs);
      bind_props($$props, { click });
    },
    ClearButton
  );
}
ClearButton.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
DownloadButton[FILENAME] = "src/components/save/buttons/DownloadButton.svelte";
function DownloadButton($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      let buttonText, buttonAltText;
      let url = $$props["url"];
      let disabled = fallback($$props["disabled"], false);
      let loading = fallback($$props["loading"], false);
      let onSubmit = fallback($$props["onSubmit"], void 0);
      const unsubscribe = downloadButtonState.subscribe((state) => {
        disabled = state !== "idle";
        loading = state === "think" || state === "check";
        buttonText = {
          idle: ">>",
          think: "...",
          check: "..?",
          done: ">>>",
          error: "!!"
        }[state];
        buttonAltText = store_get($$store_subs ??= {}, "$t", t)({
          idle: "a11y.save.download",
          think: "a11y.save.download.think",
          check: "a11y.save.download.check",
          done: "a11y.save.download.done",
          error: "a11y.save.download.error"
        }[state]);
        const final = ["done", "error"];
        if (final.includes(state)) {
          setTimeout(() => downloadButtonState.set("idle"), 1500);
        }
      });
      onDestroy(() => unsubscribe());
      buttonText = ">>";
      buttonAltText = store_get($$store_subs ??= {}, "$t", t)("a11y.save.download");
      $$renderer2.push(`<button id="download-button"${attr("disabled", disabled, true)}${attr("aria-label", buttonAltText)} class="svelte-pnncfo">`);
      push_element($$renderer2, "button", 37, 0);
      $$renderer2.push(`<span id="download-state" class="svelte-pnncfo">`);
      push_element($$renderer2, "span", 46, 4);
      $$renderer2.push(`${escape_html(buttonText)}</span>`);
      pop_element();
      $$renderer2.push(`</button>`);
      pop_element();
      if ($$store_subs) unsubscribe_stores($$store_subs);
      bind_props($$props, { url, disabled, loading, onSubmit });
    },
    DownloadButton
  );
}
DownloadButton.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
OmniboxIcon[FILENAME] = "src/components/save/OmniboxIcon.svelte";
function OmniboxIcon($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let { loading } = $$props;
      let animated = false;
      $$renderer2.push(`<div id="input-icons"${attr_class("svelte-1qx0atz", void 0, { "loading": loading })}>`);
      push_element($$renderer2, "div", 29, 0);
      $$renderer2.push(`<div${attr_class("input-icon spinner-icon svelte-1qx0atz", void 0, { "animated": animated })}>`);
      push_element($$renderer2, "div", 30, 4);
      Loader_2($$renderer2, {});
      $$renderer2.push(`<!----></div>`);
      pop_element();
      $$renderer2.push(` <div class="input-icon link-icon svelte-1qx0atz">`);
      push_element($$renderer2, "div", 38, 4);
      Link($$renderer2, {});
      $$renderer2.push(`<!----></div>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
    },
    OmniboxIcon
  );
}
OmniboxIcon.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Clipboard[FILENAME] = "src/components/icons/Clipboard.svelte";
function Clipboard($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      $$renderer2.push(`<svg width="24" height="24" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">`);
      push_element($$renderer2, "svg", 2, 0);
      $$renderer2.push(`<path d="M25.5 2H6.5C5.67157 2 5 2.67157 5 3.5V27.5C5 28.3284 5.67157 29 6.5 29H16.4244C16.795 29 17.1524 28.8628 17.4278 28.6149L26.5034 20.4469C26.8195 20.1624 27 19.7572 27 19.332V3.5C27 2.67157 26.3284 2 25.5 2Z" fill="#DA882F">`);
      push_element($$renderer2, "path", 3, 4);
      $$renderer2.push(`</path>`);
      pop_element();
      $$renderer2.push(`<rect x="7" y="4" width="18" height="23" rx="1" fill="#F5F5F5">`);
      push_element($$renderer2, "rect", 4, 4);
      $$renderer2.push(`</rect>`);
      pop_element();
      $$renderer2.push(`<path d="M18 3C18 1.89543 17.1046 1 16 1C14.8954 1 14 1.89543 14 3H13C11.8954 3 11 3.89543 11 5V6.5C11 6.77614 11.2239 7 11.5 7H20.5C20.7761 7 21 6.77614 21 6.5V5C21 3.89543 20.1046 3 19 3H18ZM17 3C17 3.55228 16.5523 4 16 4C15.4477 4 15 3.55228 15 3C15 2.44772 15.4477 2 16 2C16.5523 2 17 2.44772 17 3Z" fill="#8F8F8F">`);
      push_element($$renderer2, "path", 5, 4);
      $$renderer2.push(`</path>`);
      pop_element();
      $$renderer2.push(`<path d="M28 11C28.5523 11 29 11.4477 29 12V26L28.5 26.5L24 31H14C13.4477 31 13 30.5523 13 30V12C13 11.4477 13.4477 11 14 11H28Z" fill="#D9D9D9">`);
      push_element($$renderer2, "path", 6, 4);
      $$renderer2.push(`</path>`);
      pop_element();
      $$renderer2.push(`<path d="M29 26H24.846C24.3788 26 24 26.3788 24 26.846V31C24.0914 30.9584 24.1755 30.9005 24.2478 30.8282L28.8282 26.2478C28.9005 26.1755 28.9584 26.0914 29 26Z" fill="#BDBDBD">`);
      push_element($$renderer2, "path", 7, 4);
      $$renderer2.push(`</path>`);
      pop_element();
      $$renderer2.push(`<path d="M15 15.5C15 15.2239 15.1919 15 15.4286 15H26.5714C26.8081 15 27 15.2239 27 15.5C27 15.7761 26.8081 16 26.5714 16H15.4286C15.1919 16 15 15.7761 15 15.5Z" fill="#8F8F8F">`);
      push_element($$renderer2, "path", 8, 4);
      $$renderer2.push(`</path>`);
      pop_element();
      $$renderer2.push(`<path d="M15 18.5C15 18.2239 15.1919 18 15.4286 18H26.5714C26.8081 18 27 18.2239 27 18.5C27 18.7761 26.8081 19 26.5714 19H15.4286C15.1919 19 15 18.7761 15 18.5Z" fill="#8F8F8F">`);
      push_element($$renderer2, "path", 9, 4);
      $$renderer2.push(`</path>`);
      pop_element();
      $$renderer2.push(`<path d="M15.4286 21C15.1919 21 15 21.2239 15 21.5C15 21.7761 15.1919 22 15.4286 22H26.5714C26.8081 22 27 21.7761 27 21.5C27 21.2239 26.8081 21 26.5714 21H15.4286Z" fill="#8F8F8F">`);
      push_element($$renderer2, "path", 10, 4);
      $$renderer2.push(`</path>`);
      pop_element();
      $$renderer2.push(`<path d="M15 24.5C15 24.2239 15.199 24 15.4444 24H22.5556C22.801 24 23 24.2239 23 24.5C23 24.7761 22.801 25 22.5556 25H15.4444C15.199 25 15 24.7761 15 24.5Z" fill="#8F8F8F">`);
      push_element($$renderer2, "path", 11, 4);
      $$renderer2.push(`</path>`);
      pop_element();
      $$renderer2.push(`</svg>`);
      pop_element();
    },
    Clipboard
  );
}
Clipboard.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Omnibox[FILENAME] = "src/components/save/Omnibox.svelte";
function Omnibox($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      let { onSubmit = (_input) => {
      }, onPickFile = () => {
      } } = $$props;
      let isFocused = false;
      let isDisabled = false;
      let isLoading = false;
      let downloadable = derived(() => (store_get($$store_subs ??= {}, "$link", link) || "").trim().length > 0);
      let clearVisible = derived(() => Boolean(store_get($$store_subs ??= {}, "$link", link) && !isLoading));
      const pasteClipboard = async () => {
        if (store_get($$store_subs ??= {}, "$dialogs", dialogs).length > 0 || isDisabled || isLoading) {
          return;
        }
        const pastedData = await pasteLinkFromClipboard();
        if (!pastedData) return;
        store_set(link, pastedData.trim());
        await tick();
        onSubmit(store_get($$store_subs ??= {}, "$link", link));
      };
      let $$settled = true;
      let $$inner_renderer;
      function $$render_inner($$renderer3) {
        $$renderer3.push(`<div id="omnibox" class="svelte-1xipo2g">`);
        push_element($$renderer3, "div", 106, 0);
        $$renderer3.push(`<div id="input-container"${attr_class("svelte-1xipo2g", void 0, {
          "focused": isFocused,
          "downloadable": downloadable(),
          "clear-visible": clearVisible()
        })}>`);
        push_element($$renderer3, "div", 107, 4);
        OmniboxIcon($$renderer3, { loading: isLoading });
        $$renderer3.push(`<!----> <input id="link-area"${attr("value", store_get($$store_subs ??= {}, "$link", link))} spellcheck="false" autocomplete="off" autocapitalize="off" maxlength="4096"${attr("placeholder", store_get($$store_subs ??= {}, "$t", t)("save.input.placeholder"))}${attr("aria-label", store_get($$store_subs ??= {}, "$t", t)("a11y.save.link_area"))} data-form-type="other"${attr("disabled", isDisabled, true)} class="svelte-1xipo2g"/>`);
        push_element($$renderer3, "input", 115, 8);
        pop_element();
        $$renderer3.push(` `);
        ClearButton($$renderer3, { click: () => store_set(link, "") });
        $$renderer3.push(`<!----> `);
        DownloadButton($$renderer3, {
          url: store_get($$store_subs ??= {}, "$link", link),
          onSubmit,
          get disabled() {
            return isDisabled;
          },
          set disabled($$value) {
            isDisabled = $$value;
            $$settled = false;
          },
          get loading() {
            return isLoading;
          },
          set loading($$value) {
            isLoading = $$value;
            $$settled = false;
          }
        });
        $$renderer3.push(`<!----></div>`);
        pop_element();
        $$renderer3.push(` <div id="action-container" class="svelte-1xipo2g">`);
        push_element($$renderer3, "div", 141, 4);
        Switcher($$renderer3, {
          children: prevent_snippet_stringification(($$renderer4) => {
            SettingsButton($$renderer4, {
              settingContext: "save",
              settingId: "defaultExpiry",
              settingValue: "1h",
              children: prevent_snippet_stringification(($$renderer5) => {
                $$renderer5.push(`<!---->${escape_html(store_get($$store_subs ??= {}, "$t", t)("save.expiry.1h"))}`);
              }),
              $$slots: { default: true }
            });
            $$renderer4.push(`<!----> `);
            SettingsButton($$renderer4, {
              settingContext: "save",
              settingId: "defaultExpiry",
              settingValue: "1d",
              children: prevent_snippet_stringification(($$renderer5) => {
                $$renderer5.push(`<!---->${escape_html(store_get($$store_subs ??= {}, "$t", t)("save.expiry.1d"))}`);
              }),
              $$slots: { default: true }
            });
            $$renderer4.push(`<!----> `);
            SettingsButton($$renderer4, {
              settingContext: "save",
              settingId: "defaultExpiry",
              settingValue: "4d",
              children: prevent_snippet_stringification(($$renderer5) => {
                $$renderer5.push(`<!---->${escape_html(store_get($$store_subs ??= {}, "$t", t)("save.expiry.4d"))}`);
              }),
              $$slots: { default: true }
            });
            $$renderer4.push(`<!----> `);
            SettingsButton($$renderer4, {
              settingContext: "save",
              settingId: "defaultExpiry",
              settingValue: "7d",
              children: prevent_snippet_stringification(($$renderer5) => {
                $$renderer5.push(`<!---->${escape_html(store_get($$store_subs ??= {}, "$t", t)("save.expiry.7d"))}`);
              }),
              $$slots: { default: true }
            });
            $$renderer4.push(`<!---->`);
          }),
          $$slots: { default: true }
        });
        $$renderer3.push(`<!----> <div class="right-actions svelte-1xipo2g">`);
        push_element($$renderer3, "div", 173, 8);
        Switcher($$renderer3, {
          children: prevent_snippet_stringification(($$renderer4) => {
            $$renderer4.push(`<button id="burn-button"${attr_class("button", void 0, {
              "active": store_get($$store_subs ??= {}, "$settings", settings).save.burnAfterReading
            })}${attr("aria-pressed", store_get($$store_subs ??= {}, "$settings", settings).save.burnAfterReading)}>`);
            push_element($$renderer4, "button", 175, 16);
            Flame($$renderer4, {});
            $$renderer4.push(`<!----> ${escape_html(store_get($$store_subs ??= {}, "$t", t)("save.burn"))}</button>`);
            pop_element();
          }),
          $$slots: { default: true }
        });
        $$renderer3.push(`<!----> `);
        ActionButton($$renderer3, {
          id: "pick-file",
          click: onPickFile,
          children: prevent_snippet_stringification(($$renderer4) => {
            Upload($$renderer4, {});
            $$renderer4.push(`<!----> <span>`);
            push_element($$renderer4, "span", 189, 16);
            $$renderer4.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("save.file"))}</span>`);
            pop_element();
          }),
          $$slots: { default: true }
        });
        $$renderer3.push(`<!----> `);
        ActionButton($$renderer3, {
          id: "paste",
          click: pasteClipboard,
          children: prevent_snippet_stringification(($$renderer4) => {
            Clipboard($$renderer4);
            $$renderer4.push(`<!----> <span id="paste-desktop-text" class="svelte-1xipo2g">`);
            push_element($$renderer4, "span", 194, 16);
            $$renderer4.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("save.paste"))}</span>`);
            pop_element();
            $$renderer4.push(` <span id="paste-mobile-text" class="svelte-1xipo2g">`);
            push_element($$renderer4, "span", 195, 16);
            $$renderer4.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("save.paste.long"))}</span>`);
            pop_element();
          }),
          $$slots: { default: true }
        });
        $$renderer3.push(`<!----></div>`);
        pop_element();
        $$renderer3.push(`</div>`);
        pop_element();
        $$renderer3.push(`</div>`);
        pop_element();
      }
      do {
        $$settled = true;
        $$inner_renderer = $$renderer2.copy();
        $$render_inner($$inner_renderer);
      } while (!$$settled);
      $$renderer2.subsume($$inner_renderer);
      if ($$store_subs) unsubscribe_stores($$store_subs);
    },
    Omnibox
  );
}
Omnibox.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
_page[FILENAME] = "src/routes/+page.svelte";
function _page($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      let mood = "smile";
      let dropFiles = void 0;
      let draggedOver = false;
      const showErrorDialog = (message) => {
        mood = "error";
        createDialog({
          id: "share-error",
          type: "small",
          mascot: "error",
          bodyText: message,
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
      const uploadFilesList = async (fileList) => {
        const items = Array.from(fileList);
        if (items.length === 0) return;
        mood = "think";
        try {
          const secretKey = await createSecretKeyString();
          const fileFile = items[0];
          const rawBuf = new Uint8Array(await fileFile.arrayBuffer());
          const enc = await encryptBytesWithKey(rawBuf, secretKey);
          const cipherBlob = new Blob([enc.ciphertextBytes], { type: fileFile.type || "application/octet-stream" });
          const res = await uploadEncryptedShareFiles({
            files: [{ blob: cipherBlob, name: fileFile.name }],
            encrypted: true,
            iv: enc.iv
          });
          const origin = browser ? window.location.origin : "https://w8n.pw";
          const shareUrl = `${origin}/#share=${res.code}.${secretKey}`;
          mood = "done";
          createDialog({
            id: `share-ready-${res.code}`,
            type: "saving",
            url: shareUrl,
            bodyText: `${res.fileName} (${res.code})`
          });
        } catch (err) {
          showErrorDialog(err instanceof Error ? err.message : store_get($$store_subs ??= {}, "$t", t)("error.general"));
        }
      };
      const handleDropFiles = () => {
        if (dropFiles && dropFiles.length > 0) {
          uploadFilesList(dropFiles);
        }
      };
      const handlePickFileClick = () => {
      };
      const unlockShareToken = async (code, secretKey) => {
        mood = "think";
        try {
          const meta = await getShareMeta(code);
          const rawBytes = await downloadShareBytes(code);
          let outBytes = rawBytes;
          if (meta.encrypted && meta.iv) {
            if (!secretKey) {
              throw new Error("missing decryption key in share link (expected CODE.KEY)");
            }
            outBytes = await decryptBytesWithKey(rawBytes, meta.iv, secretKey);
          }
          const decryptedFile = new File([outBytes], meta.fileName || `w8n_${code}`, { type: meta.mimeType || "application/octet-stream" });
          mood = "done";
          store_set(link, "");
          createDialog({
            id: `share-download-${code}`,
            type: "saving",
            file: decryptedFile,
            bodyText: `${meta.fileName} (${Math.max(1, Math.round(outBytes.byteLength / 1024))} KB)`
          });
        } catch (err) {
          showErrorDialog(err instanceof Error ? err.message : store_get($$store_subs ??= {}, "$t", t)("error.general"));
        }
      };
      const unlockNoteToken = async (code, secretKey) => {
        mood = "think";
        try {
          const note = await readGhostNote(code);
          const plain = await decryptStringWithKey(note.ciphertext, note.iv, secretKey);
          mood = "done";
          store_set(link, "");
          createDialog({
            id: `note-read-${code}`,
            type: "small",
            mascot: "done",
            title: `note ${code}`,
            bodyText: plain,
            bodySubText: note.burned ? "this note has been burned from the server" : `${note.readsLeft} reads remaining`,
            buttons: [
              {
                text: store_get($$store_subs ??= {}, "$t", t)("button.copy"),
                main: false,
                action: async () => {
                  if (browser && navigator.clipboard) ;
                }
              },
              {
                text: store_get($$store_subs ??= {}, "$t", t)("button.done"),
                main: true,
                action: () => {
                }
              }
            ]
          });
        } catch (err) {
          showErrorDialog(err instanceof Error ? err.message : store_get($$store_subs ??= {}, "$t", t)("error.general"));
        }
      };
      const handleOmniboxSubmit = async (rawInput) => {
        const input = (rawInput || "").trim();
        if (!input) return;
        const shareMatch = input.match(/(?:share=|share:)([A-Za-z0-9_-]{4,12})(?:\.([A-Za-z0-9_-]+))?/i);
        if (shareMatch) {
          await unlockShareToken(shareMatch[1], shareMatch[2]);
          return;
        }
        const noteMatch = input.match(/(?:note=|note:|\/notes#)([A-Za-z0-9_-]{6,12})\.([A-Za-z0-9_-]+)/i);
        if (noteMatch) {
          await unlockNoteToken(noteMatch[1], noteMatch[2]);
          return;
        }
        const dotTokenMatch = input.match(/^([A-Za-z0-9]{6,8})\.([A-Za-z0-9_-]{20,})$/);
        if (dotTokenMatch) {
          const codePart = dotTokenMatch[1];
          const keyPart = dotTokenMatch[2];
          if (codePart.length === 6) {
            await unlockShareToken(codePart, keyPart);
          } else {
            await unlockNoteToken(codePart, keyPart);
          }
          return;
        }
        if (/^[A-Za-z0-9]{6}$/.test(input)) {
          await unlockShareToken(input.toUpperCase());
          return;
        }
        if (/^https?:\/\/\S+$/i.test(input)) {
          mood = "think";
          try {
            const res = await shortenUrl(input);
            mood = "done";
            store_set(link, "");
            createDialog({
              id: `short-url-${res.slug}`,
              type: "saving",
              url: res.shortUrl,
              bodyText: `${res.slug} -> ${res.targetUrl}`
            });
          } catch (err) {
            showErrorDialog(err instanceof Error ? err.message : store_get($$store_subs ??= {}, "$t", t)("error.general"));
          }
          return;
        }
        mood = "think";
        try {
          const secretKey = await createSecretKeyString();
          const enc = await encryptStringWithKey(input, secretKey);
          const res = await createGhostNote({
            ciphertext: enc.ciphertext,
            iv: enc.iv,
            burnAfterRead: store_get($$store_subs ??= {}, "$settings", settings).save.burnAfterReading,
            ttlHours: expiryToHours(store_get($$store_subs ??= {}, "$settings", settings).save.defaultExpiry)
          });
          const origin = browser ? window.location.origin : "https://w8n.pw";
          const noteUrl = `${origin}/notes#${res.code}.${secretKey}`;
          mood = "done";
          store_set(link, "");
          createDialog({
            id: `note-created-${res.code}`,
            type: "saving",
            url: noteUrl,
            bodyText: `note code: ${res.code}.${secretKey}`
          });
        } catch (err) {
          showErrorDialog(err instanceof Error ? err.message : store_get($$store_subs ??= {}, "$t", t)("error.general"));
        }
      };
      let $$settled = true;
      let $$inner_renderer;
      function $$render_inner($$renderer3) {
        head("1uha8ag", $$renderer3, ($$renderer4) => {
          $$renderer4.push(`<meta property="og:title"${attr("content", store_get($$store_subs ??= {}, "$t", t)("general.w8n"))}/>`);
          push_element($$renderer4, "meta", 227, 4);
          pop_element();
          $$renderer4.title(($$renderer5) => {
            $$renderer5.push(`<title>${escape_html(store_get($$store_subs ??= {}, "$t", t)("general.w8n"))}</title>`);
          });
        });
        $$renderer3.push(`<input type="file" class="hidden-file-picker svelte-1uha8ag" aria-hidden="true" tabindex="-1"/>`);
        push_element($$renderer3, "input", 230, 0);
        pop_element();
        $$renderer3.push(` `);
        DropReceiver($$renderer3, {
          id: "w8n-share-container",
          onDrop: handleDropFiles,
          get files() {
            return dropFiles;
          },
          set files($$value) {
            dropFiles = $$value;
            $$settled = false;
          },
          get draggedOver() {
            return draggedOver;
          },
          set draggedOver($$value) {
            draggedOver = $$value;
            $$settled = false;
          },
          children: prevent_snippet_stringification(($$renderer4) => {
            $$renderer4.push(`<main id="w8n-share" tabindex="-1" data-first-focus="" class="svelte-1uha8ag">`);
            push_element($$renderer4, "main", 245, 4);
            Mascot($$renderer4, { mood });
            $$renderer4.push(`<!----> `);
            Omnibox($$renderer4, {
              onSubmit: handleOmniboxSubmit,
              onPickFile: handlePickFileClick
            });
            $$renderer4.push(`<!----></main>`);
            pop_element();
            $$renderer4.push(` <div id="terms-note" class="svelte-1uha8ag">`);
            push_element($$renderer4, "div", 252, 4);
            $$renderer4.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("save.terms.note.agreement"))} <a href="/about/terms">`);
            push_element($$renderer4, "a", 254, 8);
            $$renderer4.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("save.terms.note.link"))}</a>`);
            pop_element();
            $$renderer4.push(`</div>`);
            pop_element();
          }),
          $$slots: { default: true }
        });
        $$renderer3.push(`<!---->`);
      }
      do {
        $$settled = true;
        $$inner_renderer = $$renderer2.copy();
        $$render_inner($$inner_renderer);
      } while (!$$settled);
      $$renderer2.subsume($$inner_renderer);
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
