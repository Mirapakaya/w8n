<!-- SPDX-License-Identifier: CC-BY-NC-SA-4.0 -->
<script lang="ts">
    import SectionHeading from "$components/misc/SectionHeading.svelte";

    export let id: string;
    export let title = "";
    export let subtitle = "";
    export let stepHeader = "";
    export let centered = false;
</script>

<div
    id="{id}-page"
    class="tool-page"
    class:centered
    tabindex="-1"
    data-first-focus
>
    <div class="tool-page-inner">
        {#if title}
            <div class="tool-title-block">
                <SectionHeading {title} sectionId={id} nolink />
                {#if subtitle}
                    <p class="subtext tool-subtitle">{subtitle}</p>
                {/if}
            </div>
        {/if}

        {#if stepHeader}
            <div class="tool-step-header subtext">{stepHeader}</div>
        {/if}

        <slot></slot>
    </div>
</div>

<style>
    .tool-page {
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: flex-start;
        width: 100%;
        min-width: 0;
        min-height: 100%;
        padding: calc(var(--padding) * 1.5) var(--padding)
            calc(var(--padding) * 3 + var(--sidebar-height-mobile));
    }

    .tool-page.centered {
        justify-content: center;
    }

    .tool-page-inner {
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        width: min(100%, 560px);
        min-width: 0;
        gap: var(--padding);
    }

    .tool-title-block {
        display: flex;
        flex-direction: column;
        gap: 4px;
        min-width: 0;
    }

    .tool-subtitle {
        padding: 0;
        margin: 0;
    }

    .tool-step-header {
        padding: 0;
        margin: 0;
        text-transform: lowercase;
    }
</style>
