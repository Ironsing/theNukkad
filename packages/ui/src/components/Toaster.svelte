<script lang="ts">
    import { fly } from "svelte/transition";
    import { WifiOff } from "@lucide/svelte";
    import { connection, toasts } from "../lib/live.svelte";

    const tones = {
        info: "bg-surface text-ink",
        success: "bg-accent text-on-accent",
        error: "bg-red text-white",
    };
</script>

<div
    class="pointer-events-none fixed inset-x-0 bottom-[calc(6.5rem+env(safe-area-inset-bottom))] z-50 flex flex-col items-center gap-2 px-4"
    aria-live="polite"
>
    {#if !connection.online}
        <div
            role="status"
            transition:fly={{ y: 24, duration: 260 }}
            class="wobble pointer-events-auto flex items-center gap-2 border-[3px] border-ink bg-navy px-4 py-2 font-sign text-[15px] tracking-wide text-cream uppercase shadow-[4px_4px_0_var(--red)]"
        >
            <WifiOff size={18} strokeWidth={2.8} />
            Offline. Showing what we have.
        </div>
    {/if}
    {#each toasts.items as toast, i (toast.id)}
        <button
            type="button"
            onclick={() => toasts.dismiss(toast.id)}
            transition:fly={{ y: 32, duration: 280 }}
            style="border-bottom-style: dashed"
            class="pointer-events-auto min-h-11 max-w-sm rounded-[3px_10px_3px_8px] border-[3px] border-ink px-4 py-2.5 text-left text-[15px] leading-snug font-bold shadow-ink {i %
                2 ===
            0
                ? '-rotate-1'
                : 'rotate-1'} {tones[toast.tone]}"
        >
            {toast.text}
        </button>
    {/each}
</div>
