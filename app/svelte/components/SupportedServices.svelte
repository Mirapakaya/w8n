<script lang="ts">
  import PopoverContainer from './PopoverContainer.svelte';
  import { navigate } from '../state';
  import IconPlus from '@tabler/icons-svelte/icons/plus';

  let expanded = false;

  const services: { label: string; path: string }[] = [
    { label: 'ghost notes', path: '/notes' },
    { label: 'warp share', path: '/files' },
    { label: 'file converter', path: '/convert' },
    { label: 'code paste', path: '/paste' },
    { label: 'dead drop chat', path: '/chat' },
    { label: 'burner mail', path: '/mail' },
    { label: 'link trimmer', path: '/links' },
    { label: 'password forge', path: '/passwords' },
    { label: 'qr studio', path: '/qr' },
    { label: 'p2p meet', path: '/meet' },
    { label: 'collab board', path: '/board' },
    { label: 'voice memo', path: '/voice' },
    { label: 'screen studio', path: '/screen' },
  ];

  function openService(path: string) {
    expanded = false;
    navigate(path);
  }
</script>

<div id="supported-services" class:expanded>
  <button
    id="services-button"
    class="button"
    type="button"
    aria-label="supported services"
    aria-expanded={expanded}
    on:click={() => (expanded = !expanded)}
  >
    <div class="expand-icon">
      <IconPlus size={16} stroke={2} />
    </div>
    <span>supported services</span>
  </button>

  <PopoverContainer id="services-popover" {expanded}>
    <div id="services-container">
      {#each services as srv}
        <button
          type="button"
          class="service-item"
          on:click={() => openService(srv.path)}
        >
          {srv.label}
        </button>
      {/each}
    </div>
    <div class="subtext" style="padding: 0;">
      all payloads are encrypted client-side in your browser before transit or processed 100% locally.
    </div>
  </PopoverContainer>
</div>
