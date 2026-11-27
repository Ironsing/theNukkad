<script lang="ts">
    import { MessageSquareWarning } from "@lucide/svelte";
    import type { OrderLine } from "@thenukkad/core";

    let {
        lines,
        notes,
        size = "big",
    }: { lines: OrderLine[]; notes: string; size?: "big" | "small" } = $props();

    const big = $derived(size === "big");
</script>

<ul class="flex flex-col {big ? 'gap-2.5' : 'gap-1.5'}">
    {#each lines as line (line.id)}
        <li class="flex items-center gap-3">
            <span
                class="wobble flex shrink-0 items-center justify-center border-ink bg-navy font-sign text-cream tabular-nums {big
                    ? 'h-14 min-w-16 border-[3px] px-2 text-4xl'
                    : 'h-9 min-w-10 border-2 px-1.5 text-xl'}"
            >
                {line.quantity}<span class="text-[0.6em] opacity-70">×</span>
            </span>
            <span class="font-sign leading-[1.05] tracking-wide text-ink uppercase {big ? 'text-3xl' : 'text-xl'}">
                {line.name}
            </span>
        </li>
    {/each}
</ul>

{#if notes.trim() !== ""}
    <div
        class="relative mt-3 -rotate-1 border-[3px] border-dashed border-ink bg-pink-soft px-3 py-2 shadow-ink-sm"
        role="note"
    >
        <span class="label flex items-center gap-1 text-red">
            <MessageSquareWarning size={14} strokeWidth={3} /> Student says
        </span>
        <p class="hand text-ink {big ? 'text-2xl' : 'text-lg'} leading-tight break-words">{notes}</p>
    </div>
{/if}
