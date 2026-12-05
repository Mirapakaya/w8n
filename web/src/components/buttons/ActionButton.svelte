<!-- SPDX-License-Identifier: CC-BY-NC-SA-4.0 -->
<script lang="ts">
    export let id: string;
    export let active = false;
    export let elevated = false;
    export let disabled = false;
    export let ariaLabel: string | undefined = undefined;
    export let ariaPressed: boolean | undefined = undefined;
    export let className = "";
    export let click: () => void = () => {};
</script>

<button
    id="button-{id}"
    type="button"
    class="button {className}"
    class:active
    class:elevated
    {disabled}
    aria-label={ariaLabel}
    aria-pressed={ariaPressed}
    on:click={click}
>
    <slot></slot>
</button>
