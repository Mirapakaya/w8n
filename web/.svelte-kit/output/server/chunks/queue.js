import { f as sanitize_props, g as spread_props, p as prevent_snippet_stringification, h as slot } from "./index2.js";
import { I as Icon } from "./Icon.js";
import { F as FILENAME } from "./constants.js";
import "./translations.js";
import { u as uuid, a as addItem } from "./queue2.js";
import "./dialogs.js";
import { s as settings } from "./settings.js";
import { w as writable, g as get } from "./index.js";
Repeat[FILENAME] = "/app/applet/node_modules/.pnpm/@tabler+icons-svelte@3.6.0_svelte@5.59.2_@typescript-eslint+types@8.74.0_/node_modules/@tabler/icons-svelte/dist/icons/repeat.svelte";
function Repeat($$renderer, $$props) {
  const $$sanitized_props = sanitize_props($$props);
  $$renderer.component(
    ($$renderer2) => {
      const iconNode = [
        ["path", { "d": "M4 12v-3a3 3 0 0 1 3 -3h13m-3 -3l3 3l-3 3" }],
        [
          "path",
          { "d": "M20 12v3a3 3 0 0 1 -3 3h-13m3 3l-3 -3l3 -3" }
        ]
      ];
      Icon($$renderer2, spread_props([
        { type: "outline", name: "repeat" },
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
    Repeat
  );
}
Repeat.render = function() {
  throw new Error("Component.render(...) is no longer valid in Svelte 5. See https://svelte.dev/docs/svelte/v5-migration-guide#Components-are-no-longer-classes for more information");
};
const queueVisible = writable(false);
const openQueuePopover = () => {
  const visible = get(queueVisible);
  if (!visible && !get(settings).accessibility.dontAutoOpenQueue) {
    return queueVisible.update((v) => !v);
  }
};
const resultFileTypes = ["video", "audio", "image", "file"];
const getMediaType = (type) => {
  const kind = type.split("/")[0];
  if (resultFileTypes.includes(kind)) {
    return kind;
  }
};
const createRemuxPipeline = (file) => {
  const parentId = uuid();
  const mediaType = getMediaType(file.type);
  const pipeline = [{
    worker: "remux",
    workerId: uuid(),
    parentId,
    workerArgs: {
      files: [file],
      ffargs: [
        "-c",
        "copy",
        "-map",
        "0"
      ],
      output: {
        type: file.type,
        format: file.name.split(".").pop()
      }
    }
  }];
  if (mediaType) {
    addItem({
      id: parentId,
      state: "waiting",
      pipeline,
      filename: file.name,
      mimeType: file.type,
      mediaType
    });
    openQueuePopover();
  }
};
const getProgress = (item, currentTasks) => {
  if (item.state === "done" || item.state === "error") {
    return 1;
  } else if (item.state === "waiting") {
    return 0;
  }
  let sum = 0;
  for (const worker of item.pipeline) {
    if (item.pipelineResults[worker.workerId]) {
      sum += 1;
    } else {
      const task = currentTasks[worker.workerId];
      sum += (task?.progress?.percentage || 0) / 100;
    }
  }
  return sum / item.pipeline.length;
};
export {
  Repeat as R,
  createRemuxPipeline as c,
  getProgress as g,
  openQueuePopover as o,
  queueVisible as q
};
