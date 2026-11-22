<script lang="ts">
    import { dietLabels, type Diet } from "@thenukkad/core";

    let { diet, size = 18, class: className = "" }: { diet: Diet; size?: number; class?: string } = $props();

    const color = $derived(`var(--${diet})`);
</script>

<svg viewBox="0 0 24 24" width={size} height={size} role="img" aria-label={dietLabels[diet]} class="shrink-0 {className}">
    <rect x="2" y="2" width="20" height="20" rx="3" fill="var(--cream)" stroke={color} stroke-width="2.5" />
    {#if diet === "nonveg"}
        <path d="M12 6.5 L18 17 H6 Z" fill={color} stroke={color} stroke-width="1.5" stroke-linejoin="round" />
    {:else}
        <circle cx="12" cy="12" r="5" fill={color} />
    {/if}
</svg>
