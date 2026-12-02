// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import type { AppSaveRequestBody } from "$lib/types/api";
import type { AppPipelineItem, AppPipelineResultFileType } from "$lib/types/workers";

export type UUID = string;

type AppQueueBaseItem = {
    id: UUID,
    pipeline: AppPipelineItem[],
    canRetry?: boolean,
    originalRequest?: AppSaveRequestBody,
    filename: string,
    mimeType?: string,
    mediaType: AppPipelineResultFileType,
};

type AppQueueItemWaiting = AppQueueBaseItem & {
    state: "waiting",
};

export type AppQueueItemRunning = AppQueueBaseItem & {
    state: "running",
    pipelineResults: Record<UUID, File>,
};

type AppQueueItemDone = AppQueueBaseItem & {
    state: "done",
    resultFile: File,
};

type AppQueueItemError = AppQueueBaseItem & {
    state: "error",
    errorCode: string,
};

export type AppQueueItem = AppQueueItemWaiting
                         | AppQueueItemRunning
                         | AppQueueItemDone
                         | AppQueueItemError;

export type AppQueue = {
    [id: UUID]: AppQueueItem,
};
