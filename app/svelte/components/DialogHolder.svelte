<script lang="ts">
  import { activeDialog, closeDialog } from '../state';
  import Meowbalt from './Meowbalt.svelte';

  let copied = false;

  function copyCode(text: string) {
    navigator.clipboard.writeText(text).catch(() => {});
    copied = true;
    setTimeout(() => (copied = false), 1800);
  }
</script>

{#if $activeDialog}
  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div
    class="cobalt-dialog-backdrop"
    on:click|self={closeDialog}
    role="presentation"
  >
    <div
      class="cobalt-dialog-box"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dialog-title"
    >
      {#if $activeDialog.meowbalt}
        <div class="dialog-meowbalt-wrap">
          <Meowbalt emotion={$activeDialog.meowbalt} />
        </div>
      {/if}

      {#if $activeDialog.title}
        <h2 id="dialog-title" class="dialog-title">{$activeDialog.title}</h2>
      {/if}

      {#if $activeDialog.bodyText}
        <div class="subtext dialog-body">{$activeDialog.bodyText}</div>
      {/if}

      {#if $activeDialog.codeText}
        <div class="dialog-code-box">
          <input
            type="text"
            readonly
            value={$activeDialog.codeText}
            on:click={(e) => (e.currentTarget as HTMLInputElement).select()}
          />
          <button
            type="button"
            class="button elevated"
            on:click={() => copyCode($activeDialog?.codeText || '')}
          >
            {copied ? 'copied' : 'copy'}
          </button>
        </div>
      {/if}

      {#if $activeDialog.buttons}
        <div class="dialog-buttons">
          {#each $activeDialog.buttons as btn}
            <button
              type="button"
              class="button"
              class:active={btn.main}
              on:click={() => {
                btn.action();
                closeDialog();
              }}
            >
              {btn.text}
            </button>
          {/each}
        </div>
      {/if}
    </div>
  </div>
{/if}

<style>
  .cobalt-dialog-backdrop {
    position: fixed;
    inset: 0;
    z-index: 100;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    background: var(--dialog-backdrop);
    backdrop-filter: blur(4px);
    -webkit-backdrop-filter: blur(4px);
  }

  .cobalt-dialog-box {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    max-width: 390px;
    width: 100%;
    padding: 18px;
    border-radius: 21px;
    background: var(--popup-bg);
    box-shadow:
      0 0 0 1px var(--popup-stroke) inset,
      0 18px 48px rgba(0, 0, 0, 0.45);
    text-align: center;
    animation: pressButton 0.22s ease-out;
  }

  .dialog-meowbalt-wrap :global(.melonbalt),
  .dialog-meowbalt-wrap :global(.meowbalt) {
    height: 112px;
  }

  .dialog-title {
    font-size: 18px;
  }

  .dialog-body {
    padding: 0 4px;
    text-align: center;
  }

  .dialog-code-box {
    display: flex;
    width: 100%;
    gap: 6px;
    align-items: center;
  }

  .dialog-code-box input {
    flex: 1;
    height: 36px;
    padding: 0 10px;
    border-radius: var(--border-radius);
    background: var(--primary);
    color: var(--secondary);
    border: 1.5px solid var(--input-border);
    font-size: 12.5px;
  }

  .dialog-buttons {
    display: flex;
    width: 100%;
    gap: 8px;
    margin-top: 4px;
  }

  .dialog-buttons .button {
    flex: 1;
    height: 38px;
  }
</style>
