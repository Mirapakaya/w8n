<script lang="ts">
  export let id: string;
  export let expanded = false;
</script>

<div {id} class="popover" class:expanded aria-hidden={!expanded}>
  <slot />
</div>
