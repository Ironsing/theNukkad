<script lang="ts">
    import { uid } from "./uid";

    let { class: className = "" }: { class?: string } = $props();

    const rough = uid("rough");
    const cloth = uid("cloth");
</script>

<svg viewBox="0 0 160 120" class={className} aria-hidden="true">
    <defs>
        <filter id={rough} x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.08" numOctaves="2" seed="11" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" />
        </filter>
        <pattern id={cloth} width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-6)">
            <rect width="9" height="9" fill="var(--pink)" />
            <path d="M0 2h9M2 0v9" stroke="var(--red)" stroke-width="1.5" />
        </pattern>
    </defs>

    <g filter="url(#{rough})" stroke="var(--navy)" stroke-linecap="round" stroke-linejoin="round">
        <path d="M14 78 L132 66 L150 104 L24 114 Z" fill="url(#{cloth})" stroke-width="3" />

        <ellipse cx="80" cy="80" rx="56" ry="21" fill="var(--white)" stroke-width="3.5" />
        <ellipse cx="80" cy="78" rx="43" ry="14" fill="var(--cream-2)" stroke-width="2" />
        <path d="M44 74 C60 70 70 69 84 69" stroke="var(--white)" stroke-width="3" fill="none" />

        <g transform="translate(104 70)">
            <ellipse rx="13" ry="5" fill="var(--white)" stroke-width="2.6" />
            <path d="M-13 0 C-12 9 12 9 13 0" fill="var(--cream-2)" stroke-width="2.6" />
        </g>

        <path d="M30 60 L68 74" stroke-width="3.5" fill="none" />
        <ellipse cx="25" cy="58" rx="7" ry="4" transform="rotate(20 25 58)" fill="var(--white)" stroke-width="2.6" />
    </g>

    <g fill="var(--kraft-deep)">
        <circle cx="70" cy="82" r="1.6" />
        <circle cx="78" cy="85" r="1.2" />
        <circle cx="92" cy="80" r="1.4" />
    </g>
</svg>
