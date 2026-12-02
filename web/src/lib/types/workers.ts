// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import type { FileInfo } from "$lib/types/libav";
import type { UUID } from "./queue";

export const resultFileTypes = ["video", "audio", "image", "file"] as const;

export type AppPipelineResultFileType = typeof resultFileTypes[number];

export type AppWorkerProgress = {
    percentage?: number,
    speed?: number,
    size: number,
};

type AppFFmpegWorkerArgs = {
    files: File[],
    ffargs: string[],
    output: FileInfo,
};

type AppPipelineItemBase = {
    workerId: UUID,
    parentId: UUID,
    dependsOn?: UUID[],
};

type AppRemuxPipelineItem = AppPipelineItemBase & {
    worker: "remux",
    workerArgs: AppFFmpegWorkerArgs,
};

type AppEncodePipelineItem = AppPipelineItemBase & {
    worker: "encode",
    workerArgs: AppFFmpegWorkerArgs,
};

type AppFetchPipelineItem = AppPipelineItemBase & {
    worker: "fetch",
    workerArgs: { url: string },
};

export type AppPipelineItem = AppEncodePipelineItem
                            | AppRemuxPipelineItem
                            | AppFetchPipelineItem;
