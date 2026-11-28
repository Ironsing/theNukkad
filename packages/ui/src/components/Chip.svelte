<script lang="ts">
    import type { Component, Snippet } from "svelte";

    let {
        selected = false,
        icon,
        href,
        onclick,
        class: className = "",
        children,
    }: {
        selected?: boolean;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        icon?: Component<any>;
        href?: string;
        onclick?: (event: MouseEvent) => void;
        class?: string;
        children?: Snippet;
    } = $props();

    const Icon = $derived(icon);
    const classes = $derived(
        `press wobble-pill inline-flex min-h-11 shrink-0 items-center gap-1.5 border-[3px] border-ink px-4 font-sign text-[15px] tracking-wide whitespace-nowrap uppercase ${
            selected ? "-rotate-2 bg-navy text-cream shadow-[3px_3px_0_var(--pink)]" : "bg-surface text-ink shadow-ink-sm"
        } ${className}`,
    );
</script>

{#snippet body()}
    {#if Icon}<Icon size={16} strokeWidth={2.8} />{/if}
    <span>{@render children?.()}</span>
{/snippet}

{#if href}
    <a {href} class={classes} aria-current={selected ? "true" : undefined}>{@render body()}</a>
{:else}
    <button type="button" class={classes} aria-pressed={selected} {onclick}>{@render body()}</button>
{/if}
