<!-- SPDX-License-Identifier: CC-BY-NC-SA-4.0 -->
<script lang="ts">
    import type { PageData } from './$types';
    export let data: PageData;
</script>

<svelte:component this={data.component} />
