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

<ul class="flex flex-col {big ? 'gap-2' : 'gap-1.5'}">
    {#each lines as line (line.id)}
        <li class="flex items-center gap-3">
            <span
                class="flex shrink-0 items-center justify-center rounded-lg bg-navy font-sign text-cream tabular-nums dark:bg-cream dark:text-navy {big
                    ? 'h-12 min-w-12 px-2 text-3xl'
                    : 'h-9 min-w-9 px-1.5 text-xl'}"
            >
                {line.quantity}
            </span>
            <span class="leading-tight font-bold text-ink {big ? 'text-2xl' : 'text-lg'}">{line.name}</span>
        </li>
    {/each}
</ul>

{#if notes.trim() !== ""}
    <div class="mt-3 rounded-lg border-2 border-ink bg-pink-soft px-3 py-2" role="note">
        <span class="flex items-center gap-1.5 text-sm font-bold text-red">
            <MessageSquareWarning size={16} strokeWidth={2.6} /> Note
        </span>
        <p class="font-semibold break-words text-ink {big ? 'text-xl' : 'text-base'} leading-snug">{notes}</p>
    </div>
{/if}
