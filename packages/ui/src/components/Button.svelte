<script lang="ts">
    import type { Component, Snippet } from "svelte";
    import { LoaderCircle } from "@lucide/svelte";

    let {
        variant = "primary",
        size = "md",
        full = false,
        type = "button",
        href,
        disabled = false,
        loading = false,
        icon,
        onclick,
        class: className = "",
        children,
    }: {
        variant?: "primary" | "secondary" | "ink" | "danger" | "ghost";
        size?: "sm" | "md" | "lg";
        full?: boolean;
        type?: "button" | "submit";
        href?: string;
        disabled?: boolean;
        loading?: boolean;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        icon?: Component<any>;
        onclick?: (event: MouseEvent) => void;
        class?: string;
        children?: Snippet;
    } = $props();

    const Icon = $derived(icon);

    const variants = {
        primary: "bg-accent text-on-accent border-[3px] border-ink shadow-print press",
        secondary: "bg-surface text-ink border-[3px] border-ink shadow-ink press",
        ink: "bg-navy text-cream border-[3px] border-ink shadow-[4px_4px_0_var(--red)] press",
        danger: "stripes text-ink border-[3px] border-ink shadow-ink press [&>span]:bg-white [&>span]:px-1.5 [&>span]:rounded",
        ghost: "text-ink underline decoration-[3px] decoration-pink underline-offset-4 hover:decoration-red active:scale-95 transition",
    };

    const sizes = {
        sm: "min-h-10 px-4 text-[15px] gap-1.5",
        md: "min-h-12 px-5 text-lg gap-2",
        lg: "min-h-15 px-7 text-[22px] gap-2.5",
    };

    const classes = $derived(
        [
            "inline-flex select-none items-center justify-center font-sign uppercase tracking-wide whitespace-nowrap leading-none wobble",
            "disabled:opacity-45 disabled:shadow-none disabled:translate-x-[3px] disabled:translate-y-[3px]",
            variants[variant],
            sizes[size],
            full ? "w-full" : "",
            className,
        ].join(" "),
    );
</script>

{#snippet body()}
    {#if loading}
        <LoaderCircle class="animate-spin" size={size === "lg" ? 24 : 19} strokeWidth={2.8} />
    {:else if Icon}
        <Icon size={size === "sm" ? 16 : size === "lg" ? 24 : 20} strokeWidth={2.6} />
    {/if}
    <span>{@render children?.()}</span>
{/snippet}

{#if href && !disabled}
    <a {href} class={classes}>{@render body()}</a>
{:else}
    <button {type} class={classes} disabled={disabled || loading} {onclick}>{@render body()}</button>
{/if}
