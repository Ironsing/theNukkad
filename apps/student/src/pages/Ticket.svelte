<script lang="ts">
    import { ArrowLeft, Ban, ChefHat, CircleDollarSign, Hourglass, PackageSearch, RotateCcw, Timer } from "@lucide/svelte";
    import { push } from "svelte-spa-router";
    import { rupees } from "@thenukkad/core";
    import {
        Button,
        CodeTicket,
        ConfirmSheet,
        CuttingChai,
        EmptyState,
        IconButton,
        Skeleton,
        Stamp,
        atPhrase,
        keepAwake,
        toasts,
        whenLabel,
    } from "@thenukkad/ui";
    import Page from "../components/Page.svelte";
    import CartButton from "../components/CartButton.svelte";
    import StageTag from "../components/StageTag.svelte";
    import Progress from "../components/menu/Progress.svelte";
    import Receipt from "../components/menu/Receipt.svelte";
    import { activity, type Stage } from "../lib/activity.svelte";
    import { addAgain } from "../lib/reorder";

    let { params }: { params: { kind: string; id: string } } = $props();

    let checking = $state(true);
    let confirming = $state(false);
    let again = $state(false);
    let retried = false;

    const ticket = $derived(activity.find(params.kind, params.id));
    const isReady = $derived(ticket?.stage === "ready");

    $effect(() => {
        if (activity.loaded && !ticket && !retried) {
            retried = true;
            void activity.refresh().finally(() => (checking = false));
        }
    });

    $effect(() => {
        if (isReady) return keepAwake();
    });

    const steps = $derived(params.kind === "order" ? ["Placed", "Preparing", "Ready"] : ["Requested", "Accepted", "Ready"]);

    function position(stage: Stage, kind: string): { current: number; failed: boolean } {
        switch (stage) {
            case "requested":
                return { current: 0, failed: false };
            case "awaitingPayment":
                return { current: 1, failed: false };
            case "preparing":
                return { current: 1, failed: false };
            case "ready":
                return { current: 2, failed: false };
            case "collected":
                return { current: 3, failed: false };
            case "turnedDown":
                return { current: 1, failed: true };
            case "missed":
                return { current: kind === "order" ? 1 : 0, failed: true };
        }
    }

    const pos = $derived(ticket ? position(ticket.stage, ticket.kind) : { current: 0, failed: false });

    async function orderAgain() {
        if (!ticket) return;
        again = true;
        const wanted = ticket.lines.filter((l) => l.menuItemId !== null).map((l) => ({ itemId: l.menuItemId!, quantity: l.quantity }));
        const ok = await addAgain({ id: ticket.restaurantId, name: ticket.restaurantName }, wanted);
        again = false;
        if (ok) push("/cart");
    }

    function collect() {
        if (!ticket) return;
        activity.markCollected(ticket);
        confirming = false;
        toasts.show("Enjoy your food!", "success");
    }
</script>

<div class="mx-auto flex w-full max-w-md items-center justify-between px-4 pb-3" style="padding-top: calc(0.75rem + env(safe-area-inset-top))">
    <IconButton icon={ArrowLeft} label="Back to orders" href="#/orders" />
    <CartButton />
</div>

