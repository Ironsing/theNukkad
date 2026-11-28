<script lang="ts">
    import type { Snippet } from "svelte";
    import { ArrowLeft } from "@lucide/svelte";
    import Awning from "../art/Awning.svelte";
    import Stamp from "../art/Stamp.svelte";
    import Tapri from "../art/Tapri.svelte";
    import IconButton from "./IconButton.svelte";

    let {
        app,
        title,
        subtitle,
        back,
        plain = false,
        children,
        footer,
    }: {
        app: string;
        title: string;
        subtitle?: string;
        back?: string;
        // The kitchen's quieter layout: the picture beside a plain form.
        plain?: boolean;
        children: Snippet;
        footer?: Snippet;
    } = $props();
</script>

{#if plain}
    <div class="flex min-h-dvh flex-col md:landscape:flex-row">
        <div
            class="relative h-[32dvh] shrink-0 overflow-hidden border-b-2 border-ink md:landscape:h-auto md:landscape:w-1/2 md:landscape:border-r-2 md:landscape:border-b-0"
        >
            <Tapri class="absolute inset-0 size-full" />
            {#if back}
                <div class="absolute top-[max(1rem,env(safe-area-inset-top))] left-4">
                    <IconButton icon={ArrowLeft} label="Back" href={back} />
                </div>
            {/if}
        </div>

        <div class="flex flex-1 items-start justify-center px-5 pt-7 pb-10 md:landscape:items-center">
            <div class="w-full max-w-sm">
                <p class="font-sign text-2xl text-ink-soft uppercase">@theNukkad {app}</p>
                <h1 class="mt-1 text-5xl text-ink">{title}</h1>
                {#if subtitle}
                    <p class="mt-1 text-lg font-medium text-ink-soft">{subtitle}</p>
                {/if}

                <div class="sign mt-6 px-5 py-6">
                    {@render children()}
                </div>

                {#if footer}
                    <div class="mt-6 text-center text-[15px] font-semibold">
                        {@render footer()}
                    </div>
                {/if}
            </div>
        </div>
    </div>
{:else}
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
            <div class="wobble -mb-3 ml-3 h-28 rotate-1 overflow-hidden border-[3px] border-ink shadow-ink">
                <Tapri class="size-full" focus="xMidYMid" />
            </div>
            <div class="sign sign-print relative overflow-hidden !rounded-[18px_24px_16px_22px/22px_16px_24px_18px]">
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
{/if}
