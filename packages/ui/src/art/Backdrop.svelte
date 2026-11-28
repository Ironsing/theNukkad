<script lang="ts">
    import { uid } from "./uid";

    // Calm keeps the paper and grain but drops the brush bands, for screens full of text.
    let { calm = false }: { calm?: boolean } = $props();

    const brush = uid("brush");
    const grain = uid("grain");

    // Fixed scatter so the specks don't jump between renders.
    const specks = [
        [32, 70, 2.2], [88, 150, 1.4], [350, 60, 2.6], [300, 210, 1.6], [24, 330, 1.8],
        [372, 380, 2.4], [140, 470, 1.3], [60, 610, 2.8], [330, 560, 1.5], [210, 700, 2],
        [380, 740, 1.7], [110, 760, 2.3], [250, 120, 1.2], [180, 300, 1.1], [290, 440, 1.9],
        [15, 520, 1.4], [395, 250, 1.2], [230, 610, 1.3],
    ];
</script>

<svg
    class="pointer-events-none fixed inset-0 -z-10 h-full w-full"
    viewBox="0 0 400 800"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
>
    <defs>
        <filter id={brush} x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="0.012 0.22" numOctaves="3" seed="7" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="26" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id={grain}>
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="2" stitchTiles="stitch" />
            <feColorMatrix values="0 0 0 0 0.13  0 0 0 0 0.17  0 0 0 0 0.35  0 0 0 0.55 -0.12" />
        </filter>
    </defs>

    <rect width="400" height="800" fill="var(--kraft)" />

    {#if !calm}
    <g filter="url(#{brush})" fill="var(--kraft-deep)">
        <rect x="-10" y="-40" width="74" height="880" opacity="0.5" />
        <rect x="212" y="-40" width="46" height="880" opacity="0.38" />
        <rect x="318" y="-40" width="62" height="880" opacity="0.46" />
        <rect x="-20" y="455" width="440" height="58" opacity="0.28" />
    </g>

    <g fill="var(--kraft-mid)" filter="url(#{brush})" opacity="0.7">
        <rect x="120" y="-40" width="38" height="880" />
    </g>
    {/if}

    <g fill="var(--ink)" opacity="0.55">
        {#each specks as [x, y, r] (`${x}-${y}`)}
            <circle cx={x} cy={y} r={r} />
        {/each}
    </g>

    <rect width="400" height="800" filter="url(#{grain})" opacity="0.5" />
</svg>
