<!-- SPDX-License-Identifier: CC-BY-NC-SA-4.0 -->
<script>
    import IconWatermelon from "$components/icons/Watermelon.svelte";
</script>

<div id="app-logo">
    <IconWatermelon />
</div>

<style>
    #app-logo {
        display: flex;
        justify-content: center;
        align-items: center;
        padding: calc(var(--sidebar-tab-padding) * 2);

        /* accommodate space for scaling animation */
        padding-bottom: calc(var(--sidebar-tab-padding) * 2 - var(--sidebar-inner-padding));
    }

    #app-logo :global(path) {
        fill: var(--sidebar-highlight);
    }

    @media screen and (max-width: 535px) {
        #app-logo {
            display: none;
        }
    }
</style>
