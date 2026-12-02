<!-- SPDX-License-Identifier: CC-BY-NC-SA-4.0 -->
<script lang="ts">
    import { onMount } from "svelte";

    import Watermelon from "$components/icons/Watermelon.svelte";

    $: safeAreaTop = 0;
    $: safeAreaBottom = 0;
    $: state = "hidden";

    const islandValues = [
        53,
        59,
        48,
        49,
        51,
        62,
    ];

    const xNotch = [44];

    const getSafeAreaTop = () => {
        const root = document.documentElement;
        return getComputedStyle(root)
            .getPropertyValue("--safe-area-inset-top")
            .trim();
    };

    const getSafeAreaBottom = () => {
        const root = document.documentElement;
        return getComputedStyle(root)
            .getPropertyValue("--safe-area-inset-bottom")
            .trim();
    };

    onMount(() => {
        safeAreaTop = Number(getSafeAreaTop().replace("px", ""));
        safeAreaBottom = Number(getSafeAreaBottom().replace("px", ""));
    });

    $: if (safeAreaTop > 20) {
        state = "notch";
        if (islandValues.includes(safeAreaTop)) {
            state = "island";
        }
        if (xNotch.includes(safeAreaTop)) {
            state = "notch x";
        }
        if (safeAreaTop === 48 && safeAreaBottom === 34) {
            state = "notch";
        }
        if (safeAreaTop === 53 && safeAreaBottom === 29) {
            state = "notch sixteen-pro-max";
        }
    }
</script>

{#if state !== "hidden"}
    <div id="w8n-notch-sticker" aria-hidden="true" class={state}>
        <Watermelon />
    </div>
{/if}

<style>
    #w8n-notch-sticker {
        display: flex;
        justify-content: center;
        align-items: center;
        position: absolute;
        top: 0;
        width: 100%;
        z-index: 999;
    }

    #w8n-notch-sticker.island {
        padding-top: 15px;
    }

    #w8n-notch-sticker.notch {
        padding-top: 2px;
    }

    #w8n-notch-sticker.sixteen-pro-max {
        padding-top: 12px;
    }

    #w8n-notch-sticker.notch.x :global(svg) {
        height: 28px;
    }

    #w8n-notch-sticker :global(svg) {
        width: 100px;
        height: 30px;
    }

    @media screen and (max-width: 350px) {
        #w8n-notch-sticker.notch :global(svg) {
            height: 24px;
        }

        #w8n-notch-sticker.island {
            padding-top: 9px;
        }
    }

    @media screen and (max-width: 375px) {
        #w8n-notch-sticker.island :global(svg) {
            height: 26px;
        }

        #w8n-notch-sticker.island {
            padding-top: 11px;
        }
    }

    @media screen and (orientation: landscape) {
        #w8n-notch-sticker {
            display: none;
        }
    }
</style>
