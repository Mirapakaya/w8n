<!-- SPDX-License-Identifier: CC-BY-NC-SA-4.0 -->
<script lang="ts">
    import { t } from "$lib/i18n/translations";
    import type { MascotMood } from "$lib/types/mascot";

    type Props = {
        mood?: MascotMood;
        emotion?: MascotMood;
        forceLoaded?: boolean;
    };

    const { mood, emotion, forceLoaded }: Props = $props();

    const activeMood = $derived<MascotMood>(mood ?? emotion ?? "smile");
    let loaded = $state(true);
</script>

<svg
    class="mascot {activeMood}"
    class:loaded={loaded || forceLoaded}
    viewBox="0 0 180 152"
    height="152"
    role="img"
    aria-label={$t("general.mascot")}
    aria-hidden="true"
    xmlns="http://www.w3.org/2000/svg"
>
    {#if activeMood === "fast"}
        <g stroke="currentColor" stroke-width="2.5" stroke-linecap="round" opacity="0.65">
            <line x1="8" y1="54" x2="34" y2="54" />
            <line x1="4" y1="78" x2="28" y2="78" />
            <line x1="12" y1="102" x2="36" y2="102" />
        </g>
    {/if}

    <!-- Little feet -->
    <g stroke="#1c1c1e" stroke-width="3.5" stroke-linecap="round">
        <path d="M 68 126 L 64 139 M 60 139 L 68 139" />
        <path d="M 112 126 L 116 139 M 112 139 L 120 139" />
    </g>

    <!-- Outer green watermelon rind -->
    <path
        d="M 24 44 A 66 66 0 0 0 156 44 Z"
        fill="#2ea44f"
        stroke="#e1e1e1"
        stroke-width="4"
        stroke-linejoin="round"
    />

    <!-- Inner light green rind band -->
    <path
        d="M 32 44 A 58 58 0 0 0 148 44 Z"
        fill="#a2e085"
    />

    <!-- Red watermelon flesh -->
    <path
        d="M 38 44 A 52 52 0 0 0 142 44 Z"
        fill="#e5484d"
    />

    <!-- Watermelon seeds -->
    <g fill="#191919">
        <ellipse cx="54" cy="68" rx="2.4" ry="4" transform="rotate(18 54 68)" />
        <ellipse cx="126" cy="68" rx="2.4" ry="4" transform="rotate(-18 126 68)" />
        <ellipse cx="66" cy="90" rx="2.4" ry="4" transform="rotate(10 66 90)" />
        <ellipse cx="114" cy="90" rx="2.4" ry="4" transform="rotate(-10 114 90)" />
        <ellipse cx="90" cy="96" rx="2.4" ry="4" />
    </g>

    <!-- Expressions by mood -->
    {#if activeMood === "smile"}
        <path
            d="M 67 64 Q 73 57 79 64"
            fill="none"
            stroke="#191919"
            stroke-width="3.8"
            stroke-linecap="round"
        />
        <path
            d="M 101 64 Q 107 57 113 64"
            fill="none"
            stroke="#191919"
            stroke-width="3.8"
            stroke-linecap="round"
        />
        <path
            d="M 82 74 Q 90 82 98 74"
            fill="none"
            stroke="#191919"
            stroke-width="3.6"
            stroke-linecap="round"
        />
    {:else if activeMood === "think"}
        <line x1="65" y1="56" x2="79" y2="59" stroke="#191919" stroke-width="3.5" stroke-linecap="round" />
        <line x1="101" y1="54" x2="115" y2="52" stroke="#191919" stroke-width="3.5" stroke-linecap="round" />
        <circle cx="73" cy="64" r="3.8" fill="#191919" />
        <circle cx="107" cy="62" r="3.8" fill="#191919" />
        <line x1="84" y1="77" x2="96" y2="75" stroke="#191919" stroke-width="3.5" stroke-linecap="round" />
        <path
            d="M 92 88 Q 98 80 104 86"
            fill="none"
            stroke="#191919"
            stroke-width="3.2"
            stroke-linecap="round"
        />
    {:else if activeMood === "question"}
        <circle cx="73" cy="64" r="4" fill="#191919" />
        <circle cx="107" cy="64" r="4" fill="#191919" />
        <circle cx="90" cy="77" r="4.2" fill="none" stroke="#191919" stroke-width="3.4" />
        <text
            x="146"
            y="34"
            fill="currentColor"
            font-size="24"
            font-weight="700"
            font-family="monospace"
        >?</text>
    {:else if activeMood === "error"}
        <g stroke="#191919" stroke-width="3.6" stroke-linecap="round">
            <line x1="68" y1="59" x2="78" y2="69" />
            <line x1="78" y1="59" x2="68" y2="69" />
            <line x1="102" y1="59" x2="112" y2="69" />
            <line x1="112" y1="59" x2="102" y2="69" />
        </g>
        <path
            d="M 81 80 Q 90 71 99 80"
            fill="none"
            stroke="#191919"
            stroke-width="3.6"
            stroke-linecap="round"
        />
    {:else if activeMood === "fast"}
        <line x1="66" y1="57" x2="80" y2="62" stroke="#191919" stroke-width="3.6" stroke-linecap="round" />
        <line x1="114" y1="57" x2="100" y2="62" stroke="#191919" stroke-width="3.6" stroke-linecap="round" />
        <circle cx="74" cy="66" r="3.8" fill="#191919" />
        <circle cx="106" cy="66" r="3.8" fill="#191919" />
        <path
            d="M 83 76 Q 90 81 97 76"
            fill="none"
            stroke="#191919"
            stroke-width="3.5"
            stroke-linecap="round"
        />
    {:else if activeMood === "sleep"}
        <path
            d="M 67 64 Q 73 70 79 64"
            fill="none"
            stroke="#191919"
            stroke-width="3.5"
            stroke-linecap="round"
        />
        <path
            d="M 101 64 Q 107 70 113 64"
            fill="none"
            stroke="#191919"
            stroke-width="3.5"
            stroke-linecap="round"
        />
        <circle cx="90" cy="77" r="3" fill="#191919" />
        <text
            x="138"
            y="32"
            fill="currentColor"
            font-size="16"
            font-weight="600"
            font-family="monospace"
        >zZ</text>
    {:else if activeMood === "done"}
        <path
            d="M 67 64 Q 73 57 79 64"
            fill="none"
            stroke="#191919"
            stroke-width="3.8"
            stroke-linecap="round"
        />
        <path
            d="M 101 64 Q 107 57 113 64"
            fill="none"
            stroke="#191919"
            stroke-width="3.8"
            stroke-linecap="round"
        />
        <path
            d="M 80 73 Q 90 84 100 73"
            fill="none"
            stroke="#191919"
            stroke-width="3.8"
            stroke-linecap="round"
        />
        <path
            d="M 142 26 L 148 32 L 160 18"
            fill="none"
            stroke="#2ea44f"
            stroke-width="4"
            stroke-linecap="round"
            stroke-linejoin="round"
        />
    {:else if activeMood === "shy"}
        <circle cx="73" cy="64" r="3.6" fill="#191919" />
        <circle cx="107" cy="64" r="3.6" fill="#191919" />
        <ellipse cx="63" cy="71" rx="5.5" ry="3" fill="#ff9aa2" opacity="0.85" />
        <ellipse cx="117" cy="71" rx="5.5" ry="3" fill="#ff9aa2" opacity="0.85" />
        <path
            d="M 84 76 Q 87 79 90 76 Q 93 79 96 76"
            fill="none"
            stroke="#191919"
            stroke-width="3.2"
            stroke-linecap="round"
        />
    {/if}
</svg>

<style>
    .mascot {
        display: block;
        margin: 0;
        object-fit: cover;
        opacity: 0;
        transition: opacity 0.15s;
    }

    .mascot.loaded {
        opacity: 1;
    }

    .error {
        height: 160px;
        margin-left: 25px;
    }

    .question {
        height: 140px;
    }
</style>
