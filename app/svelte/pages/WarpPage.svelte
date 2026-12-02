<script lang="ts">
  import FileReceiver from '../components/FileReceiver.svelte';
  import Switcher from '../components/Switcher.svelte';
  import { createDialog, currentPath, navigate } from '../state';
  import {
    generateAesGcmKey,
    encryptBytesAesGcm,
    decryptBytesAesGcm,
  } from '../../src/lib/crypto';
  import { onMount } from 'svelte';

  const acceptTypes = ['zip', 'pdf', 'png', 'jpg', 'txt', 'json', 'csv', 'md', 'bin'];

  let lookupCode = '';
  let uploading = false;
  let burnAfterDownload = true;
  let activeShare: any = null;
  let shareKey = '';

  async function inspectCode(code: string) {
    const clean = code.trim().toUpperCase();
    if (!clean) return;
    try {
      const res = await fetch(`/api/v1/share/info/${encodeURIComponent(clean)}`);
      if (!res.ok) {
        createDialog({
          id: 'warp-missing',
          type: 'small',
          meowbalt: 'error',
          title: 'warp drop not found',
          bodyText: `no active warp drop exists for code "${clean}".`,
          buttons: [{ text: 'got it', main: true, action: () => {} }],
        });
        return;
      }
      activeShare = await res.json();
      if (window.location.hash.length > 1) {
        shareKey = window.location.hash.slice(1);
      }
    } catch {
      // ignore
    }
  }

  onMount(() => {
    const m = $currentPath.match(/^\/d\/([A-Za-z0-9]+)/);
    if (m?.[1]) {
      lookupCode = m[1].toUpperCase();
      inspectCode(lookupCode);
    }
  });

  async function handleUpload(files: FileList) {
    const file = files[0];
    if (!file || uploading) return;
    uploading = true;

    try {
      const key = await generateAesGcmKey();
      const rawBytes = new Uint8Array(await file.arrayBuffer());
      const { ciphertextBytes, ivB64 } = await encryptBytesAesGcm(rawBytes, key);

      const form = new FormData();
      const encBlob = new Blob([ciphertextBytes], { type: 'application/octet-stream' });
      form.append('files', encBlob, file.name);
      form.append('encrypted', 'true');
      form.append('iv', ivB64);

      const res = await fetch('/api/v1/share/upload', {
        method: 'POST',
        body: form,
      });
      const data = await res.json();
      if (!res.ok || !data?.code) {
        throw new Error(data?.error || 'upload rejected');
      }

      const shareUrl = `${window.location.origin}/d/${data.code}#${key}`;
      createDialog({
        id: 'warp-created',
        type: 'small',
        meowbalt: 'smile',
        title: `warp code: ${data.code}`,
        bodyText:
          'your file was encrypted with AES-256-GCM in your browser. share the full link including the #key fragment.',
        codeText: shareUrl,
        buttons: [
          {
            text: 'open drop',
            main: false,
            action: () => {
              window.history.pushState({}, '', `/d/${data.code}#${key}`);
              shareKey = key;
              inspectCode(data.code);
            },
          },
          {
            text: 'copy link',
            main: true,
            action: () => {
              navigator.clipboard.writeText(shareUrl).catch(() => {});
            },
          },
        ],
      });
    } catch (err: any) {
      createDialog({
        id: 'warp-upload-err',
        type: 'small',
        meowbalt: 'error',
        title: 'warp upload failed',
        bodyText: err?.message || 'could not encrypt and upload file.',
        buttons: [{ text: 'got it', main: true, action: () => {} }],
      });
    } finally {
      uploading = false;
    }
  }

  async function downloadEncryptedFile() {
    if (!activeShare?.code) return;
    try {
      const res = await fetch(`/api/v1/share/download/${encodeURIComponent(activeShare.code)}`);
      if (!res.ok) throw new Error('download expired or burned');
      const cipherBuf = new Uint8Array(await res.arrayBuffer());
      let outBytes = cipherBuf;
      if (shareKey && activeShare.iv) {
        outBytes = await decryptBytesAesGcm(cipherBuf, activeShare.iv, shareKey);
      }
      const blob = new Blob([outBytes], { type: 'application/octet-stream' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = activeShare.fileName || `warp-${activeShare.code}.bin`;
      a.click();

      if (burnAfterDownload) {
        await fetch(`/api/v1/share/${encodeURIComponent(activeShare.code)}`, {
          method: 'DELETE',
        }).catch(() => {});
      }
    } catch (err: any) {
      createDialog({
        id: 'warp-dl-err',
        type: 'small',
        meowbalt: 'error',
        title: 'decryption or download failed',
        bodyText: err?.message || 'verify the #key fragment in the link.',
        buttons: [{ text: 'got it', main: true, action: () => {} }],
      });
    }
  }
</script>

<div id="warp-page-container" class="center-column-container">
  <div class="warp-top-controls">
    <Switcher>
      <button
        type="button"
        class="button"
        class:active={burnAfterDownload}
        on:click={() => (burnAfterDownload = true)}
      >
        <span>burn after download</span>
      </button>
      <button
        type="button"
        class="button"
        class:active={!burnAfterDownload}
        on:click={() => (burnAfterDownload = false)}
      >
        <span>keep for 24h</span>
      </button>
    </Switcher>
  </div>

  <div class="warp-center">
    {#if activeShare}
      <div class="warp-card">
        <h2>warp drop #{activeShare.code}</h2>
        <div class="subtext" style="padding: 0;">
          {activeShare.fileName || 'encrypted-payload.bin'} ({activeShare.size || 0} bytes)
        </div>
        <input
          class="warp-key-input"
          type="text"
          bind:value={shareKey}
          placeholder="paste decryption key from #fragment"
        />
        <div style="display: flex; gap: 8px; width: 100%;">
          <button
            type="button"
            class="button"
            style="flex: 1;"
            on:click={() => {
              activeShare = null;
              navigate('/files');
            }}
          >
            back
          </button>
          <button
            type="button"
            class="button active"
            style="flex: 1;"
            on:click={downloadEncryptedFile}
          >
            decrypt &amp; save
          </button>
        </div>
      </div>
    {:else}
      <FileReceiver
        {acceptTypes}
        title={uploading ? 'encrypting & uploading...' : 'choose a file to warp or drag it here'}
        onFileSelected={handleUpload}
      />

      <div class="warp-code-bar">
        <input
          type="text"
          maxlength="10"
          bind:value={lookupCode}
          placeholder="have a 6-digit warp code?"
          on:keydown={(e) => {
            if (e.key === 'Enter') inspectCode(lookupCode);
          }}
        />
        <button
          type="button"
          class="button elevated"
          on:click={() => inspectCode(lookupCode)}
        >
          open drop
        </button>
      </div>
    {/if}
  </div>

  <div class="subtext" style="text-align: center; padding-bottom: 6px;">
    files are encrypted in-browser with AES-256-GCM before upload. max 25 MB per drop.
  </div>
</div>

<style>
  #warp-page-container {
    padding: var(--padding);
    overflow-y: auto;
  }

  .warp-top-controls {
    display: flex;
    justify-content: center;
    padding-top: 4px;
  }

  .warp-center {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
    width: 100%;
    max-width: 460px;
  }

  .warp-code-bar {
    display: flex;
    gap: 6px;
    width: 100%;
    max-width: 340px;
  }

  .warp-code-bar input,
  .warp-key-input {
    flex: 1;
    height: 38px;
    padding: 0 12px;
    border-radius: var(--border-radius);
    background: transparent;
    color: var(--secondary);
    border: 1.5px solid var(--input-border);
    font-size: 13.5px;
  }

  .warp-card {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    width: 100%;
    padding: 18px;
    border-radius: 18px;
    background: var(--button);
    box-shadow: var(--button-box-shadow);
  }
</style>
