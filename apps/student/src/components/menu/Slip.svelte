<script lang="ts">
    import type { Snippet } from "svelte";
    import { rupees } from "@thenukkad/core";
    import { DietMark, Stepper } from "@thenukkad/ui";
    import { cart, groupTotal, mostOfOneItem, type CartGroup } from "../../lib/cart.svelte";

    let {
        group,
        soldOut,
        tilt = 0,
        children,
    }: {
        group: CartGroup;
        soldOut: Set<string>;
        tilt?: number;
        children?: Snippet;
    } = $props();
</script>

<div class="drop-shadow-[4px_4px_0_var(--shade)]" style="transform: rotate({tilt}deg)">
    <article class="perforated bg-slip px-4 py-5">
        <header class="mb-2 flex items-baseline justify-between gap-2 border-b-[3px] border-dashed border-ink pb-2">
            <h2 class="min-w-0 truncate text-3xl text-ink">{group.restaurantName}</h2>
            <a href="#/restaurant/{group.restaurantId}" class="label shrink-0 py-2 text-red underline decoration-2 underline-offset-4">Add more</a>
        </header>
        <ul class="flex flex-col divide-y-2 divide-dashed divide-ink/25">
            {#each group.lines as line (line.itemId)}
                <li class="flex items-center gap-3 py-2.5">
                    <div class="min-w-0 flex-1">
                        <p class="flex items-start gap-1.5 font-semibold text-ink"><DietMark diet={line.diet} size={16} class="mt-1" /><span>{line.name}</span></p>
                        <p class="text-sm font-semibold text-muted">{rupees(line.price)} each</p>
                        {#if soldOut.has(line.itemId)}
                            <p class="hand text-[15px] leading-tight text-red">Sold out now: schedule it for later.</p>
                        {/if}
                    </div>
                    <div class="flex flex-col items-end gap-1">
                        <Stepper
                            value={line.quantity}
                            max={mostOfOneItem}
                            name={line.name}
                            onchange={(next) =>
                                cart.set({ id: group.restaurantId, name: group.restaurantName }, { id: line.itemId, name: line.name, price: line.price, diet: line.diet }, next)}
                        />
                        <span class="font-sign text-lg text-ink">{rupees(line.price * line.quantity)}</span>
                    </div>
                </li>
            {/each}
        </ul>
        <div class="mt-1 flex items-baseline justify-between border-t-[3px] border-ink pt-2">
            <span class="label text-ink">Total</span>
            <span class="font-sign text-3xl text-red">{rupees(groupTotal(group))}</span>
        </div>
        {@render children?.()}
    </article>
</div>
