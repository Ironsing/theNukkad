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
    class="press relative flex min-h-16 w-full items-center justify-center gap-2 overflow-hidden rounded-xl border-2 border-ink font-sign text-2xl tracking-wide uppercase shadow-[3px_3px_0_var(--shade)] disabled:opacity-60 {armed
        ? 'bg-navy text-cream'
        : 'bg-red text-white'}"
>
    {#if armed}
        <Check size={26} strokeWidth={3} /> Tap again to confirm
        <span class="absolute inset-x-0 bottom-0 h-1.5 origin-left bg-red" style="animation: shrink 3s linear forwards"></span>
    {:else}
        <BellRing size={26} strokeWidth={2.6} /> Mark ready
    {/if}
</button>

<style>
    @keyframes shrink {
        from { transform: scaleX(1); }
        to { transform: scaleX(0); }
    }
</style>
