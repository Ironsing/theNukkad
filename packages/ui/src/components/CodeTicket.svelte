<script lang="ts">
    import type { Snippet } from "svelte";
    import Stamp from "../art/Stamp.svelte";

    let {
        code,
        from,
        size = "lg",
        stamp = true,
        children,
    }: {
        code: string;
        // Printed on the stub, like the issuing station. Leave it out where the page already names the stall.
        from?: string;
        size?: "sm" | "lg";
        stamp?: boolean;
        children?: Snippet;
    } = $props();

    const digits = $derived(code.split(""));
</script>

<div class="relative {size === 'lg' ? 'drop-shadow-[7px_7px_0_var(--shade)]' : 'drop-shadow-[3px_3px_0_var(--shade)]'}">
    <div class="perforated relative overflow-hidden bg-surface dark:bg-surface-2 {size === 'lg' ? 'px-5 pt-6 pb-6' : 'px-3 pt-3.5 pb-3.5'}">
        <div class="flex items-center justify-between gap-3 {size === 'lg' ? 'mb-4' : 'mb-2'}">
            <span class="label text-ink {size === 'sm' ? '!text-[10px]' : ''}">Collection ticket</span>
            <span class="deva text-red {size === 'lg' ? 'text-xl' : 'text-sm'}" aria-hidden="true">नुक्कड़</span>
        </div>

        <div class="relative flex items-center justify-center {size === 'lg' ? 'gap-2.5' : 'gap-1.5'}" role="img" aria-label="Code {digits.join(' ')}">
            {#each digits as digit, i (i)}
                <span
                    aria-hidden="true"
                    class="animate-pop flex items-center justify-center border-ink font-sign text-ink {i % 2
                        ? 'bg-white'
                        : 'gingham'} {size === 'lg'
                        ? 'h-24 w-[4.25rem] border-[3px] text-7xl'
                        : 'h-11 w-8 border-2 text-3xl'} wobble"
                    style="animation-delay: {i * 70}ms; transform: rotate({i % 2 ? 1.5 : -1.5}deg);"
                >
                    {digit}
                </span>
            {/each}

        </div>

        {#if from}
        <div class="{size === 'lg' ? 'mt-6 border-t-[3px] pt-3' : 'mt-2 border-t-2 pt-1.5'} flex items-center justify-between gap-3 border-dashed border-ink/40">
            <span class="truncate font-sign uppercase {size === 'lg' ? 'text-lg' : 'text-xs'}">{from}</span>
            {#if stamp && size === "lg"}
                <Stamp text="Ready" sub="collect now" slam tilt={-10} class="-my-2 shrink-0 bg-cream/80" />
            {:else}
                <span class="halftone-red h-5 w-14 shrink-0 opacity-70" aria-hidden="true"></span>
            {/if}
        </div>
        {/if}

        {@render children?.()}
    </div>
</div>
