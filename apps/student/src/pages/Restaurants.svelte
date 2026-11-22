<script lang="ts">
    import { Store } from "@lucide/svelte";
    import { Button, EmptyState, SectionHead, Skeleton, TextField, TopBar, clock, openState } from "@thenukkad/ui";
    import { places } from "../lib/places.svelte";
    import CartButton from "../components/CartButton.svelte";
    import Page from "../components/Page.svelte";
    import RestaurantCard from "../components/home/RestaurantCard.svelte";

    let query = $state("");

    const matches = $derived(places.sorted.filter((r) => r.name.toLowerCase().includes(query.trim().toLowerCase())));
    const isOpen = (r: (typeof matches)[number]) => ["open", "unknown"].includes(openState(r, clock.now).kind);
    const open = $derived(matches.filter(isOpen));
    const rest = $derived(matches.filter((r) => !isOpen(r)));
</script>

<TopBar title="Restaurants" subtitle="who's cooking right now" back="#/home">
    {#snippet right()}<CartButton />{/snippet}
</TopBar>

<Page>
    <div class="mt-4">
        <TextField label="Search" type="search" placeholder="Name of a stall" bind:value={query} />
    </div>

    {#if !places.loaded}
        <div class="mt-5 flex flex-col gap-3">
            <Skeleton class="h-28 w-full" />
            <Skeleton class="h-28 w-full" />
            <Skeleton class="h-28 w-full" />
        </div>
    {:else if places.error && places.list.length === 0}
        <p role="alert" class="sign mt-5 p-4 font-semibold text-red">{places.error}</p>
        <Button class="mt-3" variant="secondary" onclick={() => places.refresh()}>Try again</Button>
    {:else if matches.length === 0}
        <EmptyState icon={Store} title={query ? "No stall by that name" : "No stalls yet"} aside={query ? "check the spelling?" : "check back soon"} />
    {:else}
        {#if open.length > 0}
            <SectionHead title="Open now" count={open.length} deva="खुला" />
            <ul class="mt-2 flex flex-col gap-4">
                {#each open as restaurant, i (restaurant.id)}
                    <li><RestaurantCard {restaurant} index={i} /></li>
                {/each}
            </ul>
        {/if}
        {#if rest.length > 0}
            <div class="mt-6"></div>
            <SectionHead title="Closed for now" count={rest.length} deva="बंद" />
            <p class="hand mt-1 px-1 text-base text-muted">you can still schedule ahead</p>
            <ul class="mt-2 flex flex-col gap-4">
                {#each rest as restaurant, i (restaurant.id)}
                    <li><RestaurantCard {restaurant} index={open.length + i} /></li>
                {/each}
            </ul>
        {/if}
    {/if}
</Page>
