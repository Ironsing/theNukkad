<script lang="ts">
    import { rupees } from "@thenukkad/core";
    import { atPhrase, whenLabel } from "@thenukkad/ui";
    import type { Ticket } from "../../lib/activity.svelte";

    let { ticket }: { ticket: Ticket } = $props();
</script>

<div class="drop-shadow-[4px_4px_0_var(--shade)]">
    <section class="perforated bg-slip px-4 py-5" aria-label="Receipt">
        <p class="label mb-2 text-muted">Receipt from {ticket.restaurantName}</p>
        <ul class="flex flex-col gap-1.5">
            {#each ticket.lines as line (line.id)}
                <li class="flex items-baseline gap-2 font-semibold text-ink">
                    <span class="font-sign text-lg">{line.quantity}×</span>
                    <span class="min-w-0 flex-1">{line.name}</span>
                    <span class="font-sign text-lg">{rupees(line.price * line.quantity)}</span>
                </li>
            {/each}
        </ul>
        {#if ticket.notes.trim() !== ""}
            <p class="mt-3 border-t-2 border-dashed border-ink/30 pt-2 text-sm font-medium text-ink"><span class="label mr-1 text-muted">Note</span>{ticket.notes}</p>
        {/if}
        <div class="mt-3 flex items-baseline justify-between border-t-[3px] border-ink pt-2">
            <span class="label text-ink">Total</span>
            <span class="font-sign text-3xl text-red">{rupees(ticket.total)}</span>
        </div>
        <dl class="mt-3 flex flex-col gap-0.5 text-sm font-medium text-muted">
            <div class="flex justify-between"><dt>Placed</dt><dd>{whenLabel(ticket.createdAt)}</dd></div>
            {#if ticket.deadline}
                <div class="flex justify-between"><dt>Requested for</dt><dd>{atPhrase(ticket.deadline)}</dd></div>
            {/if}
        </dl>
    </section>
</div>
