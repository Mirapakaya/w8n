<!-- SPDX-License-Identifier: CC-BY-NC-SA-4.0 -->
<script lang="ts">
    import Skeleton from "$components/misc/Skeleton.svelte";
    import type { AppQueueItemRunning, UUID } from "$lib/types/queue";

    type Props = {
        percentage?: number;
        workerId: UUID;
        pipelineResults: AppQueueItemRunning['pipelineResults'];
    };

    let { percentage = 0, workerId, pipelineResults }: Props = $props();
</script>

<div class="file-progress">
    {#if percentage}
        <div
            class="progress"
            style="transform: scaleX({Math.min(100, Math.max(0, percentage)) / 100})"
        ></div>
    {:else if pipelineResults[workerId]}
        <div
            class="progress"
            style="transform: scaleX(1)"
        ></div>
    {:else}
        <Skeleton
            height="6px"
            width="100%"
            class="elevated indeterminate-progress"
        />
    {/if}
</div>

<style>
    .file-progress {
        width: 100%;
        background-color: var(--button-elevated);
        overflow: hidden;
    }

    .file-progress,
    .file-progress .progress {
        height: 6px;
        border-radius: 10px;
    }

    .file-progress :global(.indeterminate-progress) {
        display: block;
    }

    .file-progress .progress {
        width: 100%;
        background-color: var(--blue);
        transform-origin: left center;
        transition: transform 0.1s;
    }
</style>
