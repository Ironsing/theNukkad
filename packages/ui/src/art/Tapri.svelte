<script lang="ts">
    import picture from "./tapri.jpg";

    let {
        fit = "slice",
        focus = "xMidYMid",
        class: className = "",
    }: { fit?: "slice" | "meet"; focus?: string; class?: string } = $props();
</script>

<!-- Inline rather than an <img> so the seal can use the page's Devanagari font. -->
<svg
    viewBox="0 0 1199 896"
    preserveAspectRatio="{focus} {fit}"
    class="tapri {className}"
    role="img"
    aria-label="A tea stall counter: one man in a pink gingham cloth puts on sunglasses while another looks on"
>
    <image href={picture} width="1199" height="896" />

    <!-- Our seal painted over the payment sign on the counter. -->
    <g transform="translate(834 722)">
        <rect x="-74" y="-30" width="148" height="34" rx="6" fill="var(--white)" />
        <circle r="36" fill="var(--red)" stroke="var(--navy)" stroke-width="4" />
        <circle r="29" fill="none" stroke="var(--white)" stroke-width="2" stroke-dasharray="4 4" />
        <text y="7" text-anchor="middle" fill="var(--white)" font-family="var(--font-deva)" font-size="20">नुक्कड़</text>
    </g>
</svg>

<style>
    :global(.dark) .tapri {
        filter: brightness(0.82) saturate(0.95);
    }
</style>
