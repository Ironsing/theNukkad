<script lang="ts">
    import { Minus, Plus } from "@lucide/svelte";

    let {
        value,
        min = 0,
        max = 20,
        name = "item",
        addLabel = "Add",
        onchange,
    }: {
        value: number;
        min?: number;
        max?: number;
        name?: string;
        addLabel?: string;
        onchange?: (next: number) => void;
    } = $props();

    const set = (next: number) => onchange?.(Math.min(max, Math.max(min, next)));
</script>

{#if value <= 0}
    <button
        type="button"
        onclick={() => set(Math.max(1, min))}
        aria-label="{addLabel} {name}"
        class="press wobble inline-flex min-h-11 min-w-24 items-center justify-center gap-1 border-[3px] border-ink bg-accent px-4 font-sign text-base tracking-wide text-on-accent uppercase shadow-ink-sm"
    >
        <Plus size={16} strokeWidth={3.2} />
        {addLabel}
    </button>
{:else}
    <div class="wobble inline-flex items-center border-[3px] border-ink bg-surface shadow-ink-sm" role="group" aria-label={name}>
        <button
            type="button"
            onclick={() => set(value - 1)}
            aria-label="Remove one {name}"
            class="flex size-11 items-center justify-center text-ink transition active:scale-90"
        >
            <Minus size={18} strokeWidth={3.2} />
        </button>
        {#key value}
            <span class="animate-squash min-w-8 text-center font-sign text-xl text-ink tabular-nums" aria-label="{value} {name}">
                {value}
            </span>
        {/key}
        <button
            type="button"
            onclick={() => set(value + 1)}
            disabled={value >= max}
            aria-label="Add one more {name}"
            class="flex size-11 items-center justify-center bg-accent text-on-accent transition active:scale-90 disabled:opacity-40"
        >
            <Plus size={18} strokeWidth={3.2} />
        </button>
    </div>
{/if}
