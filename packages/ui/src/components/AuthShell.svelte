<script lang="ts">
    import type { Snippet } from "svelte";
    import { ArrowLeft } from "@lucide/svelte";
    import Awning from "../art/Awning.svelte";
    import Stamp from "../art/Stamp.svelte";
    import IconButton from "./IconButton.svelte";

    let {
        app,
        title,
        subtitle,
        back,
        children,
        footer,
    }: {
        app: string;
        title: string;
        subtitle?: string;
        back?: string;
        children: Snippet;
        footer?: Snippet;
    } = $props();
</script>

<div class="relative flex min-h-dvh flex-col items-center px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-10">
    {#if back}
        <div class="absolute top-[max(1rem,env(safe-area-inset-top))] left-4 z-10">
            <IconButton icon={ArrowLeft} label="Back" href={back} />
        </div>
    {/if}

    <div class="mt-12 flex w-full max-w-sm flex-col items-center text-center">
        <p class="relative font-sign text-[64px] leading-[0.85] tracking-tight text-ink uppercase">
            <span class="mb-2 block text-[22px] leading-none tracking-[0.3em] text-ink-soft">@the</span>
            <span class="relative inline-block -rotate-2 bg-red px-3 pt-1 pb-2 text-white shadow-[5px_5px_0_var(--shade)] wobble">Nukkad</span>
        </p>
        <Stamp text={app} tone="ink" tilt={6} class="mt-4 bg-cream/70" />
    </div>

    <div class="mt-8 w-full max-w-sm">
        <div class="sign sign-print overflow-hidden !rounded-[18px_24px_16px_22px/22px_16px_24px_18px]">
            <Awning />
            <div class="px-5 pt-4 pb-6">
                <h1 class="text-[34px]">{title}</h1>
                {#if subtitle}
                    <p class="hand mt-1 text-lg leading-snug text-ink-soft">{subtitle}</p>
                {/if}
                <div class="mt-5">
                    {@render children()}
                </div>
            </div>
        </div>

        {#if footer}
            <div class="mt-7 text-center text-[15px] font-semibold">
                {@render footer()}
            </div>
        {/if}
    </div>
</div>
