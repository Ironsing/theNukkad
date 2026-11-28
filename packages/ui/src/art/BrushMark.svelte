<script lang="ts">
    let {
        tone = "pink",
        class: className = "",
    }: { tone?: "pink" | "red" | "white" | "ink"; class?: string } = $props();

    const colour = $derived({ pink: "text-pink", red: "text-red", white: "text-white", ink: "text-ink" }[tone]);
</script>

<!-- A dry-brush swipe to sit behind a word. Position it absolutely inside a relative parent. -->
<svg viewBox="0 0 200 40" preserveAspectRatio="none" class="pointer-events-none {colour} {className}" aria-hidden="true">
    <path
        d="M4 14 C30 6 70 9 110 7 C150 5 180 8 196 10 L194 18 C198 22 190 28 196 32 C160 36 110 33 70 35 C40 37 18 34 6 33 C10 28 2 24 8 20 C2 18 6 16 4 14 Z"
        fill="currentColor"
    />
    <path d="M14 12 C60 10 120 11 186 12" stroke="var(--kraft)" stroke-width="1.2" opacity="0.5" fill="none" />
    <path d="M20 29 C70 30 130 28 182 30" stroke="var(--kraft)" stroke-width="1" opacity="0.4" fill="none" />
</svg>
