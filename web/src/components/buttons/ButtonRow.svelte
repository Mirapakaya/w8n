<!-- SPDX-License-Identifier: CC-BY-NC-SA-4.0 -->
<div class="button-row">
    <slot></slot>
</div>

<style>
    .button-row {
        display: flex;
        flex-direction: row;
        align-items: stretch;
        gap: 6px;
        width: 100%;
        min-width: 0;
    }

    .button-row > :global(*) {
        flex: 1 1 0;
        min-width: 0;
    }

    @media screen and (max-width: 420px) {
        .button-row {
            flex-direction: column;
        }

        .button-row > :global(*) {
            flex: 1 1 auto;
            width: 100%;
        }
    }
</style>
