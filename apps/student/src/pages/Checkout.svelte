<script lang="ts">
    import { untrack } from "svelte";
    import { replace } from "svelte-spa-router";
    import { CalendarClock, CircleAlert, Wallet, Zap } from "@lucide/svelte";
    import { MenuReader, myOrders, myPreorders, restaurants, rupees, type MenuItem, type Restaurant } from "@thenukkad/core";
    import {
        Button,
        ConfirmSheet,
        EmptyState,
        SectionHead,
        Segmented,
        Skeleton,
        TextField,
        TopBar,
        atPhrase,
        canOrderNow,
        clock,
        dayLabel,
        friendly,
        openLabel,
        openState,
        paymentsEnabled,
        scheduleSlots,
        toasts,
        wall,
    } from "@thenukkad/ui";
    import Page from "../components/Page.svelte";
    import SlotPicker from "../components/menu/SlotPicker.svelte";
    import { activity } from "../lib/activity.svelte";
    import { cart, groupCount, groupTotal } from "../lib/cart.svelte";
    import { places } from "../lib/places.svelte";

    let { params }: { params: { id: string } } = $props();

    let menu = $state<Map<string, MenuItem> | null>(null);
    let fetched = $state<Restaurant | null>(null);
    let chosen = $state<"asap" | "schedule" | null>(null);
    let pickedDay = $state<string | null>(null);
    let pickedSlot = $state<number | null>(null);
    let notes = $state(untrack(() => cart.group(params.id)?.notes ?? ""));
    let confirming = $state(false);
    let busy = $state(false);

    const restaurant = $derived(places.get(params.id) ?? fetched);
    const group = $derived(cart.group(params.id));
    const hours = $derived(restaurant ? openState(restaurant, clock.now) : null);
    const paused = $derived(hours?.kind === "paused");
    const soldOut = $derived(group && menu ? group.lines.filter((l) => menu!.get(l.itemId)?.available === false) : []);
    const ready = $derived(restaurant !== null && menu !== null);
    const asapOk = $derived(restaurant !== null && !paused && canOrderNow(restaurant, clock.now) && soldOut.length === 0);
    const mode = $derived(chosen === "schedule" || !asapOk ? "schedule" : "asap");

    const slots = $derived(restaurant && !paused ? scheduleSlots(restaurant, clock.now) : []);
    const days = $derived.by(() => {
        const seen = new Map<string, string>();
        for (const s of slots) {
            const k = wall(s).dayKey;
            if (!seen.has(k)) seen.set(k, dayLabel(s, clock.now));
        }
        return [...seen].map(([k, label]) => ({ key: k, label }));
    });
    const day = $derived(days.some((d) => d.key === pickedDay) ? pickedDay! : (days[0]?.key ?? ""));
    const daySlots = $derived(slots.filter((s) => wall(s).dayKey === day));
    const slot = $derived(daySlots.some((s) => s.getTime() === pickedSlot) ? pickedSlot : (daySlots[0]?.getTime() ?? null));

    const canPlace = $derived(ready && !paused && group !== null && (mode === "asap" || slot !== null));

    $effect(() => {
        const id = params.id;
        let dead = false;

        restaurants
            .get(id)
            .then((r) => !dead && (fetched = r))
            .catch(() => {});

        new MenuReader(id)
            .list()
            .then((list) => {
                if (dead) return;
                const map = new Map(list.map((i) => [i.id, i]));
                menu = map;
                untrack(() => cart.refresh(id, map));
            })
            .catch((e) => !dead && toasts.show(friendly(e), "error"));

        return () => (dead = true);
    });

    $effect(() => {
        const text = notes;
        untrack(() => cart.setNotes(params.id, text));
    });

    async function place() {
        if (!group || !canPlace) return;
        busy = true;

        try {
            const lines = group.lines.map((l) => ({ menuItemId: l.itemId, quantity: l.quantity }));
            const kind = mode === "asap" ? "order" : "preorder";
            const id =
                mode === "asap"
                    ? await myOrders.place({ restaurantId: params.id, notes: notes.trim(), lines })
                    : await myPreorders.place({ restaurantId: params.id, notes: notes.trim(), lines, deadline: new Date(slot!) });

            cart.clear(params.id);
            void activity.refresh();
            replace(`/ticket/${kind}/${id}`);
        } catch (e) {
            confirming = false;
            toasts.show(friendly(e), "error");
        } finally {
            busy = false;
        }
    }

    const asapReason = $derived(
        paused
            ? "Paused: not taking orders right now."
            : soldOut.length > 0
              ? `Sold out: ${soldOut.map((l) => l.name).join(", ")}. Schedule instead, or edit the cart.`
              : restaurant && hours
                ? `Closed right now (${openLabel(hours).toLowerCase()}). Schedule for later.`
                : "",
    );
</script>

<TopBar title="Checkout" subtitle={restaurant?.name} back />

