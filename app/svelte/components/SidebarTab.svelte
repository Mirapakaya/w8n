<script lang="ts">
  import { currentPath, navigate } from '../state';

  export let name: string;
  export let path: string;
  export let icon: any;
  export let beta = false;
  export let matchPaths: string[] = [];

  let tabElement: HTMLAnchorElement;

  $: isActive =
    path === '/'
      ? $currentPath === '/'
      : $currentPath === path ||
        $currentPath.startsWith(path + '/') ||
        matchPaths.some((p) => $currentPath === p || $currentPath.startsWith(p + '/'));

  function handleClick(e: MouseEvent) {
    e.preventDefault();
    navigate(path);
    tabElement?.scrollIntoView({ inline: 'center', behavior: 'smooth' });
  }
</script>

<a
  href={path}
  class="sidebar-tab"
  class:active={isActive}
  data-tab-name={name}
  aria-current={isActive ? 'page' : undefined}
  on:click={handleClick}
  bind:this={tabElement}
>
  <svelte:component this={icon} />
  {#if beta}
    <span class="beta-sign">β</span>
  {/if}
  <span class="tab-title">{name}</span>
</a>
