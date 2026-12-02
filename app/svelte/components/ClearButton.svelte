<script lang="ts">
  import IconX from '@tabler/icons-svelte/icons/x';
  export let click: () => void;
</script>

<button
  id="clear-button"
  class="button elevated"
  type="button"
  on:click={click}
  aria-label="clear input"
>
  <IconX size={15} stroke={2} />
</button>
