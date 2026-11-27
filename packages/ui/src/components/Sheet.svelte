<script lang="ts">
    import type { Snippet } from "svelte";
    import { fade, fly } from "svelte/transition";
    import { X } from "@lucide/svelte";
    import Awning from "../art/Awning.svelte";
    import IconButton from "./IconButton.svelte";

    let {
        open = $bindable(false),
        title,
        onclose,
        children,
        footer,
    }: {
        open?: boolean;
        title: string;
        onclose?: () => void;
        children?: Snippet;
        footer?: Snippet;
    } = $props();

    let panel = $state<HTMLElement>();
    const titleId = $props.id();

    function close() {
        open = false;
        onclose?.();
    }

    function keydown(event: KeyboardEvent) {
        if (open && event.key === "Escape") {
            event.stopPropagation();
            close();
        }
    }

    $effect(() => {
        if (!open) {
            return;
        }

        const opener = document.activeElement as HTMLElement | null;
        const overflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        queueMicrotask(() => panel?.focus());

        return () => {
            document.body.style.overflow = overflow;
            opener?.focus?.();
        };
    });
</script>

<svelte:window onkeydown={keydown} />

{#if open}
    <div class="fixed inset-0 z-50 flex items-end justify-center">
        <button
            type="button"
            tabindex="-1"
            aria-label="Close"
            class="absolute inset-0 cursor-default bg-[var(--scrim)]"
            onclick={close}
            transition:fade={{ duration: 180 }}
        ></button>
        <div
            bind:this={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabindex="-1"
            transition:fly={{ y: 480, duration: 280 }}
            class="relative flex max-h-[88dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[22px] border-[3px] border-b-0 border-ink bg-surface shadow-[0_-6px_0_var(--shade)] outline-none"
        >
            <Awning class="shrink-0" />
            <div class="flex items-center gap-3 px-5 pt-3 pb-2">
                <h2 id={titleId} class="min-w-0 flex-1 text-3xl text-ink">{title}</h2>
                <IconButton icon={X} label="Close" onclick={close} />
            </div>
            <div class="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5">
                {@render children?.()}
            </div>
            {#if footer}
                <div
                    class="shrink-0 border-t-[3px] border-ink bg-surface-2 px-5 pt-4"
                    style="padding-bottom: calc(1rem + env(safe-area-inset-bottom))"
                >
                    {@render footer()}
                </div>
            {/if}
        </div>
    </div>
{/if}
