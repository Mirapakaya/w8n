<script lang="ts">
  export let state: 'idle' | 'loading' | 'think' | 'check' = 'idle';
  export let disabled = false;
  export let onClick: () => void;

  $: glyph =
    state === 'loading'
      ? '...'
      : state === 'think'
        ? '?'
        : state === 'check'
          ? '!'
          : '>>';
</script>

<button
  id="download-button"
  class="button"
  type="button"
  aria-label="execute action"
  {disabled}
  on:click={onClick}
>
  <span id="download-state" aria-hidden="true">{glyph}</span>
</button>
