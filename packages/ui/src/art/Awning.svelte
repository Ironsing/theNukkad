<script lang="ts">
    import { uid } from "./uid";

    let { class: className = "" }: { class?: string } = $props();

    const stripes = uid("awning");
</script>

<svg class="block w-full {className}" height="30" aria-hidden="true">
    <defs>
        <pattern id={stripes} width="28" height="30" patternUnits="userSpaceOnUse">
            <path d="M0 0H14V20A7 7 0 0 1 0 20Z" fill="var(--red)" />
            <path d="M14 0H28V20A7 7 0 0 1 14 20Z" fill="var(--white)" />
            <path d="M0 20A7 7 0 0 0 14 20A7 7 0 0 0 28 20" fill="none" stroke="var(--ink)" stroke-width="2.5" />
            <path d="M14 0V20" stroke="var(--ink)" stroke-width="1" opacity="0.35" />
        </pattern>
    </defs>
    <rect width="100%" height="30" fill="url(#{stripes})" />
    <rect width="100%" height="2.5" fill="var(--ink)" />
</svg>
