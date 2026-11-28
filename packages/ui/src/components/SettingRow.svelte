<script lang="ts">
    import type { Component, Snippet } from "svelte";
    import { ChevronRight } from "@lucide/svelte";

    let {
        icon,
        label,
        detail,
        href,
        onclick,
        danger = false,
        trailing,
    }: {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        icon?: Component<any>;
        label: string;
        detail?: string;
        href?: string;
        onclick?: (event: MouseEvent) => void;
        danger?: boolean;
        trailing?: Snippet;
    } = $props();

    const Icon = $derived(icon);
    const navigable = $derived(Boolean(href || onclick));
    const classes = $derived(
        `flex min-h-14 w-full items-center gap-3 px-4 py-2.5 text-left ${navigable ? "transition active:bg-surface-2" : ""} ${
            danger ? "text-red" : "text-ink"
        }`,
    );
</script>

{#snippet body()}
    {#if Icon}
        <span
            class="flex size-9 shrink-0 items-center justify-center rounded-lg border-2 border-ink {danger
                ? 'bg-red text-white'
                : 'bg-pink-soft text-ink'}"
        >
            <Icon size={18} strokeWidth={2.6} />
        </span>
    {/if}
    <span class="min-w-0 flex-1">
        <span class="block font-sign text-lg leading-tight tracking-wide uppercase">{label}</span>
        {#if detail}
            <span class="block truncate text-sm font-medium text-muted">{detail}</span>
        {/if}
    </span>
    {#if trailing}
        {@render trailing()}
    {:else if navigable}
        <ChevronRight size={20} strokeWidth={3} class="shrink-0" />
    {/if}
{/snippet}

{#if href}
    <a {href} class={classes}>{@render body()}</a>
{:else if onclick}
    <button type="button" class={classes} {onclick}>{@render body()}</button>
{:else}
    <div class={classes}>{@render body()}</div>
{/if}
