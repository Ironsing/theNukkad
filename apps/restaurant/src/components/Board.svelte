<script lang="ts">
    import { untrack, type Snippet } from "svelte";
    import { ChevronDown } from "@lucide/svelte";
    import { SectionHead } from "@thenukkad/ui";

    let {
        title,
        count,
        deva,
        collapsible = false,
        children,
    }: { title: string; count: number; deva?: string; collapsible?: boolean; children: Snippet } = $props();

    let shut = $state(untrack(() => collapsible));
</script>

<section class="mb-8">
    {#if collapsible}
        <button
            type="button"
            class="mb-3 flex w-full items-center justify-between gap-3 text-left"
            aria-expanded={!shut}
            onclick={() => (shut = !shut)}
        >
            <span class="flex items-baseline gap-2">
                <span class="font-sign text-2xl tracking-wide text-muted uppercase">{title}</span>
                <span class="rounded-full border-2 border-ink/50 px-2 font-sign text-sm text-muted">{count}</span>
            </span>
            <ChevronDown size={26} strokeWidth={3} class="text-muted transition-transform {shut ? '' : 'rotate-180'}" />
        </button>
    {:else}
        <div class="mb-3"><SectionHead {title} {count} {deva} /></div>
    {/if}

    {#if !shut}
        <div class="grid items-start gap-5 md:grid-cols-2">
            {@render children()}
        </div>
    {/if}
</section>
