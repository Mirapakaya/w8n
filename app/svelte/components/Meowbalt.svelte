<script lang="ts">
  export let emotion: 'smile' | 'think' | 'question' | 'fast' | 'error' = 'smile';
  let loaded = false;
</script>

<img
  class="melonbalt {emotion}"
  class:loaded
  alt="w8n watermelon cat mascot ({emotion})"
  src="/melonbalt/{emotion}.png"
  width="180"
  height="152"
  on:load={() => (loaded = true)}
  on:error={() => (loaded = true)}
/>
