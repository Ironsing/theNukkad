<script lang="ts">
    let {
        size = 48,
        steam = true,
        full = true,
        class: className = "",
    }: { size?: number; steam?: boolean; full?: boolean; class?: string } = $props();
</script>

<svg viewBox="0 0 48 64" width={size} height={size * (64 / 48)} class={className} aria-hidden="true">
    {#if steam}
        <g stroke="var(--white)" stroke-width="3" stroke-linecap="round" fill="none">
            <path class="animate-steam" d="M19 18 c-5 -5 5 -8 0 -14" />
            <path class="animate-steam" style="animation-delay: 1.1s" d="M29 18 c5 -5 -5 -8 0 -14" />
        </g>
    {/if}
    <g stroke="var(--navy)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
        <path d="M6 22 L42 22 L37 60 L11 60 Z" fill="var(--white)" />
        {#if full}
            <path d="M8.2 30 L39.8 30 L37 60 L11 60 Z" fill="#b5793f" stroke="none" />
        {/if}
        <path d="M6 22 L42 22 L37 60 L11 60 Z" fill="none" />
        <path d="M16 25 l1.5 32 M24 25 v32 M32 25 l-1.5 32" stroke-width="1.4" opacity="0.55" fill="none" />
    </g>
</svg>
