<script lang="ts">
    import { Flame } from "@lucide/svelte";
    import { rupees, dietFlagLabels, dietFlagMeanings, dietLabels, type MenuItem } from "@thenukkad/core";
    import { DietMark, Photo, Sheet, Stepper, Tag } from "@thenukkad/ui";
    import { mostOfOneItem } from "../../lib/cart.svelte";

    let {
        open = $bindable(false),
        item,
        quantity,
        locked = false,
        onchange,
    }: {
        open?: boolean;
        item: MenuItem | null;
        quantity: number;
        locked?: boolean;
        onchange: (next: number) => void;
    } = $props();
</script>

<Sheet bind:open title={item?.name ?? "Dish"}>
    {#if item}
        <div class="flex flex-col gap-4 pt-1">
            <Photo src={item.photo} alt={item.name} fallback="none" class="wobble aspect-[4/3] w-full border-[3px] border-ink" />
            <div class="flex flex-wrap items-center gap-2">
                <span class="inline-flex items-center gap-1.5 font-semibold text-ink"><DietMark diet={item.diet} />{dietLabels[item.diet]}</span>
                {#if item.vegan}<Tag tone="pink">{dietFlagLabels.vegan}</Tag>{/if}
                {#if item.jain}<Tag tone="kraft">{dietFlagLabels.jain}</Tag>{/if}
                {#if !item.available}<Tag tone="ink">Sold out</Tag>{/if}
            </div>
            <p class="font-sign text-4xl text-red">{rupees(item.price)}</p>
            {#if item.calories !== null}
                <p class="inline-flex items-center gap-1.5 font-semibold text-muted"><Flame size={18} strokeWidth={2.6} />{item.calories} kcal</p>
            {/if}
            {#if item.vegan || item.jain}
                <ul class="flex flex-col gap-1 text-[15px] font-medium text-ink">
                    {#if item.vegan}<li><b>{dietFlagLabels.vegan}:</b> {dietFlagMeanings.vegan}.</li>{/if}
                    {#if item.jain}<li><b>{dietFlagLabels.jain}:</b> {dietFlagMeanings.jain}.</li>{/if}
                </ul>
            {/if}
            {#if !item.available}
                <p class="hand text-lg text-red">Sold out right now. You can still add it to a scheduled order.</p>
            {/if}
        </div>
    {/if}
    {#snippet footer()}
        {#if item}
            <div class="flex items-center justify-between gap-3">
                <span class="font-sign text-2xl text-ink">{quantity > 0 ? `${rupees(item.price * quantity)}` : rupees(item.price)}</span>
                {#if locked}
                    <span class="font-semibold text-muted">Not taking orders right now</span>
                {:else}
                    <Stepper value={quantity} max={mostOfOneItem} name={item.name} onchange={onchange} />
                {/if}
            </div>
        {/if}
    {/snippet}
</Sheet>
