<script lang="ts">
    import { Photo, Seal } from "@thenukkad/ui";

    let {
        name,
        logo,
        size = 72,
        tone = "cream",
    }: { name: string; logo?: string | null; size?: number; tone?: "cream" | "red" | "pink" | "ink" } = $props();
</script>

<Seal text={name} {size} {tone}>
    <Photo src={logo} alt={name} class="size-full object-cover" />
</Seal>
