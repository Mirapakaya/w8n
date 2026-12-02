<script lang="ts">
  import Switcher from './Switcher.svelte';
  import OmniboxIcon from './OmniboxIcon.svelte';
  import DownloadButton from './DownloadButton.svelte';
  import ClearButton from './ClearButton.svelte';
  import IconClipboard from '@tabler/icons-svelte/icons/clipboard';
  import IconLock from '@tabler/icons-svelte/icons/lock';
  import IconRefresh from '@tabler/icons-svelte/icons/refresh';
  import IconLink from '@tabler/icons-svelte/icons/link';
  import IconSparkles from '@tabler/icons-svelte/icons/wand';
  import { createDialog, navigate, settings } from '../state';
  import { generateAesGcmKey, encryptTextAesGcm } from '../../src/lib/crypto';

  export let emotion: 'smile' | 'think' | 'question' | 'fast' | 'error' = 'smile';

  let linkInput = '';
  let inputFocused = false;
  let mode: 'auto' | 'note' | 'warp' | 'link' = $settings.defaultMode || 'auto';
  let loading = false;
  let linkArea: HTMLInputElement;

  $: trimmed = linkInput.trim();
  $: downloadable = trimmed.length > 0;
  $: detectedMode =
    mode !== 'auto'
      ? mode
      : /^[A-Z0-9]{6}$/i.test(trimmed)
        ? 'warp'
        : /^https?:\/\/\S+$/i.test(trimmed)
          ? 'link'
          : 'note';

  $: if (loading) {
    emotion = 'fast';
  } else if (trimmed.length > 0 && detectedMode === 'warp') {
    emotion = 'question';
  } else if (inputFocused) {
    emotion = 'think';
  } else {
    emotion = 'smile';
  }

  async function pasteClipboard() {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        linkInput = text;
        linkArea?.focus();
      }
    } catch {
      linkArea?.focus();
    }
  }

  async function executeAction() {
    if (!downloadable || loading) return;
    loading = true;
    emotion = 'fast';

    try {
      if (detectedMode === 'warp') {
        const code = trimmed.toUpperCase();
        const res = await fetch(`/api/v1/share/info/${encodeURIComponent(code)}`);
        if (!res.ok) {
          emotion = 'error';
          createDialog({
            id: 'warp-error',
            type: 'small',
            meowbalt: 'error',
            title: 'warp code not found',
            bodyText: `couldn't find an active warp drop with code "${code}". it may have expired or burned after download.`,
            buttons: [
              {
                text: 'open warp share',
                main: false,
                action: () => navigate('/files'),
              },
              {
                text: 'got it',
                main: true,
                action: () => {},
              },
            ],
          });
          loading = false;
          return;
        }
        loading = false;
        navigate(`/d/${code}`);
        return;
      }

      if (detectedMode === 'link') {
        const res = await fetch('/api/v1/link/shorten', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: trimmed }),
        });
        const data = await res.json();
        if (!res.ok || !data?.slug) {
          emotion = 'error';
          createDialog({
            id: 'link-error',
            type: 'small',
            meowbalt: 'error',
            title: 'link trim failed',
            bodyText:
              data?.error ||
              'that URL could not be shortened (loopback and private network URLs are blocked).',
            buttons: [
              {
                text: 'got it',
                main: true,
                action: () => {},
              },
            ],
          });
          loading = false;
          return;
        }
        const shortUrl = data.shortUrl || `${window.location.origin}/l/${data.slug}`;
        linkInput = '';
        emotion = 'smile';
        createDialog({
          id: 'link-ready',
          type: 'small',
          meowbalt: 'smile',
          title: 'trimmed link ready',
          bodyText: 'your privacy-guarded short link is ready to share.',
          codeText: shortUrl,
          buttons: [
            {
              text: 'copy link',
              main: true,
              action: () => {
                navigator.clipboard.writeText(shortUrl).catch(() => {});
              },
            },
          ],
        });
        loading = false;
        return;
      }

      // Default: create client-side AES-256-GCM encrypted Ghost Note via /api/v1/ghost/create
      const key = await generateAesGcmKey();
      const { ciphertextB64, ivB64 } = await encryptTextAesGcm(trimmed, key);
      const res = await fetch('/api/v1/ghost/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ciphertext: ciphertextB64,
          iv: ivB64,
          burnAfterRead: $settings.burnAfterReading,
          ttlHours: $settings.ttlHours,
        }),
      });
      const data = await res.json();
      const noteCode = data?.code || data?.id;
      if (!res.ok || !noteCode) {
        throw new Error(data?.error || 'failed to store encrypted note');
      }
      const noteUrl = `${window.location.origin}/g/${noteCode}#${key}`;
      linkInput = '';
      emotion = 'smile';
      createDialog({
        id: 'ghost-ready',
        type: 'small',
        meowbalt: 'smile',
        title: 'encrypted ghost note sealed',
        bodyText:
          'the AES-256-GCM key lives only in the #fragment after the hash and was never sent to the server.',
        codeText: noteUrl,
        buttons: [
          {
            text: 'open note',
            main: false,
            action: () => {
              window.history.pushState({}, '', `/g/${noteCode}#${key}`);
              navigate(`/g/${noteCode}`);
            },
          },
          {
            text: 'copy link',
            main: true,
            action: () => {
              navigator.clipboard.writeText(noteUrl).catch(() => {});
            },
          },
        ],
      });
    } catch (err: any) {
      emotion = 'error';
      createDialog({
        id: 'omnibox-error',
        type: 'small',
        meowbalt: 'error',
        title: 'something went wrong',
        bodyText: err?.message || 'unable to complete the operation right now.',
        buttons: [
          {
            text: 'got it',
            main: true,
            action: () => {},
          },
        ],
      });
    } finally {
      loading = false;
    }
  }
