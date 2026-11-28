<script lang="ts">
    import { uid } from "./uid";

    let { class: className = "" }: { class?: string } = $props();

    const rough = uid("rough");
    const awning = uid("awning");
</script>

<svg viewBox="0 0 160 124" class={className} aria-hidden="true">
    <defs>
        <filter id={rough} x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.07" numOctaves="2" seed="5" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" />
        </filter>
        <pattern id={awning} width="20" height="18" patternUnits="userSpaceOnUse">
            <rect width="10" height="18" fill="var(--red)" />
            <rect x="10" width="10" height="18" fill="var(--white)" />
        </pattern>
    </defs>

    <g filter="url(#{rough})" stroke="var(--navy)" stroke-linecap="round" stroke-linejoin="round">
        <rect x="22" y="22" width="116" height="92" fill="var(--kraft-mid)" stroke-width="3.5" />
        <rect x="30" y="34" width="100" height="80" fill="var(--cream-2)" stroke-width="3" />
        <path d="M30 44 H130 M30 54 H130 M30 64 H130 M30 74 H130 M30 84 H130 M30 94 H130 M30 104 H130" stroke-width="1.6" opacity="0.6" />

        <path d="M14 10 H146 L140 28 H20 Z" fill="url(#{awning})" stroke-width="3.5" />
        <path d="M20 28 q7 8 14 0 q7 8 14 0 q7 8 14 0 q7 8 14 0 q7 8 14 0 q7 8 14 0 q7 8 14 0 q7 8 14 0 q6 7 12 0" fill="var(--white)" stroke-width="2.6" />

        <path d="M74 104 v-6 a6 6 0 0 1 12 0 v6" fill="none" stroke-width="3" />
        <rect x="70" y="103" width="20" height="13" rx="2" fill="var(--red)" stroke-width="3" />

        <path d="M58 46 L80 38 L102 46" fill="none" stroke-width="1.8" />
        <g transform="rotate(-5 80 58)">
            <rect x="56" y="46" width="48" height="24" rx="3" fill="var(--white)" stroke-width="3" />
        </g>
    </g>
    <text x="80" y="64" transform="rotate(-5 80 58)" text-anchor="middle" fill="var(--red)" font-family="var(--font-deva)" font-size="16">बंद</text>
</svg>
