<script lang="ts">
    import type { Component, Snippet } from "svelte";
    import CuttingChai from "../art/CuttingChai.svelte";
    import EmptyPlate from "../art/EmptyPlate.svelte";
    import Shutter from "../art/Shutter.svelte";
    import Stamp from "../art/Stamp.svelte";

    let {
        icon,
        art,
        title,
        aside = "arre, nothing here!",
        children,
        action,
    }: {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        icon?: Component<any>;
        art?: "plate" | "shutter";
        title: string;
        aside?: string;
        children?: Snippet;
        action?: Snippet;
    } = $props();

    const Icon = $derived(icon);
</script>

<div class="animate-rise flex flex-col items-center px-6 py-10 text-center">
    <div class="relative mb-5">
        {#if art === "plate"}
            <EmptyPlate class="w-48" />
        {:else if art === "shutter"}
            <Shutter class="w-44" />
        {:else}
        <div class="wobble flex size-28 items-center justify-center border-[3px] border-ink bg-surface shadow-print">
            {#if Icon}
                <Icon size={52} strokeWidth={2.2} class="text-ink" />
            {:else}
                <CuttingChai size={52} />
            {/if}
        </div>
        {/if}
        <Stamp text="Khaali" tone="red" tilt={12} class="absolute -right-8 -bottom-2 bg-surface" />
    </div>
    <h2 class="max-w-[14ch] text-4xl text-ink">{title}</h2>
    <p class="hand mt-1 -rotate-2 text-lg text-red">{aside}</p>
    {#if children}
        <div class="mt-3 max-w-[30ch] text-[15px] font-medium text-muted">{@render children()}</div>
    {/if}
    {#if action}
        <div class="mt-6">{@render action()}</div>
    {/if}
</div>
