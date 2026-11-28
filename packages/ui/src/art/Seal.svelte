<script lang="ts">
    import type { Snippet } from "svelte";
    import { uid } from "./uid";

    let {
        text,
        size = 96,
        tone = "cream",
        children,
        class: className = "",
    }: {
        // Runs around the rim, like the portrait seals on painted train coaches.
        text: string;
        size?: number;
        tone?: "cream" | "red" | "pink" | "ink";
        children?: Snippet;
        class?: string;
    } = $props();

    const ring = uid("ring");
    const fills = { cream: "var(--cream)", red: "var(--red)", pink: "var(--pink)", ink: "var(--navy)" };
    const inks = { cream: "var(--navy)", red: "var(--white)", pink: "var(--white)", ink: "var(--cream)" };
    const rim = $derived(` ${text.toUpperCase()} ★ ${text.toUpperCase()} ★`);
</script>

<span class="relative inline-flex shrink-0 items-center justify-center {className}" style="width: {size}px; height: {size}px;">
    <svg viewBox="0 0 100 100" class="absolute inset-0 size-full" aria-hidden="true">
        <defs>
            <path id={ring} d="M50 50 m-38 0 a38 38 0 1 1 76 0 a38 38 0 1 1 -76 0" />
        </defs>
        <circle cx="50" cy="50" r="48" fill={fills[tone]} stroke="var(--ink)" stroke-width="3" />
        <circle cx="50" cy="50" r="30" fill="none" stroke={inks[tone]} stroke-width="1.5" />
        <text font-family="var(--font-sign)" font-size="9.5" letter-spacing="1.6" fill={inks[tone]}>
            <textPath href="#{ring}" textLength="236">{rim}</textPath>
        </text>
    </svg>
    <span class="relative flex items-center justify-center overflow-hidden rounded-full" style="width: {size * 0.58}px; height: {size * 0.58}px;">
        {@render children?.()}
    </span>
</span>
