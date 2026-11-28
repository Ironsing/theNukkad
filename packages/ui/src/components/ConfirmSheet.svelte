<script lang="ts">
    import type { Snippet } from "svelte";
    import Button from "./Button.svelte";
    import Sheet from "./Sheet.svelte";

    let {
        open = $bindable(false),
        title,
        confirmLabel,
        cancelLabel = "Not now",
        danger = false,
        busy = false,
        onconfirm,
        children,
    }: {
        open?: boolean;
        title: string;
        confirmLabel: string;
        cancelLabel?: string;
        danger?: boolean;
        busy?: boolean;
        onconfirm: () => void;
        children?: Snippet;
    } = $props();
</script>

<Sheet bind:open {title}>
    <div class="text-base font-medium text-ink">{@render children?.()}</div>
    {#snippet footer()}
        <div class="flex flex-col items-center gap-3">
            <Button full size="lg" variant={danger ? "danger" : "primary"} loading={busy} onclick={onconfirm}>
                {confirmLabel}
            </Button>
            <Button variant="ghost" disabled={busy} onclick={() => (open = false)}>{cancelLabel}</Button>
        </div>
    {/snippet}
</Sheet>