<Page>
    {#if !group}
        <EmptyState icon={Wallet} title="Nothing to check out" aside="cart's empty">
            Add a few dishes first.
            {#snippet action()}<Button href="#/restaurants">Find food</Button>{/snippet}
        </EmptyState>
    {:else if !ready}
        <div class="mt-5 flex flex-col gap-4">
            <Skeleton class="h-14 w-full" />
            <Skeleton class="h-40 w-full" />
            <Skeleton class="h-24 w-full" />
        </div>
    {:else}
        <div class="mt-4 flex flex-col gap-6" style="padding-bottom: 7rem">
            <section class="flex flex-col gap-3">
                <SectionHead title="When?" deva="कब" />
                <Segmented
                    label="When"
                    value={mode}
                    onchange={(v) => (chosen = v)}
                    options={[
                        { value: "asap", label: "ASAP", icon: Zap, disabled: !asapOk },
                        { value: "schedule", label: "Schedule", icon: CalendarClock, disabled: paused },
                    ]}
                />
                {#if !asapOk}
                    <p class="flex items-start gap-2 text-[15px] font-semibold text-red"><CircleAlert size={18} strokeWidth={2.8} class="mt-0.5 shrink-0" />{asapReason}</p>
                {/if}
                {#if mode === "asap"}
                    <p class="hand text-lg text-ink">The kitchen starts right away. Your code shows up on the ticket when it's ready.</p>
                {:else if slots.length === 0}
                    <p class="font-semibold text-ink">No pickup slots in the next 24 hours.</p>
                {:else}
                    <div class="sign p-3">
                        <SlotPicker {days} {day} slots={daySlots} {slot} onday={(k) => (pickedDay = k)} onslot={(ms) => (pickedSlot = ms)} />
                    </div>
                {/if}
            </section>

            <section class="flex flex-col gap-2">
                <SectionHead title="Note" deva="नोट" />
                <TextField label="For the kitchen" bind:value={notes} multiline rows={2} maxlength={200} placeholder="Less spicy, no onion..." hint="{notes.length}/200" />
            </section>

            <section class="flex flex-col gap-2">
                <SectionHead title="Payment" deva="भुगतान" />
                <div class="sign flex items-start gap-3 p-3">
                    <Wallet size={22} strokeWidth={2.6} class="mt-0.5 shrink-0 text-red" />
                    <p class="text-[15px] font-semibold text-ink">
                        {#if mode === "asap"}
                            Pay at the counter when you collect.
                        {:else if paymentsEnabled}
                            Nothing to pay until the restaurant accepts. You'll be asked to pay then.
                        {:else}
                            Nothing to pay until the restaurant accepts. Pay at the counter for now.
                        {/if}
                    </p>
                </div>
            </section>

            <section class="flex flex-col gap-1.5 border-t-[3px] border-dashed border-ink pt-3">
                <div class="flex justify-between font-semibold text-ink"><span>{groupCount(group)} {groupCount(group) === 1 ? "item" : "items"}</span><a href="#/cart" class="underline decoration-pink decoration-[3px] underline-offset-4">Edit cart</a></div>
                <div class="flex items-baseline justify-between"><span class="label text-ink">Total</span><span class="font-sign text-4xl text-red">{rupees(groupTotal(group))}</span></div>
            </section>
        </div>

        <div class="fixed inset-x-0 bottom-0 z-30 flex justify-center border-t-[3px] border-ink bg-surface px-4 pt-3" style="padding-bottom: calc(0.75rem + env(safe-area-inset-bottom))">
            <div class="w-full max-w-md">
                <Button full size="lg" disabled={!canPlace} onclick={() => (confirming = true)}>
                    {mode === "asap" ? "Place order" : "Request preorder"}: {rupees(groupTotal(group))}
                </Button>
            </div>
        </div>

        <ConfirmSheet
            bind:open={confirming}
            title="Place this order?"
            confirmLabel={mode === "asap" ? "Yes, place it" : "Yes, request it"}
            cancelLabel="Go back"
            {busy}
            onconfirm={place}
        >
            <p class="font-sign text-2xl text-ink">{restaurant?.name}</p>
            <ul class="mt-2 flex flex-col gap-1">
                {#each group.lines as line (line.itemId)}
                    <li class="flex justify-between gap-3"><span>{line.quantity}× {line.name}</span><span class="font-sign">{rupees(line.price * line.quantity)}</span></li>
                {/each}
            </ul>
            <p class="mt-3 flex justify-between border-t-[3px] border-ink pt-2"><span class="label self-center">Total</span><span class="font-sign text-3xl text-red">{rupees(groupTotal(group))}</span></p>
            <p class="mt-2 font-semibold">{mode === "asap" ? "Ready as soon as the kitchen can." : `Pickup ${atPhrase(new Date(slot!))}.`}</p>
            <p class="hand mt-2 text-lg text-red">Once placed, an order can't be cancelled.</p>
        </ConfirmSheet>
    {/if}
</Page>
