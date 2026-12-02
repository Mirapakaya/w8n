import { a as readonly, w as writable, g as get, r as readable } from "./index.js";
import { d as device } from "./settings.js";
class AbstractStorage {
  static init(_expected_size) {
    throw "init() call on abstract implementation";
  }
  static async isAvailable() {
    return false;
  }
}
const CobaltFileMetadataKeys = [
  "album",
  "composer",
  "genre",
  "copyright",
  "title",
  "artist",
  "album_artist",
  "track",
  "date",
  "sublanguage"
];
const formatFileSize = (size) => {
  size ||= 0;
  const units = ["G", "M", "K", ""];
  while (size >= 1024 && units.length > 1) {
    size /= 1024;
    units.pop();
  }
  const roundedSize = size.toFixed(2);
  const unit = units[units.length - 1] + "B";
  return `${roundedSize} ${unit}`;
};
const ffmpegMetadataArgs = (metadata) => Object.entries(metadata).flatMap(([name, value]) => {
  if (CobaltFileMetadataKeys.includes(name) && typeof value === "string") {
    if (name === "sublanguage") {
      return [
        "-metadata:s:s:0",
        // eslint-disable-next-line no-control-regex
        `language=${value.replace(/[\u0000-\u0009]/g, "")}`
      ];
    }
    return [
      "-metadata",
      // eslint-disable-next-line no-control-regex
      `${name}=${value.replace(/[\u0000-\u0009]/g, "")}`
    ];
  }
  return [];
});
const digit = () => "0123456789abcdef"[Math.random() * 16 | 0];
const uuid = () => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  const digits = Array.from({ length: 32 }, digit);
  digits[12] = "4";
  digits[16] = "89ab"[Math.random() * 4 | 0];
  return digits.join("").match(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/).slice(1).join("-");
};
const COBALT_PROCESSING_DIR = "cobalt-processing-data";
class OPFSStorage extends AbstractStorage {
  #root;
  #handle;
  #io;
  static #isAvailable;
  constructor(root, handle, reader) {
    super();
    this.#root = root;
    this.#handle = handle;
    this.#io = reader;
  }
  static async init() {
    const root = await navigator.storage.getDirectory();
    const cobaltDir = await root.getDirectoryHandle(COBALT_PROCESSING_DIR, { create: true });
    const handle = await cobaltDir.getFileHandle(uuid(), { create: true });
    const reader = await handle.createSyncAccessHandle();
    return new this(cobaltDir, handle, reader);
  }
  async res() {
    await this.#io.flush();
    await this.#io.close();
    return await this.#handle.getFile();
  }
  async write(data, offset) {
    return this.#io.write(data, { at: offset });
  }
  async destroy() {
    await this.#root.removeEntry(this.#handle.name);
  }
  static async #computeIsAvailable() {
    let tempFile = uuid(), ok = true;
    if (typeof navigator === "undefined")
      return false;
    if ("storage" in navigator && "getDirectory" in navigator.storage) {
      try {
        const root = await navigator.storage.getDirectory();
        const handle = await root.getFileHandle(tempFile, { create: true });
        const syncAccess = await handle.createSyncAccessHandle();
        syncAccess.close();
      } catch {
        ok = false;
      }
      try {
        const root = await navigator.storage.getDirectory();
        await root.removeEntry(tempFile, { recursive: true });
      } catch {
        ok = false;
      }
      return ok;
    }
    return false;
  }
  static async isAvailable() {
    if (this.#isAvailable === void 0) {
      this.#isAvailable = await this.#computeIsAvailable();
    }
    return this.#isAvailable;
  }
}
const removeFromFileStorage = async (filename) => {
  if (await OPFSStorage.isAvailable()) {
    const root = await navigator.storage.getDirectory();
    try {
      const cobaltDir = await root.getDirectoryHandle(COBALT_PROCESSING_DIR);
      await cobaltDir.removeEntry(filename);
    } catch {
    }
  }
};
const clearFileStorage = async () => {
  if (await OPFSStorage.isAvailable()) {
    const root = await navigator.storage.getDirectory();
    try {
      await root.removeEntry(COBALT_PROCESSING_DIR, { recursive: true });
    } catch {
    }
  }
};
function WorkerWrapper$1(options) {
  return new Worker(
    "/_app/immutable/workers/ffmpeg-D21VEkNK.js",
    {
      name: options?.name
    }
  );
}
const currentTasks_ = writable({});
const currentTasks = readonly(currentTasks_);
function addWorkerToQueue(workerId, item) {
  currentTasks_.update((tasks) => {
    tasks[workerId] = item;
    return tasks;
  });
}
function removeWorkerFromQueue(id) {
  currentTasks_.update((tasks) => {
    delete tasks[id];
    return tasks;
  });
}
function updateWorkerProgress(workerId, progress) {
  currentTasks_.update((allTasks) => {
    allTasks[workerId].progress = progress;
    return allTasks;
  });
}
function clearCurrentTasks() {
  currentTasks_.set({});
}
let startAttempts = 0;
const runFFmpegWorker = async (workerId, parentId, files, args, output, variant, yesthreads, resetStartCounter = false) => {
  const worker = new WorkerWrapper$1();
  if (resetStartCounter) startAttempts = 0;
  let bumpAttempts = 0;
  const startCheck = setInterval(async () => {
    bumpAttempts++;
    if (bumpAttempts === 10) {
      startAttempts++;
      if (startAttempts <= 10) {
        killWorker(worker, unsubscribe, startCheck);
        return await runFFmpegWorker(
          workerId,
          parentId,
          files,
          args,
          output,
          variant,
          yesthreads
        );
      } else {
        killWorker(worker, unsubscribe, startCheck);
        return itemError(parentId, workerId, "queue.worker_didnt_start");
      }
    }
  }, 500);
  const unsubscribe = queue.subscribe((queue2) => {
    if (!queue2[parentId]) {
      killWorker(worker, unsubscribe, startCheck);
    }
  });
  worker.postMessage({
    cobaltFFmpegWorker: {
      variant,
      files,
      args,
      output,
      yesthreads
    }
  });
  worker.onerror = (e) => {
    console.error("ffmpeg worker crashed:", e);
    killWorker(worker, unsubscribe, startCheck);
    return itemError(parentId, workerId, "queue.generic_error");
  };
  let totalDuration = null;
  worker.onmessage = (event) => {
    const eventData = event.data.cobaltFFmpegWorker;
    if (!eventData) return;
    clearInterval(startCheck);
    if (eventData.progress) {
      if (eventData.progress.duration) {
        totalDuration = eventData.progress.duration;
      }
      updateWorkerProgress(workerId, {
        percentage: totalDuration ? eventData.progress.durationProcessed / totalDuration * 100 : 0,
        size: eventData.progress.size
      });
    }
    if (eventData.render) {
      killWorker(worker, unsubscribe, startCheck);
      return pipelineTaskDone(
        parentId,
        workerId,
        eventData.render
      );
    }
    if (eventData.error) {
      killWorker(worker, unsubscribe, startCheck);
      return itemError(parentId, workerId, eventData.error);
    }
  };
};
function WorkerWrapper(options) {
  return new Worker(
    "/_app/immutable/workers/fetch-D4-X_jaW.js",
    {
      name: options?.name
    }
  );
}
const runFetchWorker = async (workerId, parentId, url) => {
  const worker = new WorkerWrapper();
  const unsubscribe = queue.subscribe((queue2) => {
    if (!queue2[parentId]) {
      killWorker(worker, unsubscribe);
    }
  });
  worker.postMessage({
    cobaltFetchWorker: {
      url
    }
  });
  worker.onmessage = (event) => {
    const eventData = event.data.cobaltFetchWorker;
    if (!eventData) return;
    if (eventData.progress) {
      updateWorkerProgress(workerId, {
        percentage: eventData.progress,
        size: eventData.size
      });
    }
    if (eventData.result) {
      killWorker(worker, unsubscribe);
      return pipelineTaskDone(
        parentId,
        workerId,
        eventData.result
      );
    }
    if (eventData.error) {
      killWorker(worker, unsubscribe);
      return itemError(parentId, workerId, eventData.error);
    }
  };
};
const killWorker = (worker, unsubscribe, interval) => {
  unsubscribe();
  worker.terminate();
  if (interval) clearInterval(interval);
};
const startWorker = async ({ worker, workerId, dependsOn, parentId, workerArgs }) => {
  let files = [];
  switch (worker) {
    case "remux":
    case "encode": {
      if (workerArgs.files) {
        files = workerArgs.files;
      }
      const parent = get(queue)[parentId];
      if (parent?.state === "running" && dependsOn) {
        for (const workerId2 of dependsOn) {
          const file = parent.pipelineResults[workerId2];
          if (!file) {
            return itemError(parentId, workerId2, "queue.ffmpeg.no_args");
          }
          files.push(file);
        }
      }
      if (files.length > 0 && workerArgs.ffargs && workerArgs.output) {
        await runFFmpegWorker(
          workerId,
          parentId,
          files,
          workerArgs.ffargs,
          workerArgs.output,
          worker,
          device.supports.multithreading,
          /*resetStartCounter=*/
          true
        );
      } else {
        itemError(parentId, workerId, "queue.ffmpeg.no_args");
      }
      break;
    }
    case "fetch":
      await runFetchWorker(workerId, parentId, workerArgs.url);
      break;
  }
};
const startPipeline = (pipelineItem) => {
  addWorkerToQueue(pipelineItem.workerId, {
    type: pipelineItem.worker,
    parentId: pipelineItem.parentId
  });
  itemRunning(pipelineItem.parentId);
  startWorker(pipelineItem);
};
const schedule = () => {
  const queueItems = get(queue);
  const ongoingTasks = get(currentTasks);
  for (const task of Object.values(queueItems)) {
    if (task.state === "running") {
      const finalWorker = task.pipeline[task.pipeline.length - 1];
      if (Object.keys(task.pipelineResults).length === task.pipeline.length) {
        const finalFile = task.pipelineResults[finalWorker.workerId];
        delete task.pipelineResults[finalWorker.workerId];
        if (finalFile) {
          itemDone(task.id, finalFile);
        } else {
          itemError(task.id, finalWorker.workerId, "queue.no_final_file");
        }
        continue;
      }
      for (const worker of task.pipeline) {
        if (task.pipelineResults[worker.workerId] || ongoingTasks[worker.workerId]) {
          continue;
        }
        const needsToWait = worker.dependsOn?.some((id) => !task.pipelineResults[id]);
        if (needsToWait) {
          break;
        }
        startPipeline(worker);
      }
      break;
    } else if (task.state === "waiting" && task.pipeline.length > 0 && Object.keys(ongoingTasks).length === 0) {
      for (const task2 of Object.values(queueItems)) {
        if (task2.state === "running") return;
      }
      startPipeline(task.pipeline[0]);
      break;
    }
  }
};
const clearPipelineCache = (queueItem) => {
  if (queueItem.state === "running") {
    for (const [workerId, item] of Object.entries(queueItem.pipelineResults)) {
      removeFromFileStorage(item.name);
      delete queueItem.pipelineResults[workerId];
    }
  } else if (queueItem.state === "done") {
    removeFromFileStorage(queueItem.resultFile.name);
  }
  return queueItem;
};
let update;
const queue = readable(
  {},
  (_, _update) => {
    update = _update;
  }
);
function addItem(item) {
  update((queueData) => {
    queueData[item.id] = item;
    return queueData;
  });
  schedule();
}
function itemError(id, workerId, error) {
  update((queueData) => {
    if (queueData[id]) {
      queueData[id] = clearPipelineCache(queueData[id]);
      queueData[id] = {
        ...queueData[id],
        state: "error",
        errorCode: error
      };
    }
    return queueData;
  });
  removeWorkerFromQueue(workerId);
  schedule();
}
function itemDone(id, file) {
  update((queueData) => {
    if (queueData[id]) {
      queueData[id] = clearPipelineCache(queueData[id]);
      queueData[id] = {
        ...queueData[id],
        state: "done",
        resultFile: file
      };
    }
    return queueData;
  });
  schedule();
}
function pipelineTaskDone(id, workerId, file) {
  update((queueData) => {
    const item = queueData[id];
    if (item && item.state === "running") {
      item.pipelineResults[workerId] = file;
    }
    return queueData;
  });
  removeWorkerFromQueue(workerId);
  schedule();
}
function itemRunning(id) {
  update((queueData) => {
    const data = queueData[id];
    if (data) {
      data.state = "running";
      data.pipelineResults ??= {};
    }
    return queueData;
  });
  schedule();
}
function clearQueue() {
  update(() => ({}));
  clearCurrentTasks();
  clearFileStorage();
}
export {
  addItem as a,
  ffmpegMetadataArgs as b,
  currentTasks as c,
  clearQueue as d,
  clearFileStorage as e,
  formatFileSize as f,
  queue as q,
  uuid as u
};
//# sourceMappingURL=queue2.js.map
