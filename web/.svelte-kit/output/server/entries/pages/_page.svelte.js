import { a as attr, s as store_get, u as unsubscribe_stores, d as bind_props, e as escape_html, c as attr_class, b as stringify, h as slot, p as prevent_snippet_stringification, l as derived, n as store_set, k as ensure_array_like, i as head } from "../../chunks/index2.js";
import { t } from "../../chunks/translations.js";
import { v as variables, o as officialApiURL } from "../../chunks/env.js";
import { o as onDestroy, t as tick } from "../../chunks/index-server.js";
import "../../chunks/client.js";
import { c as createDialog, d as dialogs } from "../../chunks/dialogs.js";
import { g as get, w as writable } from "../../chunks/index.js";
import { d as cachedInfo, e as turnstileSolved, t as turnstileEnabled, L as Loader_2, f as hapticSwitch, P as Plus, b as PopoverContainer } from "../../chunks/loader-2.js";
import { s as settings, b as defaultSettings } from "../../chunks/settings.js";
import { d as downloadFile } from "../../chunks/download.js";
import { c as createSavePipeline } from "../../chunks/queue.js";
import { X } from "../../chunks/x.js";
import { p as push_element, a as pop_element } from "../../chunks/Icon.js";
import { F as FILENAME } from "../../chunks/constants.js";
import { f as fallback } from "../../chunks/utils2.js";
import "../../chunks/queue2.js";
import { S as Switcher, a as SettingsButton } from "../../chunks/SettingsButton.js";
import { L as Link } from "../../chunks/link.js";
import "clsx";
import { M as Meowbalt } from "../../chunks/Meowbalt.js";
import { S as Skeleton } from "../../chunks/Skeleton.js";
const currentApiURL = () => {
  const processingSettings = get(settings).processing;
  const customInstanceURL = processingSettings.customInstanceURL;
  if (processingSettings.enableCustomInstances && customInstanceURL.length > 0) {
    return new URL(customInstanceURL).origin;
  }
  return new URL(variables.DEFAULT_API).origin;
};
const request$1 = async () => {
  const apiEndpoint = `${currentApiURL()}/`;
  const response = await fetch(apiEndpoint, {
    redirect: "manual",
    signal: AbortSignal.timeout(1e4)
  }).then((r) => r.json()).catch((e) => {
    if (e?.message?.includes("timed out")) {
      return {
        status: "error",
        error: {
          code: "error.api.timed_out"
        }
      };
    }
  });
  return response;
};
const getServerInfo = async () => {
  const cache2 = get(cachedInfo);
  if (cache2 && cache2.origin === currentApiURL()) {
    return true;
  }
  const freshInfo = await request$1();
  if (!freshInfo || !("cobalt" in freshInfo)) {
    return false;
  }
  if (!("status" in freshInfo)) {
    cachedInfo.set({
      info: freshInfo,
      origin: currentApiURL()
    });
    return true;
  }
  return false;
};
const getResponse = () => {
  const turnstileElement = document.getElementById("turnstile-widget");
  if (turnstileElement) {
    return window?.turnstile?.getResponse(turnstileElement);
  }
  return null;
};
const reset = () => {
  const turnstileElement = document.getElementById("turnstile-widget");
  if (turnstileElement) {
    turnstileSolved.set(false);
    return window?.turnstile?.reset(turnstileElement);
  }
  return null;
};
const turnstile = {
  getResponse,
  reset
};
let cache;
const requestSession = async () => {
  const apiEndpoint = `${currentApiURL()}/session`;
  let requestHeaders = {};
  const turnstileResponse = turnstile.getResponse();
  if (turnstileResponse) {
    requestHeaders = {
      "cf-turnstile-response": turnstileResponse
    };
  }
  const response = await fetch(apiEndpoint, {
    method: "POST",
    redirect: "manual",
    signal: AbortSignal.timeout(1e4),
    headers: requestHeaders
  }).then((r) => r.json()).catch((e) => {
    if (e?.message?.includes("timed out")) {
      return {
        status: "error",
        error: {
          code: "error.api.timed_out"
        }
      };
    }
  });
  turnstile.reset();
  return response;
};
const getSession = async () => {
  const currentTime = () => Math.floor((/* @__PURE__ */ new Date()).getTime() / 1e3);
  if (cache?.token && cache?.exp - 2 > currentTime()) {
    return cache;
  }
  const newSession = await requestSession();
  if (!newSession) return {
    status: "error",
    error: {
      code: "error.api.unreachable"
    }
  };
  if (!("status" in newSession)) {
    newSession.exp = currentTime() + newSession.exp;
    cache = newSession;
  }
  return newSession;
};
const resetSession = () => cache = void 0;
const waitForTurnstile = async () => {
  return await new Promise((resolve, reject) => {
    const unsub = turnstileSolved.subscribe((solved) => {
      if (solved) {
        unsub();
        resolve(true);
      }
    });
    setTimeout(() => {
      unsub();
      reject(false);
    }, 15 * 1e3);
  });
};
const getAuthorization = async () => {
  const processing = get(settings).processing;
  if (processing.enableCustomApiKey && processing.customApiKey.length > 0) {
    return `Api-Key ${processing.customApiKey}`;
  }
  if (!get(turnstileEnabled)) {
    return;
  }
  if (!get(turnstileSolved)) {
    try {
      await waitForTurnstile();
    } catch {
      return {
        status: "error",
        error: {
          code: "error.captcha_too_long"
        }
      };
    }
  }
  const session = await getSession();
  if (session) {
    if ("error" in session) {
      if (session.error.code !== "error.api.auth.not_configured") {
        return session;
      }
    } else {
      return `Bearer ${session.token}`;
    }
  }
};
const request = async (requestBody, justRetried = false) => {
  await getServerInfo();
  const getCachedInfo = get(cachedInfo);
  if (!getCachedInfo) {
    return {
      status: "error",
      error: {
        code: "error.api.unreachable"
      }
    };
  }
  const api = currentApiURL();
  const authorization = await getAuthorization();
  if (authorization && typeof authorization !== "string") {
    return authorization;
  }
  let extraHeaders = {};
  if (authorization) {
    extraHeaders = {
      "Authorization": authorization
    };
  }
  const response = await fetch(api, {
    method: "POST",
    redirect: "manual",
    signal: AbortSignal.timeout(2e4),
    body: JSON.stringify(requestBody),
    headers: {
      "Accept": "application/json",
      "Content-Type": "application/json",
      ...extraHeaders
    }
  }).then((r) => r.json()).catch((e) => {
    if (e?.message?.includes("timed out")) {
      return {
        status: "error",
        error: {
          code: "error.api.timed_out"
        }
      };
    }
  });
  if (response?.status === "error" && response?.error.code === "error.api.auth.jwt.invalid" && !justRetried) {
    resetSession();
    await getAuthorization();
    return request(requestBody, true);
  }
  return response;
};
const probeCobaltTunnel = async (url) => {
  const request2 = await fetch(`${url}&p=1`).catch(() => {
  });
  if (request2?.status === 200) {
    return request2?.status;
  }
  return 0;
};
const API = {
  request,
  probeCobaltTunnel
};
function lazySettingGetter(settings2) {
  return (context, key) => {
    if (defaultSettings[context][key] !== settings2[context][key]) {
      return settings2[context][key];
    }
  };
}
const link = writable("");
const downloadButtonState = writable("idle");
const savingHandler = async ({ url, request: request2, oldTaskId }) => {
  downloadButtonState.set("think");
  const error = (errorText) => {
    return createDialog({
      id: "save-error",
      type: "small",
      meowbalt: "error",
      buttons: [
        {
          text: get(t)("button.gotit"),
          main: true,
          action: () => {
          }
        }
      ],
      bodyText: errorText
    });
  };
  const getSetting = lazySettingGetter(get(settings));
  if (!request2 && !url) return;
  const selectedRequest = request2 || {
    url,
    // not lazy cuz default depends on device capabilities
    localProcessing: get(settings).save.localProcessing,
    alwaysProxy: getSetting("save", "alwaysProxy"),
    downloadMode: getSetting("save", "downloadMode"),
    subtitleLang: getSetting("save", "subtitleLang"),
    filenameStyle: getSetting("save", "filenameStyle"),
    disableMetadata: getSetting("save", "disableMetadata"),
    audioFormat: getSetting("save", "audioFormat"),
    audioBitrate: getSetting("save", "audioBitrate"),
    tiktokFullAudio: getSetting("save", "tiktokFullAudio"),
    youtubeDubLang: getSetting("save", "youtubeDubLang"),
    youtubeBetterAudio: getSetting("save", "youtubeBetterAudio"),
    videoQuality: getSetting("save", "videoQuality"),
    youtubeVideoCodec: getSetting("save", "youtubeVideoCodec"),
    youtubeVideoContainer: getSetting("save", "youtubeVideoContainer"),
    youtubeHLS: variables.ENABLE_DEPRECATED_YOUTUBE_HLS ? getSetting("save", "youtubeHLS") : void 0,
    allowH265: getSetting("save", "allowH265"),
    convertGif: getSetting("save", "convertGif")
  };
  const response = await API.request(selectedRequest);
  if (!response) {
    downloadButtonState.set("error");
    return error(get(t)("error.api.unreachable"));
  }
  if (response.status === "error") {
    downloadButtonState.set("error");
    return error(
      get(t)(response.error.code, response?.error?.context)
    );
  }
  if (response.status === "redirect") {
    downloadButtonState.set("done");
    return downloadFile({
      url: response.url,
      urlType: "redirect"
    });
  }
  if (response.status === "tunnel") {
    downloadButtonState.set("check");
    const probeResult = await API.probeCobaltTunnel(response.url);
    if (probeResult === 200) {
      downloadButtonState.set("done");
      return downloadFile({
        url: response.url
      });
    } else {
      downloadButtonState.set("error");
      return error(get(t)("error.tunnel.probe"));
    }
  }
  if (response.status === "local-processing") {
    downloadButtonState.set("done");
    return createSavePipeline(response, selectedRequest, oldTaskId);
  }
  if (response.status === "picker") {
    downloadButtonState.set("done");
    const buttons = [
      {
        text: get(t)("button.done"),
        main: true,
        action: () => {
        }
      }
    ];
    if (response.audio) {
      const pickerAudio = response.audio;
      buttons.unshift({
        text: get(t)("button.download.audio"),
        main: false,
        action: () => {
          downloadFile({
            url: pickerAudio
          });
        }
      });
    }
    return createDialog({
      id: "download-picker",
      type: "picker",
      items: response.picker,
      buttons
    });
  }
  downloadButtonState.set("error");
  return error(get(t)("error.api.unknown_response"));
};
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
      push_element($$renderer2, "button", 8, 0);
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
      push_element($$renderer2, "button", 38, 0);
      $$renderer2.push(`<span id="download-state" class="svelte-pnncfo">`);
      push_element($$renderer2, "span", 47, 4);
      $$renderer2.push(`${escape_html(buttonText)}</span>`);
      pop_element();
      $$renderer2.push(`</button>`);
      pop_element();
      if ($$store_subs) unsubscribe_stores($$store_subs);
      bind_props($$props, { url, disabled, loading });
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
      push_element($$renderer2, "div", 28, 0);
      $$renderer2.push(`<div${attr_class("input-icon spinner-icon svelte-1qx0atz", void 0, { "animated": animated })}>`);
      push_element($$renderer2, "div", 29, 4);
      Loader_2($$renderer2, {});
      $$renderer2.push(`<!----></div>`);
      pop_element();
      $$renderer2.push(` <div class="input-icon link-icon svelte-1qx0atz">`);
      push_element($$renderer2, "div", 37, 4);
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
ActionButton[FILENAME] = "src/components/buttons/ActionButton.svelte";
function ActionButton($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      let id = $$props["id"];
      let click = fallback($$props["click"], () => {
        alert("no function assigned");
      });
      $$renderer2.push(`<button${attr("id", `button-${stringify(id)}`)} class="button">`);
      push_element($$renderer2, "button", 7, 0);
      $$renderer2.push(`<!--[-->`);
      slot($$renderer2, $$props, "default", {});
      $$renderer2.push(`<!--]--></button>`);
      pop_element();
      bind_props($$props, { id, click });
    },
    ActionButton
  );
}
ActionButton.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
CaptchaTooltip[FILENAME] = "src/components/save/CaptchaTooltip.svelte";
function CaptchaTooltip($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      let { visible } = $$props;
      $$renderer2.push(`<div${attr_class("tooltip-holder svelte-1xsxsvn", void 0, { "visible": visible })} aria-hidden="true">`);
      push_element($$renderer2, "div", 5, 0);
      $$renderer2.push(`<div class="tooltip-body svelte-1xsxsvn">`);
      push_element($$renderer2, "div", 6, 4);
      $$renderer2.push(`<div class="tooltip-content subtext svelte-1xsxsvn">`);
      push_element($$renderer2, "div", 7, 8);
      $$renderer2.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("save.tooltip.captcha"))}</div>`);
      pop_element();
      $$renderer2.push(` <div class="tooltip-pointer border svelte-1xsxsvn">`);
      push_element($$renderer2, "div", 10, 8);
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(` <div class="tooltip-pointer svelte-1xsxsvn">`);
      push_element($$renderer2, "div", 11, 8);
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      if ($$store_subs) unsubscribe_stores($$store_subs);
    },
    CaptchaTooltip
  );
}
CaptchaTooltip.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Mute[FILENAME] = "src/components/icons/Mute.svelte";
function Mute($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      $$renderer2.push(`<svg width="24" height="24" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">`);
      push_element($$renderer2, "svg", 1, 0);
      $$renderer2.push(`<path d="M7.80282 23H12.0122L13.0122 16L12.0122 9H7.80282C6.80707 9 6 9.84705 6 10.8921V21.1079C6 22.153 6.80707 23 7.80282 23ZM26 16.0232C26 17.7104 24.6322 19.0781 22.945 19.0781C21.2579 19.0781 19.8901 17.7104 19.8901 16.0232C19.8901 14.336 21.2579 12.9683 22.945 12.9683C24.6322 12.9683 26 14.336 26 16.0232Z" fill="#8C8C8C">`);
      push_element($$renderer2, "path", 2, 4);
      $$renderer2.push(`</path>`);
      pop_element();
      $$renderer2.push(`<path d="M20.6106 26.8309L11.9976 23.0011L11.9976 9.01942L20.0474 5.23153C21.1704 4.70349 23.0356 5.2552 23.0356 6.49651V25.3045C23.0356 26.5512 21.7343 27.3705 20.6106 26.8309Z" fill="#C8C8C8">`);
      push_element($$renderer2, "path", 3, 4);
      $$renderer2.push(`</path>`);
      pop_element();
      $$renderer2.push(`<path d="M24.9692 26.6519L5.1497 6.83167C4.68545 6.36742 4.68545 5.61418 5.1497 5.14994C5.61394 4.6857 6.36718 4.6857 6.83142 5.14994L26.6509 24.9694C27.1151 25.4337 27.1151 26.1869 26.6509 26.6511C26.1866 27.1161 25.4342 27.1161 24.9692 26.6519Z" fill="#F8312F">`);
      push_element($$renderer2, "path", 4, 4);
      $$renderer2.push(`</path>`);
      pop_element();
      $$renderer2.push(`</svg>`);
      pop_element();
    },
    Mute
  );
}
Mute.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Music[FILENAME] = "src/components/icons/Music.svelte";
function Music($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      $$renderer2.push(`<svg width="24" height="24" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">`);
      push_element($$renderer2, "svg", 1, 0);
      $$renderer2.push(`<path d="M14.3599 3.00421L8.21995 3.80421C7.89995 3.84421 7.65995 4.12421 7.65995 4.44421V12.0642C7.08995 11.8642 6.45995 11.7842 5.79995 11.8542C3.74995 12.0742 2.12995 13.7742 1.99995 15.8342C1.83995 18.3242 3.80995 20.3842 6.26995 20.3842C8.62995 20.3842 10.5499 18.4742 10.5499 16.1042C10.5499 16.0142 10.5499 15.9242 10.5399 15.8342V8.00421C10.5399 7.72421 10.7499 7.48421 11.0299 7.44421L14.4899 6.99421C14.7499 6.96421 14.9499 6.73421 14.9499 6.46421V3.53421C14.9599 3.21421 14.6799 2.96421 14.3599 3.00421Z" fill="#7941A5">`);
      push_element($$renderer2, "path", 2, 4);
      $$renderer2.push(`</path>`);
      pop_element();
      $$renderer2.push(`<path d="M29.4 5.37423L23.26 6.17423C22.94 6.21423 22.7 6.48423 22.7 6.80423V16.8142C22.13 16.6142 21.5 16.5342 20.84 16.6042C18.79 16.8242 17.17 18.5242 17.04 20.5842C16.88 23.0742 18.85 25.1342 21.31 25.1342C23.67 25.1342 25.59 23.2242 25.59 20.8542C25.59 20.7642 25.59 20.6742 25.58 20.5842V10.3742C25.58 10.0942 25.79 9.85423 26.07 9.81423L29.53 9.36423C29.8 9.32423 30 9.10424 30 8.83424V5.89423C30 5.57423 29.72 5.33423 29.4 5.37423Z" fill="#7941A5">`);
      push_element($$renderer2, "path", 3, 4);
      $$renderer2.push(`</path>`);
      pop_element();
      $$renderer2.push(`<path d="M13.09 10.6543L19.23 9.85429C19.55 9.80429 19.83 10.0543 19.83 10.3743V13.3043C19.83 13.5743 19.63 13.8043 19.37 13.8343L15.91 14.2843C15.63 14.3243 15.42 14.5643 15.42 14.8443V25.0643C15.43 25.1543 15.43 25.2443 15.43 25.3343C15.43 27.7043 13.51 29.6143 11.15 29.6143C8.68995 29.6143 6.71995 27.5543 6.87995 25.0643C6.99995 23.0043 8.61995 21.3143 10.67 21.0943C11.33 21.0243 11.96 21.1043 12.53 21.3043V11.2943C12.53 10.9643 12.77 10.6943 13.09 10.6543Z" fill="#7941A5">`);
      push_element($$renderer2, "path", 4, 4);
      $$renderer2.push(`</path>`);
      pop_element();
      $$renderer2.push(`</svg>`);
      pop_element();
    },
    Music
  );
}
Music.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Sparkles[FILENAME] = "src/components/icons/Sparkles.svelte";
function Sparkles($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      $$renderer2.push(`<svg width="24" height="24" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">`);
      push_element($$renderer2, "svg", 1, 0);
      $$renderer2.push(`<path d="M10.5194 7.0517C10.2265 6.93064 9.99626 6.69861 9.88117 6.41614L8.929 4.25725C8.75112 3.91425 8.23842 3.91425 8.071 4.25725L7.11883 6.41614C6.99327 6.69861 6.76308 6.92055 6.48057 7.0517L5.26682 7.57629C4.91106 7.74779 4.91106 8.24212 5.26682 8.41362L6.48057 8.93821C6.77354 9.05927 7.00374 9.2913 7.11883 9.57377L8.071 11.7427C8.24888 12.0858 8.76158 12.0858 8.929 11.7427L9.88117 9.57377C10.0067 9.2913 10.2369 9.06936 10.5194 8.93821L11.7332 8.41362C12.0889 8.24212 12.0889 7.74779 11.7332 7.57629L10.5194 7.0517Z" fill="#FFA514">`);
      push_element($$renderer2, "path", 2, 4);
      $$renderer2.push(`</path>`);
      pop_element();
      $$renderer2.push(`<path d="M25.5744 13.5546C24.7045 13.1673 24.0166 12.4539 23.6525 11.5775L20.7897 4.81023C20.2637 3.72992 18.7363 3.72992 18.2103 4.81023L15.3475 11.5775C14.9733 12.4539 14.2854 13.1673 13.4256 13.5546L9.80419 15.1955C8.73194 15.7254 8.73194 17.2746 9.80419 17.8045L13.4256 19.4454C14.2955 19.8327 14.9834 20.5461 15.3475 21.4225L18.2103 28.1898C18.7363 29.2701 20.2637 29.2701 20.7897 28.1898L23.6525 21.4225C24.0267 20.5461 24.7146 19.8327 25.5744 19.4454L29.1958 17.8045C30.2681 17.2746 30.2681 15.7254 29.1958 15.1955L25.5744 13.5546Z" fill="#FFA514">`);
      push_element($$renderer2, "path", 3, 4);
      $$renderer2.push(`</path>`);
      pop_element();
      $$renderer2.push(`<path d="M8.2811 20.3304C8.44173 20.7222 8.73465 21.0258 9.10315 21.2021L10.6528 21.927C11.1157 22.1621 11.1157 22.8379 10.6528 23.073L9.10315 23.7979C8.73465 23.9742 8.44173 24.2876 8.2811 24.6696L7.05276 27.6474C6.82598 28.1175 6.17402 28.1175 5.94724 27.6474L4.7189 24.6696C4.55827 24.2778 4.26535 23.9742 3.89685 23.7979L2.34724 23.073C1.88425 22.8379 1.88425 22.1621 2.34724 21.927L3.89685 21.2021C4.26535 21.0258 4.55827 20.7124 4.7189 20.3304L5.94724 17.3526C6.17402 16.8825 6.82598 16.8825 7.05276 17.3526L8.2811 20.3304Z" fill="#FFA514">`);
      push_element($$renderer2, "path", 4, 4);
      $$renderer2.push(`</path>`);
      pop_element();
      $$renderer2.push(`</svg>`);
      pop_element();
    },
    Sparkles
  );
}
Sparkles.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
Clipboard[FILENAME] = "src/components/icons/Clipboard.svelte";
function Clipboard($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      $$renderer2.push(`<svg width="24" height="24" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">`);
      push_element($$renderer2, "svg", 1, 0);
      $$renderer2.push(`<path d="M25.5 2H6.5C5.67157 2 5 2.67157 5 3.5V27.5C5 28.3284 5.67157 29 6.5 29H16.4244C16.795 29 17.1524 28.8628 17.4278 28.6149L26.5034 20.4469C26.8195 20.1624 27 19.7572 27 19.332V3.5C27 2.67157 26.3284 2 25.5 2Z" fill="#DA882F">`);
      push_element($$renderer2, "path", 2, 4);
      $$renderer2.push(`</path>`);
      pop_element();
      $$renderer2.push(`<rect x="7" y="4" width="18" height="23" rx="1" fill="#F5F5F5">`);
      push_element($$renderer2, "rect", 3, 4);
      $$renderer2.push(`</rect>`);
      pop_element();
      $$renderer2.push(`<path d="M18 3C18 1.89543 17.1046 1 16 1C14.8954 1 14 1.89543 14 3H13C11.8954 3 11 3.89543 11 5V6.5C11 6.77614 11.2239 7 11.5 7H20.5C20.7761 7 21 6.77614 21 6.5V5C21 3.89543 20.1046 3 19 3H18ZM17 3C17 3.55228 16.5523 4 16 4C15.4477 4 15 3.55228 15 3C15 2.44772 15.4477 2 16 2C16.5523 2 17 2.44772 17 3Z" fill="#8F8F8F">`);
      push_element($$renderer2, "path", 4, 4);
      $$renderer2.push(`</path>`);
      pop_element();
      $$renderer2.push(`<path d="M28 11C28.5523 11 29 11.4477 29 12V26L28.5 26.5L24 31H14C13.4477 31 13 30.5523 13 30V12C13 11.4477 13.4477 11 14 11H28Z" fill="#D9D9D9">`);
      push_element($$renderer2, "path", 5, 4);
      $$renderer2.push(`</path>`);
      pop_element();
      $$renderer2.push(`<path d="M29 26H24.846C24.3788 26 24 26.3788 24 26.846V31C24.0914 30.9584 24.1755 30.9005 24.2478 30.8282L28.8282 26.2478C28.9005 26.1755 28.9584 26.0914 29 26Z" fill="#BDBDBD">`);
      push_element($$renderer2, "path", 6, 4);
      $$renderer2.push(`</path>`);
      pop_element();
      $$renderer2.push(`<path d="M15 15.5C15 15.2239 15.1919 15 15.4286 15H26.5714C26.8081 15 27 15.2239 27 15.5C27 15.7761 26.8081 16 26.5714 16H15.4286C15.1919 16 15 15.7761 15 15.5Z" fill="#8F8F8F">`);
      push_element($$renderer2, "path", 7, 4);
      $$renderer2.push(`</path>`);
      pop_element();
      $$renderer2.push(`<path d="M15 18.5C15 18.2239 15.1919 18 15.4286 18H26.5714C26.8081 18 27 18.2239 27 18.5C27 18.7761 26.8081 19 26.5714 19H15.4286C15.1919 19 15 18.7761 15 18.5Z" fill="#8F8F8F">`);
      push_element($$renderer2, "path", 8, 4);
      $$renderer2.push(`</path>`);
      pop_element();
      $$renderer2.push(`<path d="M15.4286 21C15.1919 21 15 21.2239 15 21.5C15 21.7761 15.1919 22 15.4286 22H26.5714C26.8081 22 27 21.7761 27 21.5C27 21.2239 26.8081 21 26.5714 21H15.4286Z" fill="#8F8F8F">`);
      push_element($$renderer2, "path", 9, 4);
      $$renderer2.push(`</path>`);
      pop_element();
      $$renderer2.push(`<path d="M15 24.5C15 24.2239 15.199 24 15.4444 24H22.5556C22.801 24 23 24.2239 23 24.5C23 24.7761 22.801 25 22.5556 25H15.4444C15.199 25 15 24.7761 15 24.5Z" fill="#8F8F8F">`);
      push_element($$renderer2, "path", 10, 4);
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
      const validLink = (url) => {
        try {
          return /^https?\:/i.test(new URL(url).protocol);
        } catch {
        }
      };
      let isFocused = false;
      let isDisabled = false;
      let isLoading = false;
      let isBotCheckOngoing = derived(() => store_get($$store_subs ??= {}, "$turnstileEnabled", turnstileEnabled) && !store_get($$store_subs ??= {}, "$turnstileSolved", turnstileSolved));
      let downloadable = derived(() => validLink(store_get($$store_subs ??= {}, "$link", link)));
      let clearVisible = derived(() => store_get($$store_subs ??= {}, "$link", link) && !isLoading);
      const pasteClipboard = async () => {
        if (store_get($$store_subs ??= {}, "$dialogs", dialogs).length > 0 || isDisabled || isLoading) {
          return;
        }
        hapticSwitch();
        const pastedData = await pasteLinkFromClipboard();
        if (!pastedData) return;
        const linkMatch = pastedData.match(/https?\:\/\/[^\s]+/g);
        if (linkMatch) {
          store_set(link, linkMatch[0].split("，")[0]);
          await tick();
          savingHandler({ url: store_get($$store_subs ??= {}, "$link", link) });
        }
      };
      let $$settled = true;
      let $$inner_renderer;
      function $$render_inner($$renderer3) {
        if (variables.DEFAULT_API !== officialApiURL) {
          $$renderer3.push(`<!--[0--><div id="instance-label" class="svelte-1xipo2g">`);
          push_element($$renderer3, "div", 117, 4);
          $$renderer3.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("save.label.community_instance"))}</div>`);
          pop_element();
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--> <div id="omnibox" class="svelte-1xipo2g">`);
        push_element($$renderer3, "div", 122, 0);
        if (store_get($$store_subs ??= {}, "$turnstileEnabled", turnstileEnabled)) {
          $$renderer3.push("<!--[0-->");
          CaptchaTooltip($$renderer3, { visible: isBotCheckOngoing() && isFocused });
        } else {
          $$renderer3.push("<!--[-1-->");
        }
        $$renderer3.push(`<!--]--> <div id="input-container"${attr_class("svelte-1xipo2g", void 0, {
          "focused": isFocused,
          "downloadable": downloadable(),
          "clear-visible": clearVisible()
        })}>`);
        push_element($$renderer3, "div", 129, 4);
        OmniboxIcon($$renderer3, { loading: isLoading || isBotCheckOngoing() });
        $$renderer3.push(`<!----> <input id="link-area"${attr("value", store_get($$store_subs ??= {}, "$link", link))} spellcheck="false" autocomplete="off" autocapitalize="off" maxlength="512"${attr("placeholder", store_get($$store_subs ??= {}, "$t", t)("save.input.placeholder"))}${attr("aria-label", isBotCheckOngoing() ? store_get($$store_subs ??= {}, "$t", t)("a11y.save.link_area.turnstile") : store_get($$store_subs ??= {}, "$t", t)("a11y.save.link_area"))} data-form-type="other"${attr("disabled", isDisabled, true)} class="svelte-1xipo2g"/>`);
        push_element($$renderer3, "input", 137, 8);
        pop_element();
        $$renderer3.push(` `);
        ClearButton($$renderer3, { click: () => store_set(link, "") });
        $$renderer3.push(`<!----> `);
        DownloadButton($$renderer3, {
          url: store_get($$store_subs ??= {}, "$link", link),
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
        push_element($$renderer3, "div", 166, 4);
        Switcher($$renderer3, {
          children: prevent_snippet_stringification(($$renderer4) => {
            SettingsButton($$renderer4, {
              settingContext: "save",
              settingId: "downloadMode",
              settingValue: "auto",
              children: prevent_snippet_stringification(($$renderer5) => {
                Sparkles($$renderer5);
                $$renderer5.push(`<!----> ${escape_html(store_get($$store_subs ??= {}, "$t", t)("save.auto"))}`);
              }),
              $$slots: { default: true }
            });
            $$renderer4.push(`<!----> `);
            SettingsButton($$renderer4, {
              settingContext: "save",
              settingId: "downloadMode",
              settingValue: "audio",
              children: prevent_snippet_stringification(($$renderer5) => {
                Music($$renderer5);
                $$renderer5.push(`<!----> ${escape_html(store_get($$store_subs ??= {}, "$t", t)("save.audio"))}`);
              }),
              $$slots: { default: true }
            });
            $$renderer4.push(`<!----> `);
            SettingsButton($$renderer4, {
              settingContext: "save",
              settingId: "downloadMode",
              settingValue: "mute",
              children: prevent_snippet_stringification(($$renderer5) => {
                Mute($$renderer5);
                $$renderer5.push(`<!----> ${escape_html(store_get($$store_subs ??= {}, "$t", t)("save.mute"))}`);
              }),
              $$slots: { default: true }
            });
            $$renderer4.push(`<!---->`);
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
            push_element($$renderer4, "span", 196, 12);
            $$renderer4.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("save.paste"))}</span>`);
            pop_element();
            $$renderer4.push(` <span id="paste-mobile-text" class="svelte-1xipo2g">`);
            push_element($$renderer4, "span", 197, 12);
            $$renderer4.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("save.paste.long"))}</span>`);
            pop_element();
          }),
          $$slots: { default: true }
        });
        $$renderer3.push(`<!----></div>`);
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
SupportedServices[FILENAME] = "src/components/save/SupportedServices.svelte";
function SupportedServices($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      let expanded, loaded;
      let services = [];
      expanded = false;
      loaded = false;
      $$renderer2.push(`<div id="supported-services"${attr_class("svelte-1uxzpno", void 0, { "expanded": expanded })}>`);
      push_element($$renderer2, "div", 29, 0);
      $$renderer2.push(`<button id="services-button" class="button svelte-1uxzpno"${attr("aria-label", store_get($$store_subs ??= {}, "$t", t)(`save.services.title_${expanded ? "hide" : "show"}`))}>`);
      push_element($$renderer2, "button", 30, 4);
      $$renderer2.push(`<div class="expand-icon svelte-1uxzpno">`);
      push_element($$renderer2, "div", 36, 8);
      Plus($$renderer2, {});
      $$renderer2.push(`<!----></div>`);
      pop_element();
      $$renderer2.push(` <span class="title">`);
      push_element($$renderer2, "span", 39, 8);
      $$renderer2.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("save.services.title"))}</span>`);
      pop_element();
      $$renderer2.push(`</button>`);
      pop_element();
      $$renderer2.push(` `);
      PopoverContainer($$renderer2, {
        id: "services-popover",
        expanded,
        children: prevent_snippet_stringification(($$renderer3) => {
          $$renderer3.push(`<div id="services-container" tabindex="-1" class="svelte-1uxzpno">`);
          push_element($$renderer3, "div", 43, 8);
          if (loaded) {
            $$renderer3.push(`<!--[0--><!--[-->`);
            const each_array = ensure_array_like(services);
            for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
              let service = each_array[$$index];
              $$renderer3.push(`<div class="service-item svelte-1uxzpno">`);
              push_element($$renderer3, "div", 50, 20);
              $$renderer3.push(`${escape_html(service)}</div>`);
              pop_element();
            }
            $$renderer3.push(`<!--]-->`);
          } else {
            $$renderer3.push(`<!--[-1--><!--[-->`);
            const each_array_1 = ensure_array_like({ length: 17 });
            for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
              each_array_1[$$index_1];
              Skeleton($$renderer3, {
                class: "elevated",
                width: Math.random() * 44 + 50 + "px",
                height: "24.5px"
              });
            }
            $$renderer3.push(`<!--]-->`);
          }
          $$renderer3.push(`<!--]--></div>`);
          pop_element();
          $$renderer3.push(` <div id="services-disclaimer" class="subtext svelte-1uxzpno">`);
          push_element($$renderer3, "div", 62, 8);
          $$renderer3.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("save.services.disclaimer"))}</div>`);
          pop_element();
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----></div>`);
      pop_element();
      if ($$store_subs) unsubscribe_stores($$store_subs);
    },
    SupportedServices
  );
}
SupportedServices.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
_page[FILENAME] = "src/routes/+page.svelte";
function _page($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      head("1uha8ag", $$renderer2, ($$renderer3) => {
        $$renderer3.push(`<meta property="og:title"${attr("content", store_get($$store_subs ??= {}, "$t", t)("general.cobalt"))}/>`);
        push_element($$renderer3, "meta", 11, 4);
        pop_element();
        $$renderer3.title(($$renderer4) => {
          $$renderer4.push(`<title>${escape_html(store_get($$store_subs ??= {}, "$t", t)("general.cobalt"))}</title>`);
        });
      });
      $$renderer2.push(`<div id="cobalt-save-container" class="center-column-container svelte-1uha8ag">`);
      push_element($$renderer2, "div", 14, 0);
      SupportedServices($$renderer2);
      $$renderer2.push(`<!----> <main id="cobalt-save" tabindex="-1" data-first-focus="" class="svelte-1uha8ag">`);
      push_element($$renderer2, "main", 16, 4);
      Meowbalt($$renderer2, { emotion: "smile" });
      $$renderer2.push(`<!----> `);
      Omnibox($$renderer2);
      $$renderer2.push(`<!----></main>`);
      pop_element();
      $$renderer2.push(` <div id="terms-note" class="svelte-1uha8ag">`);
      push_element($$renderer2, "div", 24, 4);
      $$renderer2.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("save.terms.note.agreement"))} <a href="/about/terms">`);
      push_element($$renderer2, "a", 26, 8);
      $$renderer2.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("save.terms.note.link"))}</a>`);
      pop_element();
      $$renderer2.push(`</div>`);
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
//# sourceMappingURL=_page.svelte.js.map
