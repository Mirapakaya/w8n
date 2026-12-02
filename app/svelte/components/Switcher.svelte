<script lang="ts">
  export let big = false;
  export let description = '';
</script>

<div class="switcher-parent">
  <div class="switcher" class:big>
    <slot />
  </div>
  {#if description}
    <div class="subtext">{description}</div>
  {/if}
</div>
