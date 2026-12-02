<script lang="ts">
  import IconLink from '@tabler/icons-svelte/icons/link';
  import IconLock from '@tabler/icons-svelte/icons/lock';
  import IconRefresh from '@tabler/icons-svelte/icons/refresh';
  import IconSparkles from '@tabler/icons-svelte/icons/wand';

  export let mode: 'auto' | 'note' | 'warp' | 'link' = 'auto';
</script>

<div id="input-icons" aria-hidden="true">
  {#if mode === 'note'}
    <IconLock size={18} stroke={1.75} />
  {:else if mode === 'warp'}
    <IconRefresh size={18} stroke={1.75} />
  {:else if mode === 'link'}
    <IconLink size={18} stroke={1.75} />
  {:else}
    <IconSparkles size={18} stroke={1.75} />
  {/if}
</div>
