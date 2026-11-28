<script lang="ts">
    let {
        text,
        sub,
        tone = "red",
        tilt = -8,
        slam = false,
        class: className = "",
    }: {
        text: string;
        sub?: string;
        tone?: "red" | "ink" | "pink";
        tilt?: number;
        slam?: boolean;
        class?: string;
    } = $props();

    const color = $derived(tone === "red" ? "var(--red)" : tone === "pink" ? "var(--pink)" : "var(--ink)");
</script>

<span
    class="inline-flex flex-col items-center px-3 py-1.5 {slam ? 'animate-slam' : ''} {className}"
    style="color: {color}; border: 3px solid {color}; outline: 1.5px solid {color}; outline-offset: 2px; border-radius: 6px; transform: rotate({tilt}deg); opacity: 0.92;"
>
    <span class="font-sign text-lg leading-none tracking-wider uppercase">{text}</span>
    {#if sub}
        <span class="mt-0.5 font-sign text-[9px] tracking-[0.2em] uppercase">{sub}</span>
    {/if}
</span>
