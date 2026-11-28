<script lang="ts">
    import { Lock } from "@lucide/svelte";
    import { rupees, dietFlagLabels, type MenuItem } from "@thenukkad/core";
    import { DietMark, Photo, Stepper, Tag } from "@thenukkad/ui";
    import { mostOfOneItem } from "../../lib/cart.svelte";

    let {
        item,
        quantity,
        locked = false,
        onopen,
        onchange,
    }: {
        item: MenuItem;
        quantity: number;
        locked?: boolean;
        onopen: () => void;
        onchange: (next: number) => void;
    } = $props();
</script>

<li class="sign flex gap-3 p-3 {item.available ? '' : 'opacity-70 saturate-50'}">
    <button type="button" class="flex min-w-0 flex-1 flex-col items-start gap-1.5 text-left" onclick={onopen} aria-label="Details of {item.name}">
        <span class="flex items-start gap-2">
            <DietMark diet={item.diet} class="mt-1" />
            <span class="font-sign text-2xl leading-[1.05] text-ink uppercase {item.available ? '' : 'line-through decoration-2'}">{item.name}</span>
        </span>
        <span class="flex flex-wrap items-center gap-1.5">
            <span class="font-sign text-xl text-red">{rupees(item.price)}</span>
            {#if item.calories !== null}
                <span class="text-sm font-semibold text-muted">{item.calories} kcal</span>
            {/if}
            {#if item.vegan}<Tag tone="pink">{dietFlagLabels.vegan}</Tag>{/if}
            {#if item.jain}<Tag tone="kraft">{dietFlagLabels.jain}</Tag>{/if}
            {#if !item.available}<Tag tone="ink">Sold out</Tag>{/if}
        </span>
    </button>
    <div class="flex shrink-0 flex-col items-end justify-between gap-2">
        <Photo src={item.photo} alt={item.name} fallback="none" class="wobble size-20 border-[3px] border-ink" />
        {#if locked}
            <span class="inline-flex min-h-11 items-center gap-1 text-sm font-bold text-muted"><Lock size={14} strokeWidth={2.8} />Paused</span>
        {:else}
            <Stepper value={quantity} max={mostOfOneItem} name={item.name} onchange={onchange} />
        {/if}
    </div>
</li>
