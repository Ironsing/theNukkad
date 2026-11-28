<script lang="ts">
    import { Check, Play, X } from "@lucide/svelte";
    import { Button, ConfirmSheet, agoLabel, clock, dayLabel, timeLabel } from "@thenukkad/ui";
    import { kitchen, type Ticket } from "../lib/kitchen.svelte";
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

    // One line per card: how long it has waited, or when it is wanted, and what to do about it.
    const when = $derived(
        scheduled && ticket.deadline ? `For ${timeLabel(ticket.deadline)}` : agoLabel(ticket.createdAt, now),
    );

    const status = $derived.by(() => {
        switch (ticket.stage) {
            case "toMake":
                if (!scheduled) return "";
                if (late) return "Late";
                return due ? "Start now" : `Start by ${timeLabel(kitchen.startBy(ticket)!)}`;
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
    <header class="flex min-h-14 items-center justify-between gap-3 border-b-2 border-ink px-4 py-2.5 {band}">
        {#if ticket.stage === "ready" && ticket.otp}
            <p class="font-sign text-xl leading-none tracking-wide uppercase">Code</p>
            <p class="font-sign text-5xl leading-none tracking-[0.18em] tabular-nums">{ticket.otp}</p>
        {:else}
            <p class="font-sign text-2xl leading-none tracking-wide uppercase">{when}</p>
            {#if status}
                <p
                    class="shrink-0 font-sign text-xl leading-none tracking-wide uppercase {late
                        ? 'rounded-md bg-white px-2 py-1 text-red'
                        : ''}"
                >
                    {status}
                </p>
            {/if}
        {/if}
    </header>

    <div class="flex flex-col gap-4 p-4">
        <Lines lines={ticket.lines} notes={ticket.notes} />

        {#if ticket.stage === "toMake" && (due || !scheduled)}
            <ReadyButton {busy} onconfirm={ready} />
        {:else if ticket.stage === "toMake"}
            <Button variant="secondary" full icon={Play} onclick={() => kitchen.startEarly(ticket)}>Start now</Button>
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
