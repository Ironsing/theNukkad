<script lang="ts">
    import { BellRing, Check } from "@lucide/svelte";
    import { onDestroy } from "svelte";

    let { onconfirm, busy = false }: { onconfirm: () => void; busy?: boolean } = $props();

    let armed = $state(false);
    let timer: ReturnType<typeof setTimeout> | undefined;

    function tap() {
        if (armed) {
            clearTimeout(timer);
            armed = false;
            onconfirm();
            return;
        }

        armed = true;
        timer = setTimeout(() => (armed = false), 3000);
    }

    onDestroy(() => clearTimeout(timer));
</script>

<button
    type="button"
    onclick={tap}
    disabled={busy}
    class="press wobble relative flex min-h-16 w-full items-center justify-center gap-2 overflow-hidden border-[3px] border-ink font-sign text-3xl tracking-wide uppercase disabled:opacity-60 {armed
        ? 'bg-navy text-cream shadow-[4px_4px_0_var(--red)]'
        : 'bg-accent text-on-accent shadow-print'}"
>
    {#if armed}
        <Check size={28} strokeWidth={3.4} /> Tap again to confirm
        <span class="absolute inset-x-0 bottom-0 h-1.5 origin-left bg-red" style="animation: shrink 3s linear forwards"></span>
    {:else}
        <BellRing size={28} strokeWidth={3} /> Mark ready
    {/if}
</button>

<style>
    @keyframes shrink {
        from { transform: scaleX(1); }
        to { transform: scaleX(0); }
    }
</style>
