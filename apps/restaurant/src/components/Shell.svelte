<script lang="ts">
    import type { Snippet } from "svelte";
    import { CalendarClock, ClipboardList, Hash, Pause, Play, UserRound, UtensilsCrossed } from "@lucide/svelte";
    import { logoUrl } from "@thenukkad/core";
    import { Button, ConfirmSheet, Photo, TabBar, openLabel, openState } from "@thenukkad/ui";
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
</script>

<header
    class="sticky top-0 z-30 border-b-[3px] border-ink bg-kraft/90 px-4 pb-3 backdrop-blur-md"
    style="padding-top: calc(0.75rem + env(safe-area-inset-top))"
>
    <div class="mx-auto flex max-w-5xl flex-wrap items-center gap-x-4 gap-y-3">
        <div class="flex min-w-0 flex-1 items-center gap-3">
            {#if restaurant}
                <Photo
                    src={logoUrl(restaurant.id)}
                    alt={restaurant.name}
                    class="wobble size-12 shrink-0 border-[3px] border-ink bg-surface"
                />
            {/if}
            <div class="min-w-0">
                <h1 class="truncate text-3xl leading-none text-ink">{restaurant?.name ?? "Kitchen"}</h1>
                {#if restaurant}
                    <p class="hand -mt-0.5 truncate text-[15px] leading-tight text-muted">
                        {openLabel(openState(restaurant))}
                    </p>
                {/if}
            </div>
        </div>

        <div class="flex items-center gap-3">
            <div class="wobble-pill flex border-[3px] border-ink bg-surface p-0.5 shadow-ink-sm" role="group" aria-label="Taking orders">
                <button
                    type="button"
                    aria-pressed={!paused}
                    onclick={() => paused && kitchen.setPaused(false)}
                    class="wobble-pill flex min-h-11 items-center gap-1 px-3.5 font-sign tracking-wide uppercase {paused
                        ? 'text-muted'
                        : 'bg-navy text-cream'}"
                >
                    <Play size={16} strokeWidth={3} /> Open
                </button>
                <button
                    type="button"
                    aria-pressed={paused}
                    onclick={() => !paused && (pausing = true)}
                    class="wobble-pill flex min-h-11 items-center gap-1 px-3.5 font-sign tracking-wide uppercase {paused
                        ? 'bg-red text-white'
                        : 'text-muted'}"
                >
                    <Pause size={16} strokeWidth={3} /> Paused
                </button>
            </div>
            <Button size="md" icon={Hash} onclick={() => (checking = true)}>Check code</Button>
        </div>
    </div>
</header>

{#if paused}
    <div class="stripes border-b-[3px] border-ink">
        <div class="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-2.5">
            <p class="bg-white px-2 font-sign text-xl tracking-wide text-red uppercase">
                Paused: students can't order right now
            </p>
            <Button size="sm" variant="ink" icon={Play} onclick={() => kitchen.setPaused(false)}>Open again</Button>
        </div>
    </div>
{/if}

<main class="mx-auto max-w-5xl px-4 pt-5" style="padding-bottom: calc(8rem + env(safe-area-inset-bottom))">
    {@render children()}
</main>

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
    Students won't be able to place new orders until you open again. Orders already in the queue stay.
</ConfirmSheet>
