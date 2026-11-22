<script lang="ts">
    import { untrack } from "svelte";
    import { ShoppingBag } from "@lucide/svelte";
    import { MenuReader, type MenuItem } from "@thenukkad/core";
    import { Button, EmptyState, TopBar } from "@thenukkad/ui";
    import Page from "../components/Page.svelte";
    import Slip from "../components/menu/Slip.svelte";
    import { cart } from "../lib/cart.svelte";

    let menus = $state<Record<string, Map<string, MenuItem>>>({});
    const asked = new Set<string>();

    const key = $derived(cart.groups.map((g) => g.restaurantId).join(","));

    $effect(() => {
        const ids = key === "" ? [] : key.split(",");

        for (const id of ids) {
            if (asked.has(id)) continue;
            asked.add(id);

            new MenuReader(id)
                .list()
                .then((list) => {
                    const map = new Map(list.map((i) => [i.id, i]));
                    menus[id] = map;
                    untrack(() => cart.refresh(id, map));
                })
                .catch(() => asked.delete(id));
        }
    });

    function soldOut(restaurantId: string, ids: string[]): Set<string> {
        const menu = menus[restaurantId];
        return new Set(menu ? ids.filter((id) => menu.get(id)?.available === false) : []);
    }
</script>

<TopBar title="Cart" back />

<Page>
    {#if cart.groups.length === 0}
        <EmptyState icon={ShoppingBag} title="Cart is empty" aside="bhookh lagi?">
            Pick a restaurant and add a few dishes.
            {#snippet action()}<Button href="#/restaurants">Find food</Button>{/snippet}
        </EmptyState>
    {:else}
        {#if cart.groups.length > 1}
            <p class="hand mt-4 -rotate-1 text-lg text-red">
                {cart.groups.length} restaurants, {cart.groups.length} separate orders. Each gets its own code and its own checkout.
            </p>
        {/if}
        <div class="mt-5 flex flex-col gap-7">
            {#each cart.groups as group, i (group.restaurantId)}
                {@const out = soldOut(
                    group.restaurantId,
                    group.lines.map((l) => l.itemId),
                )}
                <div class="animate-rise" style="animation-delay: {Math.min(i, 5) * 40}ms">
                    <Slip {group} soldOut={out} tilt={i % 2 ? 0.6 : -0.6}>
                        <div class="mt-4 flex flex-col gap-2">
                            <Button full size="lg" href="#/checkout/{group.restaurantId}">Checkout</Button>
                            <Button full size="sm" variant="ghost" onclick={() => cart.clear(group.restaurantId)}>Empty this bill</Button>
                        </div>
                    </Slip>
                </div>
            {/each}
        </div>
    {/if}
</Page>
