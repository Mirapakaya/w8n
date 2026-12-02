<script lang="ts">
  import Meowbalt from '../components/Meowbalt.svelte';
  import Switcher from '../components/Switcher.svelte';
  import { createDialog, currentPath, navigate } from '../state';
  import {
    generateAesGcmKey,
    encryptTextAesGcm,
    decryptTextAesGcm,
  } from '../../src/lib/crypto';
  import { onMount } from 'svelte';

  let noteText = '';
  let burnAfterReading = true;
  let ttlHours = 24;
  let saving = false;

  let readingId = '';
  let decryptedNote = '';
  let readError = '';

  async function loadGhostNote(id: string) {
    readingId = id;
    decryptedNote = '';
    readError = '';
    try {
      const hashKey = window.location.hash.slice(1);
      if (!hashKey) {
        readError =
          'missing #key fragment in URL. client-encrypted notes cannot be decrypted without the fragment key.';
        return;
      }
      const res = await fetch(`/api/v1/ghost/read/${encodeURIComponent(id)}`, {
        method: 'POST',
      });
      if (!res.ok) {
        readError = 'this ghost note has already burned or expired.';
        return;
      }
      const data = await res.json();
      decryptedNote = await decryptTextAesGcm(data.ciphertext, data.iv, hashKey);
    } catch (err: any) {
      readError =
        err?.message || 'decryption failed — key fragment does not match ciphertext.';
    }
  }

  onMount(() => {
    const m = $currentPath.match(/^\/g\/([A-Za-z0-9_-]+)/);
    if (m?.[1]) {
      loadGhostNote(m[1]);
    }
  });

  $: {
    const m = $currentPath.match(/^\/g\/([A-Za-z0-9_-]+)/);
    if (m?.[1] && m[1] !== readingId) {
      loadGhostNote(m[1]);
    }
  }

  async function sealNote() {
    if (!noteText.trim() || saving) return;
    saving = true;
    try {
      const key = await generateAesGcmKey();
      const { ciphertextB64, ivB64, savedPercent } = await encryptTextAesGcm(
        noteText.trim(),
        key
      );
      const res = await fetch('/api/v1/ghost/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ciphertext: ciphertextB64,
          iv: ivB64,
          burnAfterRead: burnAfterReading,
          ttlHours,
        }),
      });
      const data = await res.json();
      const code = data?.code || data?.id;
      if (!res.ok || !code) {
        throw new Error(data?.error || 'failed to store encrypted note');
      }
      const url = `${window.location.origin}/g/${code}#${key}`;
      noteText = '';
      createDialog({
        id: 'note-sealed',
        type: 'small',
        meowbalt: 'smile',
        title: 'ghost note sealed',
        bodyText: `encrypted in-browser with W8NZ Gzip (${savedPercent}% saved) + AES-256-GCM.`,
        codeText: url,
        buttons: [
          {
            text: 'open note',
            main: false,
            action: () => {
              window.history.pushState({}, '', `/g/${code}#${key}`);
              navigate(`/g/${code}`);
            },
          },
          {
            text: 'copy link',
            main: true,
            action: () => {
              navigator.clipboard.writeText(url).catch(() => {});
            },
          },
        ],
      });
    } catch (err: any) {
      createDialog({
        id: 'note-err',
        type: 'small',
        meowbalt: 'error',
        title: 'could not seal note',
        bodyText: err?.message || 'error communicating with server.',
        buttons: [{ text: 'got it', main: true, action: () => {} }],
      });
    } finally {
      saving = false;
    }
  }
</script>

<div id="ghost-page-container" class="center-column-container">
  <div class="ghost-top">
    <Switcher>
      <button
        type="button"
        class="button"
        class:active={burnAfterReading}
        on:click={() => (burnAfterReading = true)}
      >
        <span>burn on first read</span>
      </button>
      <button
        type="button"
        class="button"
        class:active={!burnAfterReading}
        on:click={() => (burnAfterReading = false)}
      >
        <span>ttl ({ttlHours}h)</span>
      </button>
    </Switcher>
  </div>

  <div class="ghost-center">
    <Meowbalt
      emotion={readError ? 'error' : saving ? 'fast' : noteText.length > 0 ? 'think' : 'smile'}
    />

    {#if readingId}
      <div class="ghost-box">
        <h3>ghost note #{readingId}</h3>
        {#if readError}
          <div class="subtext" style="color: var(--red); padding: 0;">{readError}</div>
        {:else if decryptedNote}
          <pre class="ghost-decrypted">{decryptedNote}</pre>
        {:else}
          <div class="subtext" style="padding: 0;">decrypting in browser...</div>
        {/if}
        <button
          type="button"
          class="button active"
          on:click={() => {
            readingId = '';
            navigate('/notes');
          }}
        >
          write new ghost note
        </button>
      </div>
    {:else}
      <div class="ghost-box">
        <textarea
          class="ghost-textarea"
          bind:value={noteText}
          rows="5"
          placeholder="type or paste secret note... compressed with W8NZ Gzip and encrypted with AES-256-GCM before leaving your browser."
        ></textarea>
        <div class="ghost-actions">
          <span class="subtext" style="padding: 0;"
            >{noteText.length} chars · key stays in #fragment</span
          >
          <button
            type="button"
            class="button active"
            disabled={!noteText.trim() || saving}
            on:click={sealNote}
          >
            {saving ? 'sealing...' : 'seal ghost note >>'}
          </button>
        </div>
      </div>
    {/if}
  </div>

  <div class="subtext" style="text-align: center; padding-bottom: 6px;">
    the server only receives opaque AES-256-GCM ciphertext + 96-bit IV and never sees the #key fragment.
  </div>
</div>

<style>
  #ghost-page-container {
    padding: var(--padding);
    overflow-y: auto;
  }

  .ghost-top {
    display: flex;
    justify-content: center;
    padding-top: 4px;
  }

  .ghost-center {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 14px;
    width: 100%;
    max-width: 600px;
  }

  .ghost-box {
    display: flex;
    flex-direction: column;
    gap: 10px;
    width: 100%;
  }

  .ghost-textarea {
    width: 100%;
    padding: 12px;
    border-radius: var(--border-radius);
    background: transparent;
    color: var(--secondary);
    border: 1.5px solid var(--input-border);
    font-size: 14px;
    resize: vertical;
    outline: none;
  }

  .ghost-textarea:focus {
    border-color: var(--secondary);
  }

  .ghost-actions {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .ghost-decrypted {
    margin: 0;
    padding: 12px;
    border-radius: var(--border-radius);
    background: var(--button);
    color: var(--secondary);
    font-size: 13.5px;
    white-space: pre-wrap;
    user-select: text;
    -webkit-user-select: text;
  }
</style>
