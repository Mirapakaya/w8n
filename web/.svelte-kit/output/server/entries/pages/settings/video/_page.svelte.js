import { p as prevent_snippet_stringification, s as store_get, u as unsubscribe_stores, k as ensure_array_like, e as escape_html } from "../../../../chunks/index2.js";
import { v as variables } from "../../../../chunks/env.js";
import { s as settings } from "../../../../chunks/settings.js";
import { t } from "../../../../chunks/translations.js";
import { v as videoQualityOptions, y as youtubeVideoCodecOptions } from "../../../../chunks/v2.js";
import { y as youtubeVideoContainerOptions } from "../../../../chunks/v6.js";
import { S as SettingsCategory, a as SettingsToggle } from "../../../../chunks/SettingsCategory.js";
import { S as Switcher, a as SettingsButton } from "../../../../chunks/SettingsButton.js";
import { F as FILENAME } from "../../../../chunks/constants.js";
_page[FILENAME] = "src/routes/settings/video/+page.svelte";
function _page($$renderer, $$props) {
  $$renderer.component(
    ($$renderer2) => {
      var $$store_subs;
      const codecTitles = { h264: "h264 + aac", av1: "av1 + opus", vp9: "vp9 + opus" };
      SettingsCategory($$renderer2, {
        sectionId: "quality",
        title: store_get($$store_subs ??= {}, "$t", t)("settings.video.quality"),
        children: prevent_snippet_stringification(($$renderer3) => {
          Switcher($$renderer3, {
            big: true,
            description: store_get($$store_subs ??= {}, "$t", t)("settings.video.quality.description"),
            children: prevent_snippet_stringification(($$renderer4) => {
              $$renderer4.push(`<!--[-->`);
              const each_array = ensure_array_like(videoQualityOptions);
              for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
                let value = each_array[$$index];
                SettingsButton($$renderer4, {
                  settingContext: "save",
                  settingId: "videoQuality",
                  settingValue: value,
                  children: prevent_snippet_stringification(($$renderer5) => {
                    $$renderer5.push(`<!---->${escape_html(store_get($$store_subs ??= {}, "$t", t)(`settings.video.quality.${value}`))}`);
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
        sectionId: "youtube-codec",
        title: store_get($$store_subs ??= {}, "$t", t)("settings.video.youtube.codec"),
        children: prevent_snippet_stringification(($$renderer3) => {
          Switcher($$renderer3, {
            big: true,
            description: store_get($$store_subs ??= {}, "$t", t)("settings.video.youtube.codec.description"),
            children: prevent_snippet_stringification(($$renderer4) => {
              $$renderer4.push(`<!--[-->`);
              const each_array_1 = ensure_array_like(youtubeVideoCodecOptions);
              for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
                let value = each_array_1[$$index_1];
                SettingsButton($$renderer4, {
                  settingContext: "save",
                  settingId: "youtubeVideoCodec",
                  settingValue: value,
                  children: prevent_snippet_stringification(($$renderer5) => {
                    $$renderer5.push(`<!---->${escape_html(codecTitles[value])}`);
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
        sectionId: "youtube-container",
        title: store_get($$store_subs ??= {}, "$t", t)("settings.video.youtube.container"),
        children: prevent_snippet_stringification(($$renderer3) => {
          Switcher($$renderer3, {
            big: true,
            description: store_get($$store_subs ??= {}, "$t", t)("settings.video.youtube.container.description"),
            children: prevent_snippet_stringification(($$renderer4) => {
              $$renderer4.push(`<!--[-->`);
              const each_array_2 = ensure_array_like(youtubeVideoContainerOptions);
              for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
                let value = each_array_2[$$index_2];
                SettingsButton($$renderer4, {
                  settingContext: "save",
                  settingId: "youtubeVideoContainer",
                  settingValue: value,
                  children: prevent_snippet_stringification(($$renderer5) => {
                    $$renderer5.push(`<!---->${escape_html(value)}`);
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
      if (variables.ENABLE_DEPRECATED_YOUTUBE_HLS) {
        $$renderer2.push("<!--[0-->");
        SettingsCategory($$renderer2, {
          sectionId: "youtube-hls",
          title: store_get($$store_subs ??= {}, "$t", t)("settings.video.youtube.hls"),
          disabled: store_get($$store_subs ??= {}, "$settings", settings).save.youtubeVideoCodec === "av1",
          beta: true,
          children: prevent_snippet_stringification(($$renderer3) => {
            SettingsToggle($$renderer3, {
              settingContext: "save",
              settingId: "youtubeHLS",
              title: store_get($$store_subs ??= {}, "$t", t)("settings.video.youtube.hls.title"),
              description: store_get($$store_subs ??= {}, "$t", t)("settings.video.youtube.hls.description"),
              disabled: store_get($$store_subs ??= {}, "$settings", settings).save.youtubeVideoCodec === "av1"
            });
          }),
          $$slots: { default: true }
        });
      } else {
        $$renderer2.push("<!--[-1-->");
      }
      $$renderer2.push(`<!--]--> `);
      SettingsCategory($$renderer2, {
        sectionId: "h265",
        title: store_get($$store_subs ??= {}, "$t", t)("settings.video.h265"),
        children: prevent_snippet_stringification(($$renderer3) => {
          SettingsToggle($$renderer3, {
            settingContext: "save",
            settingId: "allowH265",
            title: store_get($$store_subs ??= {}, "$t", t)("settings.video.h265.title"),
            description: store_get($$store_subs ??= {}, "$t", t)("settings.video.h265.description")
          });
        }),
        $$slots: { default: true }
      });
      $$renderer2.push(`<!----> `);
      SettingsCategory($$renderer2, {
        sectionId: "convert-gif",
        title: store_get($$store_subs ??= {}, "$t", t)("settings.video.twitter.gif"),
        children: prevent_snippet_stringification(($$renderer3) => {
          SettingsToggle($$renderer3, {
            settingContext: "save",
            settingId: "convertGif",
            title: store_get($$store_subs ??= {}, "$t", t)("settings.video.twitter.gif.title"),
            description: store_get($$store_subs ??= {}, "$t", t)("settings.video.twitter.gif.description")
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
