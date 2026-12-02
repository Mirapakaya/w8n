<!-- SPDX-License-Identifier: CC-BY-NC-SA-4.0 -->
<script lang="ts">
    import Mascot from "$components/misc/Mascot.svelte";

    export let pageName: string;
</script>

<div id="placeholder-container" class="center-column-container">
    <Mascot mood="smile" />
    <div tabindex="-1" data-first-focus>
        {`${pageName} page is ready!`}
    </div>
</div>

<style>
    #placeholder-container {
        gap: calc(var(--padding) * 2);
        text-align: center;
    }
</style>
