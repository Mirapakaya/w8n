// SPDX-License-Identifier: CC-BY-NC-SA-4.0
import { readonly, writable } from "svelte/store";

import type { AppWorkerProgress } from "$lib/types/workers";
import type { AppCurrentTasks, AppCurrentTaskItem } from "$lib/types/task-manager";

const currentTasks_ = writable<AppCurrentTasks>({});
export const currentTasks = readonly(currentTasks_);

export function addWorkerToQueue(workerId: string, item: AppCurrentTaskItem) {
    currentTasks_.update(tasks => {
        tasks[workerId] = item;
        return tasks;
    });
}

export function removeWorkerFromQueue(id: string) {
    currentTasks_.update(tasks => {
        delete tasks[id];
        return tasks;
    });
}

export function updateWorkerProgress(workerId: string, progress: AppWorkerProgress) {
    currentTasks_.update(allTasks => {
        allTasks[workerId].progress = progress;
        return allTasks;
    });
}

export function clearCurrentTasks() {
    currentTasks_.set({});
}
