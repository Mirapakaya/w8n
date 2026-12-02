<script lang="ts">
  import Sidebar from './components/Sidebar.svelte';
  import DialogHolder from './components/DialogHolder.svelte';
  import SavePage from './pages/SavePage.svelte';
  import RemuxPage from './pages/RemuxPage.svelte';
  import WarpPage from './pages/WarpPage.svelte';
  import NotesPage from './pages/NotesPage.svelte';
  import ToolsPage from './pages/ToolsPage.svelte';
  import SettingsPage from './pages/SettingsPage.svelte';
  import AboutPage from './pages/AboutPage.svelte';
  import { currentPath, settings } from './state';

  $: path = $currentPath;
</script>

<div
  id="cobalt"
  data-reduce-motion={$settings.reduceMotion}
>
  <DialogHolder />
  <Sidebar />
  <main id="content">
    {#if path === '/'}
      <SavePage />
    {:else if path === '/remux' || path === '/convert'}
      <RemuxPage />
    {:else if path === '/files' || path.startsWith('/d/')}
      <WarpPage />
    {:else if path === '/notes' || path.startsWith('/g/')}
      <NotesPage />
    {:else if path === '/settings' || path === '/more'}
      <SettingsPage />
    {:else if path === '/about' || path === '/privacy' || path === '/terms' || path === '/security' || path === '/retention' || path === '/acceptable-use' || path === '/cookies' || path === '/subprocessors' || path === '/contact'}
      <AboutPage />
    {:else}
      <ToolsPage />
    {/if}
  </main>
</div>
