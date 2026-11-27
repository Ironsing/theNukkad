<script lang="ts">
    import type { Component, Snippet } from "svelte";

    let {
        tone = "cream",
        icon,
        pulse = false,
        class: className = "",
        children,
    }: {
        tone?: "cream" | "ink" | "red" | "pink" | "accent" | "kraft" | "gingham";
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        icon?: Component<any>;
        pulse?: boolean;
        class?: string;
        children?: Snippet;
    } = $props();

    const Icon = $derived(icon);

    const tones = {
        cream: "bg-surface text-ink",
        ink: "bg-navy text-cream",
        red: "bg-red text-white",
        pink: "bg-pink text-ink",
        accent: "bg-accent text-on-accent",
        kraft: "bg-kraft-mid text-ink",
        gingham: "gingham text-ink",
    };
</script>

<span
    class="wobble-pill inline-flex min-h-6 items-center gap-1 border-2 border-ink px-2.5 py-0.5 font-sign text-[13px] leading-none tracking-wider whitespace-nowrap uppercase {tones[tone]} {className}"
>
    {#if pulse}
        <span class="relative flex size-2" aria-hidden="true">
            <span class="absolute inline-flex size-full animate-ping rounded-full bg-current opacity-70"></span>
            <span class="relative inline-flex size-2 rounded-full bg-current"></span>
        </span>
    {/if}
    {#if Icon}<Icon size={13} strokeWidth={3} />{/if}
    <span class={tone === "gingham" ? "rounded bg-cream px-1" : ""}>{@render children?.()}</span>
</span>
