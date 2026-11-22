<script lang="ts">
    import type { Snippet } from "svelte";
    import { ArrowLeft } from "@lucide/svelte";
    import IconButton from "./IconButton.svelte";

    let {
        title,
        subtitle,
        back,
        right,
    }: {
        title: string;
        subtitle?: string;
        back?: string | boolean;
        right?: Snippet;
    } = $props();

    const href = $derived(typeof back === "string" ? (back.startsWith("#") ? back : `#${back}`) : undefined);
</script>

<header
    class="sticky top-0 z-30 border-b-[3px] border-ink bg-kraft/85 px-4 pb-3 backdrop-blur-md"
    style="padding-top: calc(0.75rem + env(safe-area-inset-top))"
>
    <div class="mx-auto flex max-w-2xl items-center gap-3">
        {#if back}
            <IconButton icon={ArrowLeft} label="Back" {href} onclick={href ? undefined : () => history.back()} />
        {/if}
        <div class="min-w-0 flex-1">
            <h1 class="truncate text-3xl text-ink">{title}</h1>
            {#if subtitle}
                <p class="hand -mt-0.5 truncate text-[15px] leading-tight text-muted">{subtitle}</p>
            {/if}
        </div>
        {#if right}
            <div class="flex shrink-0 items-center gap-2">{@render right()}</div>
        {/if}
    </div>
</header>
