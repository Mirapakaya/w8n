<script lang="ts">
  import PageNav from '../components/PageNav.svelte';
  import PageNavSection from '../components/PageNavSection.svelte';
  import PageNavTab from '../components/PageNavTab.svelte';
  import Switcher from '../components/Switcher.svelte';
  import { settings, createDialog } from '../state';
  import {
    generateAesGcmKey,
    encryptTextAesGcm,
    decryptTextAesGcm,
  } from '../../src/lib/crypto';

  import IconSun from '@tabler/icons-svelte/icons/sun';
  import IconAccessible from '@tabler/icons-svelte/icons/accessible';
  import IconCpu from '@tabler/icons-svelte/icons/cpu';
  import IconShieldLock from '@tabler/icons-svelte/icons/shield-lock';
  import IconDatabaseOff from '@tabler/icons-svelte/icons/database-off';

  let section: 'appearance' | 'accessibility' | 'local' | 'privacy' | 'storage' =
    'appearance';
  let selfTestStatus = 'idle';

  async function runCryptoSelfTest() {
    selfTestStatus = 'testing...';
    try {
      const k = await generateAesGcmKey();
      const enc = await encryptTextAesGcm('w8n-aes-256-gcm-check', k);
      const dec = await decryptTextAesGcm(enc.ciphertextB64, enc.ivB64, k);
      selfTestStatus =
        dec === 'w8n-aes-256-gcm-check'
          ? 'passed (WebCrypto AES-256-GCM + W8NZ Gzip verified)'
          : 'failed';
    } catch (e: any) {
      selfTestStatus = `failed: ${e?.message || 'error'}`;
    }
  }

  function wipeLocalState() {
    window.localStorage.clear();
    window.sessionStorage.clear();
    createDialog({
      id: 'wiped',
      type: 'small',
      meowbalt: 'smile',
      title: 'local browser state wiped',
      bodyText: 'all local settings and cached browser state have been cleared.',
      buttons: [{ text: 'got it', main: true, action: () => {} }],
    });
  }
</script>

<PageNav pageName="settings">
  <svelte:fragment slot="navigation">
    <PageNavSection title="visual & behavior">
      <PageNavTab
        path="/settings"
        title="appearance"
        icon={IconSun}
        iconColor="orange"
        activeOverride={section === 'appearance'}
        onSelect={() => (section = 'appearance')}
      />
      <PageNavTab
        path="/settings"
        title="accessibility"
        icon={IconAccessible}
        iconColor="blue"
        activeOverride={section === 'accessibility'}
        onSelect={() => (section = 'accessibility')}
      />
    </PageNavSection>

    <PageNavSection title="cryptography & storage">
      <PageNavTab
        path="/settings"
        title="local processing"
        icon={IconCpu}
        iconColor="green"
        activeOverride={section === 'local'}
        onSelect={() => (section = 'local')}
      />
      <PageNavTab
        path="/settings"
        title="privacy defaults"
        icon={IconShieldLock}
        iconColor="purple"
        activeOverride={section === 'privacy'}
        onSelect={() => (section = 'privacy')}
      />
      <PageNavTab
        path="/settings"
        title="local storage"
        icon={IconDatabaseOff}
        iconColor="red"
        activeOverride={section === 'storage'}
        onSelect={() => (section = 'storage')}
      />
    </PageNavSection>
  </svelte:fragment>

  <svelte:fragment slot="content">
    {#if section === 'appearance'}
      <div class="settings-stack">
        <div class="settings-card">
          <h3>theme</h3>
          <Switcher
            description="auto switches between dark and light themes depending on your system display mode."
          >
            {#each ['auto', 'dark', 'light'] as t}
              <button
                type="button"
                class="button"
                class:active={$settings.theme === t}
                on:click={() => ($settings.theme = t as any)}
              >
                <span>{t}</span>
              </button>
            {/each}
          </Switcher>
        </div>

        <div class="settings-card">
          <h3>default omnibox mode</h3>
          <Switcher
            description="choose what the home omnibox does when you paste text or a code."
          >
            {#each ['auto', 'note', 'warp', 'link'] as m}
              <button
                type="button"
                class="button"
                class:active={$settings.defaultMode === m}
                on:click={() => ($settings.defaultMode = m as any)}
              >
                <span>{m}</span>
              </button>
            {/each}
          </Switcher>
        </div>
      </div>
    {:else if section === 'accessibility'}
      <div class="settings-stack">
        <div class="settings-card">
          <h3>reduce motion</h3>
          <Switcher
            description="disables non-essential popover and button scale transitions."
          >
            <button
              type="button"
              class="button"
              class:active={!$settings.reduceMotion}
              on:click={() => ($settings.reduceMotion = false)}
            >
              <span>default</span>
            </button>
            <button
              type="button"
              class="button"
              class:active={$settings.reduceMotion}
              on:click={() => ($settings.reduceMotion = true)}
            >
              <span>reduced</span>
            </button>
          </Switcher>
        </div>
      </div>
    {:else if section === 'local'}
      <div class="settings-stack">
        <div class="settings-card">
          <h3>browser webcrypto engine</h3>
          <div class="subtext" style="padding: 0;">
            w8n uses the native browser WebCrypto API (AES-256-GCM + PBKDF2-SHA256) and CompressionStream (W8NZ Gzip) before sending any payload.
          </div>
          <div style="display: flex; align-items: center; gap: 10px;">
            <button
              type="button"
              class="button active"
              on:click={runCryptoSelfTest}
            >
              run self-test
            </button>
            <span class="subtext" style="padding: 0;">{selfTestStatus}</span>
          </div>
        </div>
      </div>
    {:else if section === 'privacy'}
      <div class="settings-stack">
        <div class="settings-card">
          <h3>burn after reading by default</h3>
          <Switcher
            description="immediately purges ghost notes and warp drops from SQLite WAL / blob storage upon first consumption."
          >
            <button
              type="button"
              class="button"
              class:active={$settings.burnAfterReading}
              on:click={() => ($settings.burnAfterReading = true)}
            >
              <span>enabled</span>
            </button>
            <button
              type="button"
              class="button"
              class:active={!$settings.burnAfterReading}
              on:click={() => ($settings.burnAfterReading = false)}
            >
              <span>ttl only</span>
            </button>
          </Switcher>
        </div>

        <div class="settings-card">
          <h3>default retention ttl</h3>
          <Switcher
            description="all ephemeral items are swept automatically every 60 seconds and capped at 96 hours maximum."
          >
            {#each [1, 6, 24, 96] as h}
              <button
                type="button"
                class="button"
                class:active={$settings.ttlHours === h}
                on:click={() => ($settings.ttlHours = h)}
              >
                <span>{h}h</span>
              </button>
            {/each}
          </Switcher>
        </div>
      </div>
    {:else}
      <div class="settings-stack">
        <div class="settings-card">
          <h3>wipe local browser storage</h3>
          <div class="subtext" style="padding: 0;">
            clears all local preferences and session keys stored in this browser tab.
          </div>
          <button
            type="button"
            class="button active"
            style="width: fit-content;"
            on:click={wipeLocalState}
          >
            reset local storage
          </button>
        </div>
      </div>
    {/if}
  </svelte:fragment>
</PageNav>

<style>
  .settings-stack {
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding-top: 8px;
  }

  .settings-card {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 14px;
    border-radius: var(--border-radius);
    background: var(--button);
    box-shadow: var(--button-box-shadow);
  }
</style>
