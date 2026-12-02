<script lang="ts">
  import Meowbalt from './Meowbalt.svelte';
  export let acceptTypes: string[] = [];
  export let title = 'choose a file or drag it here';
  export let onFileSelected: (files: FileList) => void;

  let fileInput: HTMLInputElement;
  let dragging = false;

  function handleDrop(e: DragEvent) {
    e.preventDefault();
    dragging = false;
    if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
      onFileSelected(e.dataTransfer.files);
    }
  }
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
  class="open-file-container"
  on:dragover|preventDefault={() => (dragging = true)}
  on:dragleave={() => (dragging = false)}
  on:drop={handleDrop}
>
  <input
    type="file"
    style="display: none"
    accept={acceptTypes.map((a) => `.${a}`).join(',')}
    bind:this={fileInput}
    on:change={() => {
      if (fileInput?.files && fileInput.files.length > 0) {
        onFileSelected(fileInput.files);
      }
    }}
  />

  <Meowbalt emotion={dragging ? 'fast' : 'smile'} />

  <button
    class="button open-file-button"
    type="button"
    on:click={() => fileInput?.click()}
  >
    <div class="dashed-stroke" aria-hidden="true">
      <svg width="100%" height="100%">
        <rect
          width="100%"
          height="100%"
          fill="none"
          rx="24"
          ry="24"
          stroke="#333"
          stroke-width="3"
          stroke-dasharray="6, 14"
          stroke-dashoffset="0"
          stroke-linecap="square"
        />
      </svg>
    </div>

    <div class="open-file-text">
      <h2 class="open-title">{title}</h2>
      <div class="subtext accept-list">
        {acceptTypes.join(', ')}
      </div>
    </div>
  </button>
</div>
