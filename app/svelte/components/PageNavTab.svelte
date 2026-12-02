<script lang="ts">
  import { currentPath, navigate } from '../state';
  import IconChevronRight from '@tabler/icons-svelte/icons/chevron-right';

  export let path: string;
  export let title: string;
  export let icon: any;
  export let iconColor:
    | 'gray'
    | 'blue'
    | 'green'
    | 'magenta'
    | 'purple'
    | 'orange'
    | 'red' = 'gray';
  export let activeOverride: boolean | undefined = undefined;
  export let onSelect: (() => void) | undefined = undefined;

  $: isActive =
    activeOverride !== undefined ? activeOverride : $currentPath === path;

  function handleClick(e: MouseEvent) {
    e.preventDefault();
    if (onSelect) {
      onSelect();
    } else {
      navigate(path);
    }
  }
</script>

<a
  href={path}
  class="subnav-tab"
  class:active={isActive}
  role="tab"
  aria-selected={isActive}
  on:click={handleClick}
>
  <div class="subnav-tab-left">
    <div class="tab-icon" style="--icon-color: var(--{iconColor})">
      <svelte:component this={icon} size={18} stroke={1.8} />
    </div>
    <span class="subnav-tab-text">{title}</span>
  </div>
  <IconChevronRight size={17} stroke={1.8} />
</a>
