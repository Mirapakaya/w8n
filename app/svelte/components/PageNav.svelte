<script lang="ts">
  export let pageName: string;
</script>

<div class="subnav-page">
  <div class="subnav-sidebar">
    <h1>{pageName}</h1>
    <div class="subnav-navigation" role="tablist">
      <slot name="navigation" />
    </div>
  </div>
  <div class="subnav-page-content">
    <slot name="content" />
  </div>
</div>
