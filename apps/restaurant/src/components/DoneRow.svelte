<script lang="ts">
    import { Undo2 } from "@lucide/svelte";
    import { timeLabel } from "@thenukkad/ui";
    import { kitchen, type Ticket } from "../lib/kitchen.svelte";

    let { ticket }: { ticket: Ticket } = $props();

    const handedMs = $derived(ticket.stage === "handedOver" ? kitchen.handedAt(ticket) : null);
    const summary = $derived(ticket.lines.map((l) => `${l.quantity} ${l.name}`).join(", "));
    const status = $derived(
        ticket.stage === "handedOver"
            ? `Handed over ${handedMs ? timeLabel(new Date(handedMs)) : ""}`
            : ticket.stage === "turnedDown"
              ? "Turned down"
              : "Not paid, not made",
    );
</script>

<li class="flex items-center gap-3 rounded-lg border-2 border-ink/40 bg-surface/70 px-3 py-2">
    <div class="min-w-0 flex-1">
        <p class="truncate font-semibold text-ink">{summary}</p>
        <p class="text-sm font-semibold text-muted">{status}</p>
    </div>
    {#if ticket.stage === "handedOver"}
        <button
            type="button"
            class="flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg px-3 font-semibold text-ink underline underline-offset-4"
            onclick={() => kitchen.undoHandOver(ticket)}
        >
            <Undo2 size={18} strokeWidth={2.6} /> Undo
        </button>
    {/if}
</li>
