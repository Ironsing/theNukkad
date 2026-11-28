<script lang="ts">
    import type { Snippet } from "svelte";

    let { tabs = false, children }: { tabs?: boolean; children: Snippet } = $props();
</script>

<main class="mx-auto w-full max-w-md px-4 {tabs ? 'pb-36' : 'pb-14'}">
    {@render children()}
</main>
