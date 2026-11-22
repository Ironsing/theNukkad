<script lang="ts">
    import { ChevronRight } from "@lucide/svelte";
    import { rupees } from "@thenukkad/core";
    import { CodeTicket, agoLabel, atPhrase, clock } from "@thenukkad/ui";
    import type { Ticket } from "../../lib/activity.svelte";
    import StageTag from "../StageTag.svelte";

    let { ticket }: { ticket: Ticket } = $props();

    const items = $derived(ticket.lines.reduce((n, l) => n + l.quantity, 0));
    const summary = $derived(
        ticket.lines
            .slice(0, 2)
            .map((l) => `${l.quantity}× ${l.name}`)
            .join(", ") + (ticket.lines.length > 2 ? ` +${ticket.lines.length - 2} more` : ""),
    );
    const ready = $derived(ticket.stage === "ready" && ticket.otp !== null);
    const when = $derived(
        ticket.deadline && ticket.kind === "preorder" ? `For ${atPhrase(ticket.deadline, clock.now)}` : agoLabel(ticket.createdAt, clock.now),
    );
</script>

<a
    href="#/ticket/{ticket.kind}/{ticket.id}"
    class="press sign block overflow-hidden {ready ? 'sign-print' : ''}"
    aria-label="{ticket.restaurantName}, {items} items"
>
    {#if ready}
        <div class="gingham flex items-center justify-between gap-2 border-b-[3px] border-ink px-4 py-2">
            <span class="rounded bg-white px-2 py-0.5 font-sign text-xl tracking-wide text-red uppercase">Ready! Collect now</span>
            <span class="hand rounded bg-white/80 px-1.5 text-sm text-ink">{agoLabel(ticket.readyAt ?? ticket.createdAt, clock.now)}</span>
        </div>
    {/if}
    <div class="p-4">
        <div class="flex items-start justify-between gap-3">
            <div class="min-w-0">
                <h3 class="truncate text-2xl leading-tight">{ticket.restaurantName}</h3>
                <p class="truncate text-sm font-medium text-muted">{summary}</p>
            </div>
            <ChevronRight size={22} strokeWidth={3} class="mt-1 shrink-0 text-ink" />
        </div>
        {#if ready && ticket.otp}
            <div class="mt-3">
                <CodeTicket code={ticket.otp} from={ticket.restaurantName} size="sm" />
            </div>
        {/if}
        <div class="mt-3 flex flex-wrap items-center gap-2">
            {#if !ready}<StageTag stage={ticket.stage} />{/if}
            <span class="hand text-sm text-muted">{when}</span>
            <span class="ml-auto font-sign text-xl text-ink">{rupees(ticket.total)}</span>
        </div>
    </div>
</a>
