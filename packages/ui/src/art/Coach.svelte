<script lang="ts">
    import type { Snippet } from "svelte";

    let {
        title,
        band,
        deva,
        seal,
        children,
        class: className = "",
    }: {
        // Painted big and red on the cream board, like a coach advert.
        title: string;
        // The navy band beneath, in white caps.
        band?: string;
        deva?: string;
        seal?: Snippet;
        children?: Snippet;
        class?: string;
    } = $props();
</script>

<section class="sign overflow-hidden !rounded-[10px_14px_8px_12px/12px_8px_14px_10px] {className}">
    <div class="relative flex items-center gap-3 border-b-[3px] border-ink bg-surface px-4 pt-3 pb-2">
        <div class="min-w-0 flex-1">
            {#if deva}
                <p class="deva text-sm leading-none text-red/80" aria-hidden="true">{deva}</p>
            {/if}
            <h1 class="text-[42px] leading-[0.9] break-words text-red [text-shadow:2px_2px_0_var(--shade)]">{title}</h1>
        </div>
        {@render seal?.()}
    </div>

    {#if band}
        <div class="flex items-center justify-between gap-2 bg-navy px-4 py-1.5">
            <span class="font-sign text-[15px] tracking-[0.18em] text-cream uppercase">{band}</span>
            <span class="font-sign text-xs tracking-widest text-cream/50" aria-hidden="true">61-72</span>
        </div>
    {/if}

    <div class="flex gap-2 border-b-[3px] border-ink bg-[color-mix(in_oklab,var(--kraft-deep)_70%,var(--navy))] px-3 py-2" aria-hidden="true">
        {#each [0, 1, 2, 3, 4] as i (i)}
            <span class="h-6 flex-1 rounded-[4px] border-2 border-ink bg-[repeating-linear-gradient(0deg,var(--cream-2)_0_3px,var(--navy)_3px_5px)] opacity-80"></span>
        {/each}
    </div>

    {#if children}
        <div class="bg-surface px-4 py-3">
            {@render children()}
        </div>
    {/if}
</section>
