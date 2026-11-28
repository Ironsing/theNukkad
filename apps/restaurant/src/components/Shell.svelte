<script lang="ts">
    import type { Snippet } from "svelte";
    import { CalendarClock, ClipboardList, Hash, UserRound, UtensilsCrossed } from "@lucide/svelte";
    import { logoUrl } from "@thenukkad/core";
    import { Button, ConfirmSheet, Photo, TabBar, clockLabel, openLabel, openState } from "@thenukkad/ui";
    import { kitchen } from "../lib/kitchen.svelte";
    import CheckCode from "./CheckCode.svelte";

    let {
        active,
        children,
    }: { active: "orders" | "preorders" | "menu" | "account"; children: Snippet } = $props();

    let checking = $state(false);
    let pausing = $state(false);

    const restaurant = $derived(kitchen.restaurant);
    const paused = $derived(restaurant?.status === "closedManually");
    const items = $derived([
        { href: "#/orders", label: "Orders", icon: ClipboardList, match: "orders", badge: kitchen.newOrders },
        { href: "#/preorders", label: "Scheduled", icon: CalendarClock, match: "preorders", badge: kitchen.needsAnswer },
        { href: "#/menu", label: "Menu", icon: UtensilsCrossed, match: "menu" },
        { href: "#/account", label: "Account", icon: UserRound, match: "account" },
    ]);

    function hoursNow(r: NonNullable<typeof restaurant>) {
        const state = openState(r);

        return state.kind === "open" && state.closes !== null ? `Closes ${clockLabel(state.closes)}` : openLabel(state);
    }

    function flip() {
        if (paused) {
            void kitchen.setPaused(false);
        } else {
            pausing = true;
        }
    }
</script>

<header
    class="sticky top-0 z-30 border-b-2 border-ink bg-kraft px-4 pb-3"
    style="padding-top: calc(0.75rem + env(safe-area-inset-top))"
>
    <div class="mx-auto flex max-w-6xl items-center gap-3">
        {#if restaurant}
            <Photo
                src={logoUrl(restaurant.id)}
                alt={restaurant.name}
                class="size-11 shrink-0 rounded-lg border-2 border-ink bg-surface text-sm"
            />
        {/if}
        <div class="min-w-0 flex-1">
            <h1 class="truncate text-2xl leading-none text-ink sm:text-3xl">{restaurant?.name ?? "Kitchen"}</h1>
            {#if restaurant}
                <p class="truncate text-[15px] font-semibold text-muted">
                    {paused ? "Paused" : hoursNow(restaurant)}
                </p>
            {/if}
        </div>

        {#if restaurant}
            <button
                type="button"
                role="switch"
                aria-checked={!paused}
                onclick={flip}
                aria-label="Taking orders" class="flex min-h-12 shrink-0 items-center gap-2 rounded-full border-2 border-ink bg-surface py-1.5 pr-1.5 pl-4 shadow-[2px_2px_0_var(--shade)]"
            >
                <span class="font-semibold text-ink"><span class="hidden sm:inline">Taking orders</span><span class="sm:hidden">{paused ? "Paused" : "Open"}</span></span>
                <span
                    class="relative h-8 w-14 rounded-full border-2 border-ink transition-colors {paused ? 'bg-kraft-mid' : 'bg-veg'}"
                    aria-hidden="true"
                >
                    <span
                        class="absolute top-0.5 left-0.5 size-6 rounded-full border-2 border-ink bg-white transition-transform {paused
                            ? ''
                            : 'translate-x-6'}"
                    ></span>
                </span>
            </button>
        {/if}

        <div class="hidden shrink-0 md:block">
            <Button size="lg" icon={Hash} onclick={() => (checking = true)}>Check code</Button>
        </div>
    </div>
</header>

{#if paused}
    <div class="border-b-2 border-ink bg-red text-white">
        <div class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2.5">
            <p class="text-lg font-bold">Paused. Students can't place orders until you switch Taking orders back on.</p>
        </div>
    </div>
{/if}

<main class="mx-auto max-w-6xl px-4 pt-4 pb-[calc(11rem+env(safe-area-inset-bottom))] md:pb-[calc(7rem+env(safe-area-inset-bottom))]">
    {@render children()}
</main>

<div class="fixed right-4 z-40 md:hidden" style="bottom: calc(5.75rem + env(safe-area-inset-bottom))">
    <Button size="lg" icon={Hash} onclick={() => (checking = true)}>Check code</Button>
</div>

<TabBar {items} {active} />

<CheckCode bind:open={checking} />

<ConfirmSheet
    bind:open={pausing}
    title="Pause orders?"
    confirmLabel="Pause"
    cancelLabel="Keep open"
    danger
    onconfirm={() => {
        pausing = false;
        void kitchen.setPaused(true);
    }}
>
    Students can't place new orders until you switch this back on. Orders you already have stay.
</ConfirmSheet>
