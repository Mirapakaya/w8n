const dialog$2 = {
  "picker.item.photo": "photo thumbnail",
  "picker.item.video": "video thumbnail",
  "picker.item.gif": "gif thumbnail"
};
const dialog$3 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: dialog$2
}, Symbol.toStringTag, { value: "Module" }));
const back = "go back";
const general$2 = {
  back
};
const general$3 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  back,
  default: general$2
}, Symbol.toStringTag, { value: "Module" }));
const queue$4 = {
  "status.default": "processing queue",
  "status.completed": "processing queue. all tasks are completed.",
  "status.ongoing": "processing queue. ongoing tasks."
};
const queue$5 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: queue$4
}, Symbol.toStringTag, { value: "Module" }));
const link_area = "share input area";
const clear_input$1 = "clear input";
const download$1 = "submit";
const save$3 = {
  link_area,
  clear_input: clear_input$1,
  download: download$1,
  "download.think": "processing...",
  "download.check": "verifying...",
  "download.done": "done",
  "download.error": "error"
};
const save$4 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  clear_input: clear_input$1,
  default: save$3,
  download: download$1,
  link_area
}, Symbol.toStringTag, { value: "Module" }));
const tab_panel = "tabs panel";
const tabs$2 = {
  tab_panel
};
const tabs$3 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: tabs$2,
  tab_panel
}, Symbol.toStringTag, { value: "Module" }));
const about$1 = {
  "page.general": "what's w8n?",
  "page.privacy": "privacy policy",
  "page.terms": "terms and ethics",
  "page.credits": "thanks & licenses",
  "heading.general": "general terms",
  "heading.licenses": "licenses",
  "heading.summary": "private tools without the noise",
  "heading.privacy_efficiency": "local cryptography & fast tools",
  "heading.local": "local processing",
  "heading.saving": "sharing & notes",
  "heading.encryption": "browser cryptography",
  "heading.security": "web privacy & security",
  "heading.responsibility": "user responsibilities",
  "heading.abuse": "reporting abuse & grievance officer"
};
const about$2 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: about$1
}, Symbol.toStringTag, { value: "Module" }));
const gotit = "got it";
const cancel = "cancel";
const reset = "reset";
const done = "done";
const download = "download";
const share$1 = "share";
const copy = "copy";
const copied = "copied";
const star = "star";
const follow = "follow";
const save$2 = "save";
const yes = "yes";
const no = "no";
const clear = "clear";
const show_input = "show input";
const hide_input = "hide input";
const restore_input = "restore input";
const clear_input = "clear input";
const clear_cache = "wipe everything on this device";
const remove = "remove";
const retry = "retry";
const button = {
  gotit,
  cancel,
  reset,
  done,
  "download.audio": "download audio",
  download,
  share: share$1,
  copy,
  "copy.section": "copy the section link",
  copied,
  "import": "import",
  "continue": "continue",
  star,
  follow,
  save: save$2,
  "export": "export",
  yes,
  no,
  clear,
  show_input,
  hide_input,
  restore_input,
  clear_input,
  clear_cache,
  remove,
  retry,
  "delete": "delete"
};
const button$1 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  cancel,
  clear,
  clear_cache,
  clear_input,
  copied,
  copy,
  default: button,
  done,
  download,
  follow,
  gotit,
  hide_input,
  no,
  remove,
  reset,
  restore_input,
  retry,
  save: save$2,
  share: share$1,
  show_input,
  star,
  yes
}, Symbol.toStringTag, { value: "Module" }));
const chat$1 = {
  "bullet.purpose.title": "secret chat rooms",
  "bullet.purpose.description": "spin up an ephemeral room and share the room code or link with people you trust.",
  "bullet.ephemeral.title": "no history on disk",
  "bullet.ephemeral.description": "messages are relayed in memory between connected peers and disappear when the room closes.",
  "bullet.privacy.title": "locked in your browser",
  "bullet.privacy.description": "every message is locked locally with the room key before it leaves your device."
};
const chat$2 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: chat$1
}, Symbol.toStringTag, { value: "Module" }));
const dialog = {
  "reset_settings.title": "reset all settings?",
  "reset_settings.body": "are you sure you want to reset all settings? this action is immediate and irreversible.",
  "picker.title": "select what to save",
  "picker.description.desktop": "click an item to save it. images can also be saved via the right click menu.",
  "picker.description.phone": "press an item to save it. images can also be saved with a long press.",
  "picker.description.ios": "press an item to save it. images can also be saved with a long press.",
  "saving.title": "choose how to save",
  "saving.blocked": "w8n tried opening the file in a new tab, but your browser blocked it. you can allow pop-ups for w8n to prevent this from happening next time.",
  "saving.timeout": "w8n tried saving the file automatically, but your browser stopped it. you have to select a preferred method manually.",
  "safety.title": "important safety notice",
  "import.body": "importing unknown or corrupted files may unexpectedly alter or break w8n functionality. only import files that you've personally exported and haven't modified. if you were asked to import this file by someone - don't do it.\n\nwe are not responsible for any harm caused by importing unknown setting files.",
  "clear_cache.title": "wipe everything on this device?",
  "clear_cache.body": "all local settings, queued files, temporary browser storage, and cached data on this device will be removed. this action is immediate and irreversible."
};
const dialog$1 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: dialog
}, Symbol.toStringTag, { value: "Module" }));
const error = {
  "import.no_data": "there are no settings to load from this file. are you sure it's the right one?",
  "import.invalid": "this file doesn't have valid w8n settings to import. are you sure it's the right one?",
  "import.unknown": "couldn't load data from the file. it may be corrupted or of wrong format. here's the error i got:\n\n{{ value }}",
  "tunnel.probe": "couldn't test this tunnel. your browser or network configuration may be blocking access to our servers. are you sure you don't have any weird browser extensions?",
  "pipeline.missing_response_data": "the server didn't return required file info, so i can't create a local processing pipeline for you. try again in a few seconds!"
};
const error$1 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: error
}, Symbol.toStringTag, { value: "Module" }));
const unreachable = "couldn't connect to the w8n server. check your internet connection and try again!";
const timed_out = "the server took too long to respond. it may be busy at the moment, try again in a few seconds!";
const rate_exceeded = "you're making too many requests. try again in {{ limit }} seconds.";
const capacity = "w8n is at capacity and can't process your request at the moment. try again in a few seconds!";
const generic = "something went wrong and i couldn't finish that request, try again in a few seconds.";
const unknown_response = "couldn't read the response from the server. reload the app and try again!";
const invalid_body = "couldn't send the request to the server. reload the app and try again!";
const not_found = "this item doesn't exist anymore or has already expired.";
const api = {
  unreachable,
  timed_out,
  rate_exceeded,
  capacity,
  generic,
  unknown_response,
  invalid_body,
  not_found
};
const api$1 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  capacity,
  default: api,
  generic,
  invalid_body,
  not_found,
  rate_exceeded,
  timed_out,
  unknown_response,
  unreachable
}, Symbol.toStringTag, { value: "Module" }));
const no_final_file = "no final file output";
const worker_didnt_start = "couldn't start a processing worker";
const generic_error = "processing worker crashed, see console for details";
const queue$2 = {
  no_final_file,
  worker_didnt_start,
  generic_error,
  "fetch.crashed": "fetch worker crashed, see console for details",
  "fetch.bad_response": "couldn't access the file tunnel",
  "fetch.no_file_reader": "couldn't write a file to cache",
  "fetch.empty_tunnel": "file tunnel is empty, try again in a few minutes",
  "fetch.corrupted_file": "file wasn't downloaded fully, try again",
  "fetch.network_error": "downloading was interrupted by a network issue",
  "ffmpeg.probe_failed": "couldn't probe this file, it may be unsupported or corrupted",
  "ffmpeg.out_of_memory": "not enough available memory, can't continue",
  "ffmpeg.no_input_format": "the file's format isn't supported",
  "ffmpeg.no_input_type": "the file's type isn't supported",
  "ffmpeg.crashed": "ffmpeg worker crashed, see console for details",
  "ffmpeg.no_render": "ffmpeg render is empty, something very odd happened",
  "ffmpeg.no_args": "ffmpeg worker didn't get required arguments",
  "ffmpeg.no_audio_channel": "this video has no audio track, nothing to do"
};
const queue$3 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: queue$2,
  generic_error,
  no_final_file,
  worker_didnt_start
}, Symbol.toStringTag, { value: "Module" }));
const w8n = "w8n";
const mascot = "watermelon";
const beta = "beta";
const general = {
  w8n,
  mascot,
  beta,
  "embed.description": "w8n lets you share files, drop notes, open secret rooms, and convert media locally without ads, tracking, paywalls or other nonsense."
};
const general$1 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  beta,
  default: general,
  mascot,
  w8n
}, Symbol.toStringTag, { value: "Module" }));
const mail$1 = {
  "bullet.purpose.title": "disposable inbox",
  "bullet.purpose.description": "generate a fresh temporary address on w8n.pw to receive verification codes or one-off messages.",
  "bullet.timer.title": "auto-expiring messages",
  "bullet.timer.description": "inboxes and incoming mail automatically expire after their timer runs out.",
  "bullet.wipe.title": "instant wipe",
  "bullet.wipe.description": "destroy the address and all received messages at any time with a single press."
};
const mail$2 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: mail$1
}, Symbol.toStringTag, { value: "Module" }));
const notes$1 = {
  "bullet.purpose.title": "ghost notes & text drops",
  "bullet.purpose.description": "write a secret note or paste a snippet. your browser locks it with a random key before uploading the ciphertext.",
  "bullet.burn.title": "burn after reading",
  "bullet.burn.description": "set an expiry timer or burn on first read so the note vanishes from storage once opened.",
  "bullet.privacy.title": "key stays in the hash",
  "bullet.privacy.description": "the unlock key lives in the url fragment after # and is never sent to the server."
};
const notes$2 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: notes$1
}, Symbol.toStringTag, { value: "Module" }));
const notification = {
  "update.title": "update is available!",
  "update.subtext": "press to reload"
};
const notification$1 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: notification
}, Symbol.toStringTag, { value: "Module" }));
const title$1 = "processing queue";
const stub = "nothing here yet, just the two of us.\ntry converting or sharing something!";
const queue = {
  title: title$1,
  stub,
  "state.waiting": "queued",
  "state.retrying": "retrying",
  "state.starting": "starting",
  "state.starting.fetch": "starting downloading",
  "state.starting.remux": "starting remuxing",
  "state.starting.encode": "starting transcoding",
  "state.running.remux": "remuxing",
  "state.running.fetch": "downloading",
  "state.running.encode": "transcoding"
};
const queue$1 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: queue,
  stub,
  title: title$1
}, Symbol.toStringTag, { value: "Module" }));
const title = "drag or select a file";
const accept = "supported formats: {{ formats }}.";
const receiver = {
  title,
  "title.multiple": "drag or select files",
  "title.drop": "drop the file here!",
  "title.drop.multiple": "drop the files here!",
  accept
};
const receiver$1 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  accept,
  default: receiver,
  title
}, Symbol.toStringTag, { value: "Module" }));
const remux = {
  "bullet.purpose.title": "what does convert do?",
  "bullet.purpose.description": "convert remuxes video and audio containers or converts images between png, jpg, and webp right in your browser.",
  "bullet.explainer.title": "how does it work?",
  "bullet.explainer.description": "media remuxing copies existing streams into a clean container without quality loss, while image conversion runs on a local canvas.",
  "bullet.privacy.title": "on-device processing",
  "bullet.privacy.description": "w8n converts files locally in your browser. files never leave your device, so processing is private and fast."
};
const remux$1 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: remux
}, Symbol.toStringTag, { value: "Module" }));
const paste = "paste";
const file = "file";
const burn = "burn after reading";
const save = {
  paste,
  "paste.long": "paste and share",
  file,
  burn,
  "expiry.1h": "1 hour",
  "expiry.1d": "1 day",
  "expiry.4d": "4 days",
  "expiry.7d": "7 days",
  "input.placeholder": "drop a file, paste text, a link, or a share code",
  "terms.note.agreement": "by continuing, you agree to",
  "terms.note.link": "terms and ethics of use"
};
const save$1 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  burn,
  default: save,
  file,
  paste
}, Symbol.toStringTag, { value: "Module" }));
const theme = "theme";
const defaults = "share defaults";
const language = "language";
const settings$1 = {
  "page.appearance": "appearance",
  "page.accessibility": "accessibility",
  theme,
  "theme.auto": "auto",
  "theme.light": "light",
  "theme.dark": "dark",
  "theme.description": "auto theme switches between light and dark themes depending on your device's display mode.",
  defaults,
  "defaults.expiry.description": "default expiry window for new file shares, notes, and text drops.",
  "defaults.burn.title": "burn after reading by default",
  "defaults.burn.description": "when enabled, newly created shares and notes are wiped right after the first open.",
  "saving.title": "saving method",
  "saving.ask": "ask",
  "saving.download": "download",
  "saving.share": "share",
  "saving.copy": "copy",
  "saving.description": "preferred way of saving files or links from w8n. if preferred method is unavailable or something goes wrong, w8n will ask you what to do next.",
  "accessibility.visual": "visual",
  "accessibility.haptics": "haptics",
  "accessibility.behavior": "behavior",
  "accessibility.transparency.title": "reduce visual transparency",
  "accessibility.transparency.description": "transparency of surfaces will be reduced and all blur effects will be disabled. may also improve ui performance on less powerful devices.",
  "accessibility.motion.title": "reduce motion",
  "accessibility.motion.description": "animations and transitions will be disabled whenever possible.",
  "accessibility.haptics.title": "disable haptics",
  "accessibility.haptics.description": "all haptic effects will be disabled.",
  "accessibility.auto_queue.title": "don't open the queue automatically",
  "accessibility.auto_queue.description": "the processing queue will not be opened automatically whenever a new item is added to it. progress will still be displayed and you will still be able to open it manually.",
  language,
  "language.auto.title": "automatic selection",
  "language.auto.description": "w8n will use your browser's default language if translation is available. if not, english will be used instead.",
  "language.preferred.title": "preferred language",
  "language.preferred.description": "this language will be used when automatic selection is disabled. any text that isn't translated will be displayed in english.",
  "advanced.settings_data": "settings data",
  "advanced.local_storage": "wipe everything on this device"
};
const settings$2 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: settings$1,
  defaults,
  language,
  theme
}, Symbol.toStringTag, { value: "Module" }));
const share = "share";
const notes = "notes";
const chat = "chat";
const mail = "mail";
const convert = "convert";
const tools$2 = "tools";
const settings = "settings";
const about = "about";
const tabs = {
  share,
  notes,
  chat,
  mail,
  convert,
  tools: tools$2,
  settings,
  about
};
const tabs$1 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  about,
  chat,
  convert,
  default: tabs,
  mail,
  notes,
  settings,
  share,
  tools: tools$2
}, Symbol.toStringTag, { value: "Module" }));
const tools = {
  "page.links": "links",
  "page.qr": "qr",
  "page.keys": "keys",
  "page.meet": "meet",
  "page.board": "board",
  "page.voice": "voice",
  "page.screen": "screen",
  "links.description": "shorten a long url into a clean link with an optional expiry window.",
  "qr.description": "generate a clean qr code for any text or link locally in your browser.",
  "keys.description": "generate high-entropy passwords, passphrases, and cryptographic key material locally.",
  "meet.description": "start or join a direct peer-to-peer audio and video room using a room code.",
  "board.description": "sketch on a shared or local whiteboard canvas and export your drawing.",
  "voice.description": "record a quick voice memo locally in your browser and save or share it.",
  "screen.description": "capture a screen recording locally in your browser and save it as a webm file."
};
const tools$1 = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  default: tools
}, Symbol.toStringTag, { value: "Module" }));
export {
  about$2 as a,
  button$1 as b,
  chat$2 as c,
  dialog$3 as d,
  dialog$1 as e,
  error$1 as f,
  general$3 as g,
  api$1 as h,
  queue$3 as i,
  general$1 as j,
  notification$1 as k,
  queue$1 as l,
  mail$2 as m,
  notes$2 as n,
  remux$1 as o,
  save$1 as p,
  queue$5 as q,
  receiver$1 as r,
  save$4 as s,
  tabs$3 as t,
  settings$2 as u,
  tabs$1 as v,
  tools$1 as w
};