</script>

<div id="omnibox">
  <div
    id="input-container"
    class:focused={inputFocused}
    class:downloadable
    class:clear-visible={linkInput.length > 0}
  >
    <OmniboxIcon mode={detectedMode} />
    <input
      id="link-area"
      bind:value={linkInput}
      bind:this={linkArea}
      on:keydown={(e) => {
        if (e.key === 'Enter' && downloadable) executeAction();
      }}
      on:focus={() => (inputFocused = true)}
      on:blur={() => (inputFocused = false)}
      placeholder={mode === 'warp'
        ? 'enter 6-digit warp code'
        : mode === 'link'
          ? 'paste public URL to trim'
          : mode === 'note'
            ? 'type secret note to seal'
            : 'paste link, warp code, or note'}
      autocomplete="off"
      spellcheck="false"
      aria-label="paste link, warp code, or secret note"
    />
    {#if linkInput.length > 0}
      <ClearButton
        click={() => {
          linkInput = '';
          linkArea?.focus();
        }}
      />
    {/if}
    {#if downloadable}
      <DownloadButton
        state={loading ? 'loading' : 'idle'}
        disabled={!downloadable || loading}
        onClick={executeAction}
      />
    {/if}
  </div>

  <div id="action-container">
    <Switcher>
      <button
        type="button"
        class="button"
        class:active={mode === 'auto'}
        on:click={() => (mode = 'auto')}
      >
        <IconSparkles size={17} stroke={1.75} />
        <span>auto</span>
      </button>
      <button
        type="button"
        class="button"
        class:active={mode === 'note'}
        on:click={() => (mode = 'note')}
      >
        <IconLock size={17} stroke={1.75} />
        <span>ghost</span>
      </button>
      <button
        type="button"
        class="button"
        class:active={mode === 'warp'}
        on:click={() => (mode = 'warp')}
      >
        <IconRefresh size={17} stroke={1.75} />
        <span>warp</span>
      </button>
      <button
        type="button"
        class="button"
        class:active={mode === 'link'}
        on:click={() => (mode = 'link')}
      >
        <IconLink size={17} stroke={1.75} />
        <span>trim</span>
      </button>
    </Switcher>

    <div class="action-buttons" style="display: flex; gap: 6px;">
      <button
        id="paste-button"
        class="button"
        type="button"
        on:click={pasteClipboard}
      >
        <IconClipboard size={17} stroke={1.75} />
        <span id="paste-desktop-text">paste</span>
        <span id="paste-mobile-text">paste from clipboard</span>
      </button>
    </div>
  </div>
</div>
