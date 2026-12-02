// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import type { AppPipelineItem, AppWorkerProgress } from "$lib/types/workers";
import type { UUID } from "./queue";

export type AppCurrentTaskItem = {
    type: AppPipelineItem['worker'],
    parentId: UUID,
    progress?: AppWorkerProgress,
};

export type AppCurrentTasks = {
    [id: UUID]: AppCurrentTaskItem,
};
