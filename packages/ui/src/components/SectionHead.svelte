<script lang="ts">
    import type { Snippet } from "svelte";
    import BrushMark from "../art/BrushMark.svelte";

    let {
        title,
        count,
        deva,
        action,
    }: {
        title: string;
        count?: number;
        deva?: string;
        action?: Snippet;
    } = $props();
</script>

<div class="relative flex items-end justify-between gap-3 overflow-hidden px-1 pt-2 pb-1">
    {#if deva}
        <span
            aria-hidden="true"
            class="deva pointer-events-none absolute -top-3 right-8 text-[64px] leading-none text-ink/10 select-none"
        >
            {deva}
        </span>
    {/if}
    <div class="relative flex items-baseline gap-2">
        <BrushMark tone="pink" class="absolute -inset-x-2 top-[34%] -z-0 h-[62%] w-[calc(100%+1rem)]" />
        <h2 class="relative text-3xl text-ink">{title}</h2>
        {#if count !== undefined}
            <span
                class="relative -translate-y-1 rotate-3 rounded-full border-2 border-ink bg-navy px-2 py-0.5 font-sign text-sm leading-none text-cream"
            >
                {count}
            </span>
        {/if}
    </div>
    {#if action}
        <div class="relative shrink-0">{@render action()}</div>
    {/if}
</div>
