<script lang="ts">
    import { MapPin } from "@lucide/svelte";
    import type { Restaurant } from "@thenukkad/core";
    import { Tag, clock, openLabel, openState } from "@thenukkad/ui";
    import RestaurantLogo from "./RestaurantLogo.svelte";

    let { restaurant, index = 0 }: { restaurant: Restaurant; index?: number } = $props();

    const status = $derived(openState(restaurant, clock.now));
    const open = $derived(status.kind === "open" || status.kind === "unknown");
</script>

<a
    href="#/restaurant/{restaurant.id}"
    class="press sign animate-rise flex items-center gap-3 p-3 {open ? '' : 'opacity-80'}"
    style="animation-delay: {Math.min(index, 6) * 40}ms"
>
    <RestaurantLogo name={restaurant.name} logo={restaurant.logo} size={84} tone={open ? "cream" : "ink"} />
    <div class="min-w-0 flex-1">
        <h3 class="truncate text-2xl leading-tight">{restaurant.name}</h3>
        <div class="mt-1">
            {#if status.kind === "open"}
                <Tag tone="accent" pulse>{openLabel(status)}</Tag>
            {:else if status.kind === "paused"}
                <Tag tone="red">{openLabel(status)}</Tag>
            {:else}
                <Tag tone="kraft">{openLabel(status)}</Tag>
            {/if}
        </div>
        {#if restaurant.address}
            <p class="mt-1.5 flex items-center gap-1 text-sm font-medium text-muted">
                <MapPin size={14} strokeWidth={2.6} class="shrink-0" />
                <span class="truncate">{restaurant.address}</span>
            </p>
        {/if}
    </div>
</a>
