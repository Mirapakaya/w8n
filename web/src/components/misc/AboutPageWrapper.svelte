<!-- SPDX-License-Identifier: CC-BY-NC-SA-4.0 -->
<!-- Workaround for https://github.com/pngwn/MDsveX/issues/116 -->
<script lang="ts" context="module">
    import a from "$components/misc/OuterLink.svelte";
    export { a };
</script>

<div class="long-text about">
    <slot></slot>
</div>
