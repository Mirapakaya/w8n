<script lang="ts">
  import CobaltLogo from './CobaltLogo.svelte';
  import SidebarTab from './SidebarTab.svelte';

  import IconLock from '@tabler/icons-svelte/icons/lock';
  import IconFile from '@tabler/icons-svelte/icons/file';
  import IconRefresh from '@tabler/icons-svelte/icons/refresh';
  import IconNotes from '@tabler/icons-svelte/icons/notes';
  import IconGridDots from '@tabler/icons-svelte/icons/grid-dots';
  import IconSettings from '@tabler/icons-svelte/icons/settings';
  import IconInfoCircle from '@tabler/icons-svelte/icons/info-circle';
</script>

<nav id="sidebar" aria-label="navigation">
  <CobaltLogo />
  <div id="sidebar-tabs">
    <div class="sidebar-inner-container" role="tablist">
      <SidebarTab name="seal" path="/" icon={IconLock} />
      <SidebarTab
        name="convert"
        path="/convert"
        matchPaths={['/remux']}
        icon={IconFile}
      />
      <SidebarTab
        name="warp"
        path="/files"
        matchPaths={['/d']}
        icon={IconRefresh}
        beta={true}
      />
      <SidebarTab
        name="ghost"
        path="/notes"
        matchPaths={['/g']}
        icon={IconNotes}
      />
      <SidebarTab
        name="tools"
        path="/app"
        matchPaths={[
          '/services',
          '/tools',
          '/paste',
          '/chat',
          '/mail',
          '/links',
          '/passwords',
          '/qr',
          '/meet',
          '/board',
          '/voice',
          '/screen',
          '/portfolio'
        ]}
        icon={IconGridDots}
      />
    </div>
    <div class="sidebar-inner-container" role="tablist">
      <SidebarTab
        name="settings"
        path="/settings"
        matchPaths={['/more']}
        icon={IconSettings}
      />
      <SidebarTab
        name="about"
        path="/about"
        matchPaths={[
          '/privacy',
          '/terms',
          '/security',
          '/retention',
          '/acceptable-use',
          '/cookies',
          '/subprocessors',
          '/contact'
        ]}
        icon={IconInfoCircle}
      />
    </div>
  </div>
</nav>
