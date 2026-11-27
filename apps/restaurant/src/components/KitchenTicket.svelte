<script lang="ts">
    import { CalendarClock, Check, Hourglass, Undo2, X, Zap } from "@lucide/svelte";
    import { rupees } from "@thenukkad/core";
    import { Button, ConfirmSheet, Stamp, Tag, agoLabel, clock, timeLabel, whenLabel } from "@thenukkad/ui";
    import { itemCount, kitchen, type Ticket } from "../lib/kitchen.svelte";
    import Lines from "./Lines.svelte";
    import ReadyButton from "./ReadyButton.svelte";

    let { ticket }: { ticket: Ticket } = $props();

    let busy = $state(false);
    let declining = $state(false);

    const quiet = $derived(["handedOver", "turnedDown", "missed", "awaitingPayment"].includes(ticket.stage));
    const loud = $derived(ticket.stage === "toMake" || ticket.stage === "needsAnswer");
    const scheduled = $derived(ticket.kind === "preorder");

    const urgency = $derived.by(() => {
        if (ticket.stage !== "toMake" || ticket.deadline === null) {
            return null;
        }

        const at = clock.now.getTime();
        const start = kitchen.startBy(ticket);

        if (at > Date.parse(ticket.deadline)) {
            return "late";
        }

        return start !== null && at >= start.getTime() ? "now" : "wait";
    });

    const handedMs = $derived(ticket.stage === "handedOver" ? kitchen.handedAt(ticket) : null);

    async function ready() {
        busy = true;
        await kitchen.markReady(ticket);
        busy = false;
    }
</script>

<article
    class="relative overflow-hidden border-ink {quiet
        ? 'wobble border-2 bg-kraft-mid/70 opacity-85'
        : 'sign !shadow-ink-lg'} {loud ? 'bg-slip' : ''} {urgency === 'late' ? 'ring-4 ring-red' : ''}"
>
    <header
        class="flex items-center justify-between gap-3 px-4 py-2 {loud
            ? 'border-b-[3px] border-ink bg-accent text-on-accent'
            : ticket.stage === 'ready'
              ? 'border-b-[3px] border-ink bg-navy text-cream'
              : 'border-b-2 border-ink/40 text-ink'}"
    >
        <div class="min-w-0">
            {#if scheduled && ticket.deadline}
                <p class="label flex items-center gap-1 opacity-90"><CalendarClock size={14} strokeWidth={3} /> Scheduled for</p>
                <p class="font-sign text-2xl leading-none tracking-wide uppercase">{whenLabel(ticket.deadline, clock.now)}</p>
            {:else}
                <p class="label opacity-90">Placed at</p>
                <p class="font-sign text-3xl leading-none tabular-nums">{timeLabel(ticket.createdAt)}</p>
            {/if}
        </div>
        <div class="shrink-0 text-right">
            {#if scheduled}
                <p class="label opacity-90">Placed</p>
                <p class="font-sign text-lg leading-none">{timeLabel(ticket.createdAt)}</p>
            {:else}
                <p class="font-sign text-xl leading-none tracking-wide uppercase">{agoLabel(ticket.createdAt, clock.now)}</p>
            {/if}
        </div>
    </header>

    <div class="flex flex-col gap-3 px-4 py-4">
        {#if urgency === "late"}
            <div class="stripes -mx-1 flex items-center justify-center border-2 border-ink py-1">
                <span class="bg-white px-3 font-sign text-2xl tracking-wider text-red uppercase">Late! was due {timeLabel(ticket.deadline!)}</span>
            </div>
        {:else if urgency === "now"}
            <div class="flex items-center gap-2 border-[3px] border-ink bg-red px-3 py-1.5 text-white">
                <Zap size={26} strokeWidth={3.4} />
                <span class="font-sign text-3xl tracking-wider uppercase">Start now</span>
            </div>
        {:else if urgency === "wait"}
            <p class="label flex items-center gap-1.5 text-base text-ink">
                <Hourglass size={16} strokeWidth={3} /> Start by {timeLabel(kitchen.startBy(ticket)!)}
            </p>
        {/if}

        {#if ticket.stage === "awaitingPayment"}
            <Tag tone="kraft" icon={Hourglass}>Awaiting payment: don't start yet</Tag>
        {:else if ticket.stage === "turnedDown"}
            <Tag tone="kraft" icon={X}>Turned down</Tag>
        {:else if ticket.stage === "missed"}
            <Tag tone="kraft">Missed</Tag>
        {/if}

        <Lines lines={ticket.lines} notes={ticket.notes} size={quiet ? "small" : "big"} />

        {#if ticket.stage === "ready" && ticket.otp}
            <div class="flex items-center justify-between gap-3 border-t-[3px] border-dashed border-ink/50 pt-3">
                <span class="label text-ink">Code</span>
                <span class="gingham wobble border-[3px] border-ink px-3 py-0.5 font-sign text-6xl leading-none tracking-[0.12em] text-ink">
                    <span class="rounded bg-cream px-2">{ticket.otp}</span>
                </span>
            </div>
        {/if}

        <div class="flex items-end justify-between gap-3 {quiet ? 'text-sm' : ''}">
            <span class="label text-muted">{itemCount(ticket)} {itemCount(ticket) === 1 ? "item" : "items"}</span>
            <span class="font-sign leading-none text-ink tabular-nums {quiet ? 'text-xl' : 'text-3xl'}">{rupees(ticket.total)}</span>
        </div>

        {#if ticket.stage === "toMake"}
            <ReadyButton {busy} onconfirm={ready} />
        {:else if ticket.stage === "needsAnswer"}
            <div class="grid grid-cols-2 gap-3">
                <Button variant="secondary" size="lg" icon={X} onclick={() => (declining = true)}>Turn down</Button>
                <Button size="lg" icon={Check} onclick={() => kitchen.answer(ticket, true)}>Accept</Button>
            </div>
        {:else if ticket.stage === "ready"}
            <Button variant="ink" size="lg" full icon={Check} onclick={() => kitchen.handOver(ticket)}>Handed over</Button>
        {:else if ticket.stage === "handedOver"}
            <div class="flex items-center justify-between gap-3">
                <Stamp text="Handed over" sub={handedMs ? timeLabel(new Date(handedMs)) : undefined} tone="ink" tilt={-4} />
                <Button variant="ghost" size="sm" icon={Undo2} onclick={() => kitchen.undoHandOver(ticket)}>Undo</Button>
            </div>
        {/if}
    </div>
</article>

<ConfirmSheet
    bind:open={declining}
    title="Turn this one down?"
    confirmLabel="Turn down"
    cancelLabel="Keep it"
    danger
    onconfirm={() => {
        declining = false;
        void kitchen.answer(ticket, false);
    }}
>
    The student will see that you couldn't take their scheduled order. This can't be undone.
</ConfirmSheet>
