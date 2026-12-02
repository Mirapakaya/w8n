<script lang="ts">
  export let title = '';
</script>

<div id="subnav-section">
  {#if title}
    <div id="subnav-section-title">{title}</div>
  {/if}
  <div id="subnav-section-categories">
    <slot />
  </div>
</div>
