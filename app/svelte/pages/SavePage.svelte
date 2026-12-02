<script lang="ts">
  import SupportedServices from '../components/SupportedServices.svelte';
  import Meowbalt from '../components/Meowbalt.svelte';
  import Omnibox from '../components/Omnibox.svelte';
  import { navigate } from '../state';

  let emotion: 'smile' | 'think' | 'question' | 'fast' | 'error' = 'smile';
</script>

<div id="cobalt-save-container" class="center-column-container">
  <SupportedServices />
  <div id="cobalt-save">
    <Meowbalt {emotion} />
    <Omnibox bind:emotion />
  </div>
  <div id="terms-note">
    by using w8n, you agree to the
    <a
      href="/terms"
      on:click|preventDefault={() => navigate('/terms')}>terms</a
    >
    &amp;
    <a
      href="/privacy"
      on:click|preventDefault={() => navigate('/privacy')}>privacy policy</a
    >
    · Phireox Technologies Pvt Ltd
  </div>
</div>
