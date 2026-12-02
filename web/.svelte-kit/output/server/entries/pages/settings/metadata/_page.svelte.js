import { s as store_get, e as escape_html, u as unsubscribe_stores, p as prevent_snippet_stringification, k as ensure_array_like } from "../../../../chunks/index2.js";
import { s as settings, e as namedSubtitleLanguages } from "../../../../chunks/settings.js";
import { t } from "../../../../chunks/translations.js";
import { f as filenameStyleOptions, s as savingMethodOptions } from "../../../../chunks/v2.js";
import { S as SettingsCategory, a as SettingsToggle } from "../../../../chunks/SettingsCategory.js";
import { S as Switcher, a as SettingsButton } from "../../../../chunks/SettingsButton.js";
import { M as Movie, a as Music } from "../../../../chunks/music.js";
import { p as push_element, a as pop_element } from "../../../../chunks/Icon.js";
import { F as FILENAME } from "../../../../chunks/constants.js";
import { S as SettingsDropdown } from "../../../../chunks/SettingsDropdown.js";
FilenamePreview[FILENAME] = "src/components/settings/FilenamePreview.svelte";
function FilenamePreview($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      let videoFilePreview;
      let audioFilePreview;
      const videoTitle = store_get($$store_subs ??= {}, "$t", t)("settings.metadata.filename.preview.video");
      const audioTitle = store_get($$store_subs ??= {}, "$t", t)("settings.metadata.filename.preview.audio");
      const infoBase = ["youtube", "dQw4w9WgXcQ"];
      const fullResolution = {
        "2160": "3840x2160",
        "1440": "2560x1440",
        "1080": "1920x1080",
        "720": "1280x720",
        "480": "854x480",
        "360": "640x360",
        "240": "426x240",
        "144": "256x144"
      };
      let tmp = store_get($$store_subs ??= {}, "$settings", settings).save, downloadMode = tmp.downloadMode, youtubeVideoCodec = tmp.youtubeVideoCodec, audioFormat = tmp.audioFormat, videoQuality = tmp.videoQuality;
      let youtubeVideoExt = youtubeVideoCodec === "vp9" ? "webm" : "mp4";
      audioFormat = audioFormat !== "best" ? audioFormat : "opus";
      videoQuality = videoQuality !== "max" ? videoQuality : "2160";
      if (youtubeVideoCodec === "h264" && Number(videoQuality) > 1080) {
        videoQuality = "1080";
      }
      let classicTags = infoBase.concat([fullResolution[videoQuality], youtubeVideoCodec]);
      let basicTags = [`${videoQuality}p`, youtubeVideoCodec];
      if (downloadMode === "mute") {
        classicTags.push("mute");
        basicTags.push("mute");
      }
      switch (store_get($$store_subs ??= {}, "$settings", settings).save.filenameStyle) {
        case "classic":
          videoFilePreview = classicTags.join("_");
          audioFilePreview = "youtube_dQw4w9WgXcQ_audio";
          break;
        case "basic":
          videoFilePreview = `${videoTitle} (${basicTags.join(", ")})`;
          audioFilePreview = audioTitle;
          break;
        case "pretty":
          videoFilePreview = `${videoTitle} (${[...basicTags, infoBase[0]].join(", ")})`;
          audioFilePreview = `${audioTitle} (${infoBase[0]})`;
          break;
        case "nerdy":
          videoFilePreview = `${videoTitle} (${basicTags.concat(infoBase).join(", ")})`;
          audioFilePreview = `${audioTitle} (${infoBase.join(", ")})`;
          break;
      }
      $$renderer2.push(`<div id="filename-preview" class="svelte-1ftu8gj">`);
      push_element($$renderer2, "div", 56, 0);
      $$renderer2.push(`<div id="filename-preview-video" class="filename-preview-item svelte-1ftu8gj">`);
      push_element($$renderer2, "div", 57, 4);
      $$renderer2.push(`<div class="item-icon svelte-1ftu8gj">`);
      push_element($$renderer2, "div", 58, 8);
      Movie($$renderer2, {});
      $$renderer2.push(`<!----></div>`);
      pop_element();
      $$renderer2.push(` <div class="item-text svelte-1ftu8gj">`);
      push_element($$renderer2, "div", 61, 8);
      $$renderer2.push(`<div class="preview svelte-1ftu8gj">`);
      push_element($$renderer2, "div", 62, 12);
      $$renderer2.push(`${escape_html(`${videoFilePreview}.${youtubeVideoExt}`)}</div>`);
      pop_element();
      $$renderer2.push(` <div class="subtext description svelte-1ftu8gj">`);
      push_element($$renderer2, "div", 63, 12);
      $$renderer2.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("settings.filename.preview_desc.video"))}</div>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(` <div id="filename-preview-audio" class="filename-preview-item svelte-1ftu8gj">`);
      push_element($$renderer2, "div", 66, 4);
      $$renderer2.push(`<div class="item-icon svelte-1ftu8gj">`);
      push_element($$renderer2, "div", 67, 8);
      Music($$renderer2, {});
      $$renderer2.push(`<!----></div>`);
      pop_element();
      $$renderer2.push(` <div class="item-text svelte-1ftu8gj">`);
      push_element($$renderer2, "div", 70, 8);
      $$renderer2.push(`<div class="preview svelte-1ftu8gj">`);
      push_element($$renderer2, "div", 71, 12);
      $$renderer2.push(`${escape_html(`${audioFilePreview}.${audioFormat}`)}</div>`);
      pop_element();
      $$renderer2.push(` <div class="subtext description svelte-1ftu8gj">`);
      push_element($$renderer2, "div", 72, 12);
      $$renderer2.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("settings.filename.preview_desc.audio"))}</div>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      $$renderer2.push(`</div>`);
      pop_element();
      if ($$store_subs) unsubscribe_stores($$store_subs);
    },
    FilenamePreview
  );
}
FilenamePreview.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
_page[FILENAME] = "src/routes/settings/metadata/+page.svelte";
function _page($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      const displayLangs = namedSubtitleLanguages(store_get($$store_subs ??= {}, "$t", t));
      SettingsCategory($$renderer2, {
        sectionId: "filename",
        title: store_get($$store_subs ??= {}, "$t", t)("settings.metadata.filename"),
        children: prevent_snippet_stringification(($$renderer3) => {
          $$renderer3.push(`<div class="category-inside-group svelte-u6gvt8">`);
          push_element($$renderer3, "div", 15, 4);
          Switcher($$renderer3, {
            big: true,
            children: prevent_snippet_stringification(($$renderer4) => {
              $$renderer4.push(`<!--[-->`);
              const each_array = ensure_array_like(filenameStyleOptions);
              for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
                let value = each_array[$$index];
                SettingsButton($$renderer4, {
                  settingContext: "save",
                  settingId: "filenameStyle",
                  settingValue: value,
                  children: prevent_snippet_stringification(($$renderer5) => {
                    $$renderer5.push(`<!---->${escape_html(store_get($$store_subs ??= {}, "$t", t)(`settings.metadata.filename.${value}`))}`);
                  }),
                  $$slots: { default: true }
                });
              }
              $$renderer4.push(`<!--]-->`);
            }),
            $$slots: { default: true }
          });
          $$renderer3.push(`<!----> `);
          FilenamePreview($$renderer3);
          $$renderer3.push(`<!----></div>`);
          pop_element();
          $$renderer3.push(` <div class="subtext svelte-u6gvt8">`);
          push_element($$renderer3, "div", 29, 4);
          $$renderer3.push(`${escape_html(store_get($$store_subs ??= {}, "$t", t)("settings.metadata.filename.description"))}</div>`);
          pop_element();
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----> `);
      SettingsCategory($$renderer2, {
        sectionId: "saving",
        title: store_get($$store_subs ??= {}, "$t", t)("settings.saving.title"),
        children: prevent_snippet_stringification(($$renderer3) => {
          Switcher($$renderer3, {
            big: true,
            description: store_get($$store_subs ??= {}, "$t", t)("settings.saving.description"),
            children: prevent_snippet_stringification(($$renderer4) => {
              $$renderer4.push(`<!--[-->`);
              const each_array_1 = ensure_array_like(savingMethodOptions);
              for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
                let value = each_array_1[$$index_1];
                SettingsButton($$renderer4, {
                  settingContext: "save",
                  settingId: "savingMethod",
                  settingValue: value,
                  children: prevent_snippet_stringification(($$renderer5) => {
                    $$renderer5.push(`<!---->${escape_html(store_get($$store_subs ??= {}, "$t", t)(`settings.saving.${value}`))}`);
                  }),
                  $$slots: { default: true }
                });
              }
              $$renderer4.push(`<!--]-->`);
            }),
            $$slots: { default: true }
          });
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----> `);
      SettingsCategory($$renderer2, {
        sectionId: "subtitles",
        title: store_get($$store_subs ??= {}, "$t", t)("settings.subtitles"),
        children: prevent_snippet_stringification(($$renderer3) => {
          SettingsDropdown($$renderer3, {
            title: store_get($$store_subs ??= {}, "$t", t)("settings.subtitles.title"),
            description: store_get($$store_subs ??= {}, "$t", t)("settings.subtitles.description"),
            items: displayLangs,
            settingContext: "save",
            settingId: "subtitleLang",
            selectedOption: store_get($$store_subs ??= {}, "$settings", settings).save.subtitleLang,
            selectedTitle: displayLangs[store_get($$store_subs ??= {}, "$settings", settings).save.subtitleLang]
          });
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----> `);
      SettingsCategory($$renderer2, {
        sectionId: "metadata",
        title: store_get($$store_subs ??= {}, "$t", t)("settings.metadata.file"),
        children: prevent_snippet_stringification(($$renderer3) => {
          SettingsToggle($$renderer3, {
            settingContext: "save",
            settingId: "disableMetadata",
            title: store_get($$store_subs ??= {}, "$t", t)("settings.metadata.disable.title"),
            description: store_get($$store_subs ??= {}, "$t", t)("settings.metadata.disable.description")
          });
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!---->`);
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
