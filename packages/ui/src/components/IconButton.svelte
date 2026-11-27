<script lang="ts">
    import type { Component } from "svelte";

    let {
        icon,
        label,
        href,
        onclick,
        badge = 0,
        bounce = 0,
        tone = "cream",
        class: className = "",
    }: {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        icon: Component<any>;
        label: string;
        href?: string;
        onclick?: (event: MouseEvent) => void;
        badge?: number;
        // Change this number to replay the badge's squash.
        bounce?: number;
        tone?: "cream" | "accent" | "ink";
        class?: string;
    } = $props();

    const Icon = $derived(icon);
    const tones = { cream: "bg-surface text-ink", accent: "bg-accent text-on-accent", ink: "bg-navy text-cream" };
    const classes = $derived(
        `press relative inline-flex size-12 shrink-0 items-center justify-center rounded-full border-[3px] border-ink shadow-ink-sm ${tones[tone]} ${className}`,
    );
    const name = $derived(badge > 0 ? `${label}, ${badge}` : label);
</script>

{#snippet body()}
    <Icon size={21} strokeWidth={2.6} />
    {#if badge > 0}
        {#key bounce}
            <span
                aria-hidden="true"
                class="animate-squash absolute -top-2 -right-2 flex h-6 min-w-6 rotate-6 items-center justify-center rounded-full border-2 border-ink bg-red px-1 font-sign text-sm text-white"
            >
                {badge > 99 ? "99+" : badge}
            </span>
        {/key}
    {/if}
{/snippet}

{#if href}
    <a {href} class={classes} aria-label={name}>{@render body()}</a>
{:else}
    <button type="button" class={classes} aria-label={name} {onclick}>{@render body()}</button>
{/if}