<Page>
    {#if !ticket}
        {#if !activity.loaded || checking}
            <div class="flex flex-col gap-4">
                <Skeleton class="h-24 w-full" />
                <Skeleton class="h-56 w-full" />
            </div>
        {:else}
            <EmptyState icon={PackageSearch} title="Can't find this order" aside="where did it go?">
                {activity.error || "It may have been removed."}
                {#snippet action()}<Button href="#/orders">My orders</Button>{/snippet}
            </EmptyState>
        {/if}
    {:else}
        <div class="flex flex-col gap-6">
            <header class="flex flex-col items-start gap-2">
                <StageTag stage={ticket.stage} />
                <h1 class="text-5xl leading-[0.95] text-ink">
                    <a href="#/restaurant/{ticket.restaurantId}">{ticket.restaurantName}</a>
                </h1>
                {#if ticket.deadline}
                    <p class="hand text-xl text-red">Pickup {atPhrase(ticket.deadline)}</p>
                {/if}
            </header>

            {#if ticket.stage === "ready" && ticket.otp}
                <section class="gingham sign-print relative flex flex-col items-center gap-4 px-4 pt-8 pb-7" aria-live="polite">
                    <Stamp text="Ready!" sub="Come get it" tone="red" tilt={-10} slam class="absolute -top-5 -left-2 z-10 bg-white" />
                    <div class="animate-pop -rotate-1 border-[3px] border-ink bg-red px-4 py-2 text-center shadow-ink">
                        <p class="font-sign text-4xl leading-none text-white uppercase">Your food is ready!</p>
                    </div>
                    <div class="w-full">
                        <CodeTicket code={ticket.otp} from={ticket.restaurantName} size="lg" stamp={false} />
                    </div>
                    <p class="hand -rotate-1 bg-white px-3 py-1 text-xl text-ink">Show this code at the counter</p>
                </section>

                <section class="sign p-4">
                    <h2 class="mb-2 text-2xl text-ink">At the counter</h2>
                    <ul class="flex flex-col gap-1">
                        {#each ticket.lines as line (line.id)}
                            <li class="flex items-baseline gap-3 text-lg font-semibold text-ink">
                                <span class="font-sign text-3xl text-red">{line.quantity}×</span>
                                <span>{line.name}</span>
                            </li>
                        {/each}
                    </ul>
                    {#if ticket.notes.trim() !== ""}
                        <p class="mt-2 border-t-2 border-dashed border-ink/30 pt-2 text-sm font-medium text-muted">Note: {ticket.notes}</p>
                    {/if}
                </section>

                <Button full size="lg" onclick={() => (confirming = true)}>I've collected it</Button>
            {:else if ticket.stage === "preparing"}
                <section class="sign flex flex-col items-center gap-2 px-5 py-6 text-center">
                    <CuttingChai size={64} steam />
                    <h2 class="text-3xl text-ink">Being prepared</h2>
                    <p class="font-semibold text-muted">Keep this open. Your code appears right here the moment it's ready, and your phone will buzz.</p>
                </section>
            {:else if ticket.stage === "requested"}
                <section class="sign flex flex-col items-center gap-2 px-5 py-6 text-center">
                    <Hourglass size={44} strokeWidth={2.4} class="text-ink" />
                    <h2 class="text-3xl text-ink">Waiting for an answer</h2>
                    <p class="font-semibold text-muted">{ticket.restaurantName} will accept or turn down your preorder. We'll let you know.</p>
                </section>
            {:else if ticket.stage === "awaitingPayment"}
                <section class="sign flex flex-col items-center gap-3 px-5 py-6 text-center">
                    <CircleDollarSign size={44} strokeWidth={2.4} class="text-red" />
                    <h2 class="text-3xl text-ink">Accepted! Pay to confirm</h2>
                    <p class="font-semibold text-muted">The kitchen starts once you've paid.</p>
                    <Button full size="lg" href="#/pay/{ticket.id}">Pay {rupees(ticket.total)}</Button>
                </section>
            {:else if ticket.stage === "turnedDown" || ticket.stage === "missed"}
                <section class="stripes sign p-1">
                    <div class="flex flex-col items-center gap-2 bg-surface px-5 py-6 text-center">
                        {#if ticket.stage === "turnedDown"}<Ban size={44} strokeWidth={2.4} class="text-red" />{:else}<Timer size={44} strokeWidth={2.4} class="text-red" />{/if}
                        <h2 class="text-3xl text-ink">{ticket.stage === "turnedDown" ? "Turned down" : "Not made"}</h2>
                        <p class="font-semibold text-muted">
                            {ticket.stage === "turnedDown"
                                ? `${ticket.restaurantName} couldn't take this preorder. Nothing was charged.`
                                : "The pickup time passed before this was confirmed. Nothing was charged."}
                        </p>
                        <Button full icon={RotateCcw} loading={again} onclick={orderAgain}>Order this again</Button>
                    </div>
                </section>
            {:else if ticket.stage === "collected"}
                <section class="sign flex flex-col items-center gap-3 px-5 py-6 text-center">
                    <Stamp text="Collected" tone="ink" tilt={-6} />
                    <p class="font-semibold text-muted">Hope it was good.</p>
                    <Button full icon={RotateCcw} loading={again} onclick={orderAgain}>Order this again</Button>
                    <Button variant="ghost" onclick={() => activity.undoCollected(ticket)}>Not collected yet? Undo</Button>
                </section>
            {/if}

            <Progress {steps} current={pos.current} failed={pos.failed} />

            <Receipt {ticket} />
            <p class="text-center text-sm font-medium text-muted"><ChefHat size={14} class="mr-1 inline" />Placed {whenLabel(ticket.createdAt)}</p>
        </div>

        <ConfirmSheet bind:open={confirming} title="Got your food?" confirmLabel="Yes, collected" cancelLabel="Not yet" onconfirm={collect}>
            This hides your code. Only confirm once you have the food in hand.
        </ConfirmSheet>
    {/if}
</Page>
