<script lang="ts">
    import { Check, X } from "@lucide/svelte";
    import { rupees } from "@thenukkad/core";
    import { Button, ConfirmSheet, agoLabel, clock, dayLabel, timeLabel } from "@thenukkad/ui";
    import { itemCount, kitchen, type Ticket } from "../lib/kitchen.svelte";
    import Lines from "./Lines.svelte";
    import ReadyButton from "./ReadyButton.svelte";

    let { ticket }: { ticket: Ticket } = $props();

    let busy = $state(false);
    let declining = $state(false);

    const now = $derived(clock.now);
    const scheduled = $derived(ticket.kind === "preorder");
    const due = $derived(kitchen.isDue(ticket));
    const late = $derived(ticket.stage === "toMake" && ticket.deadline !== null && now.getTime() > Date.parse(ticket.deadline));

    const band = $derived.by(() => {
        switch (ticket.stage) {
            case "toMake":
                if (!scheduled) return "bg-navy text-cream dark:bg-cream dark:text-navy";
                return due ? "bg-red text-white" : "bg-kraft-mid text-navy";
            case "ready":
                return "bg-pink text-navy";
            case "needsAnswer":
                return "bg-navy text-cream dark:bg-cream dark:text-navy";
            default:
                return "bg-surface-2 text-ink";
        }
    });

    const when = $derived.by(() => {
        if (!scheduled || ticket.deadline === null) {
            return `Placed ${timeLabel(ticket.createdAt)}`;
        }

        return `For ${timeLabel(ticket.deadline)}`;
    });

    const status = $derived.by(() => {
        switch (ticket.stage) {
            case "toMake":
                if (!scheduled) return agoLabel(ticket.createdAt, now);
                if (late) return "Late";
                return due ? "Start now" : `Start by ${timeLabel(kitchen.startBy(ticket)!)}`;
            case "ready":
                return `Ready ${agoLabel(ticket.readyAt ?? ticket.createdAt, now)}`;
            case "needsAnswer":
                return ticket.deadline ? dayLabel(ticket.deadline, now) : "";
            case "awaitingPayment":
                return "Not paid yet";
            default:
                return "";
        }
    });

    async function ready() {
        busy = true;
        await kitchen.markReady(ticket);
        busy = false;
    }
</script>

<article
    class="overflow-hidden rounded-xl border-2 border-ink bg-surface shadow-[3px_3px_0_var(--shade)] {late
        ? 'outline-4 outline-offset-2 outline-red'
        : ''}"
>
    <header class="flex items-center justify-between gap-3 border-b-2 border-ink px-4 py-2.5 {band}">
        <p class="font-sign text-2xl leading-none tracking-wide uppercase">{when}</p>
        <p
            class="shrink-0 font-sign text-xl leading-none tracking-wide uppercase {late
                ? 'rounded-md bg-white px-2 py-1 text-red'
                : ''}"
        >
            {status}
        </p>
    </header>

    <div class="flex flex-col gap-4 p-4">
        {#if ticket.stage === "awaitingPayment"}
            <p class="font-semibold text-muted">Don't start until the student pays.</p>
        {/if}

        <Lines lines={ticket.lines} notes={ticket.notes} />

        {#if ticket.stage === "ready" && ticket.otp}
            <div class="flex items-center justify-between gap-3 rounded-lg border-2 border-ink bg-white px-4 py-2 text-navy">
                <span class="font-semibold">Code</span>
                <span class="font-sign text-5xl leading-none tracking-[0.18em] tabular-nums">{ticket.otp}</span>
            </div>
        {/if}

        <p class="text-[15px] font-semibold text-muted">
            {itemCount(ticket)} {itemCount(ticket) === 1 ? "item" : "items"}, {rupees(ticket.total)}
        </p>

        {#if ticket.stage === "toMake" && (!scheduled || due)}
            <ReadyButton {busy} onconfirm={ready} />
        {:else if ticket.stage === "needsAnswer"}
            <div class="grid grid-cols-2 gap-3">
                <Button variant="secondary" size="lg" icon={X} onclick={() => (declining = true)}>Turn down</Button>
                <Button size="lg" icon={Check} onclick={() => kitchen.answer(ticket, true)}>Accept</Button>
            </div>
        {:else if ticket.stage === "ready"}
            <Button variant="secondary" size="lg" full icon={Check} onclick={() => kitchen.handOver(ticket)}>Handed over</Button>
        {/if}
    </div>
</article>

<ConfirmSheet
    bind:open={declining}
    title="Turn this order down?"
    confirmLabel="Turn down"
    cancelLabel="Keep it"
    danger
    onconfirm={() => {
        declining = false;
        void kitchen.answer(ticket, false);
    }}
>
    The student will see that you can't make it. You can't undo this.
</ConfirmSheet>
