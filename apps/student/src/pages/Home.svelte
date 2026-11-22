<script lang="ts">
    import { ArrowRight, Plus, Soup } from "@lucide/svelte";
    import { rupees } from "@thenukkad/core";
    import { BrushMark, Button, EmptyState, SectionHead, Skeleton, Stamp, Tag, clock, openState, wall } from "@thenukkad/ui";
    import { activity } from "../lib/activity.svelte";
    import { places } from "../lib/places.svelte";
    import { addAgain } from "../lib/reorder";
    import CartButton from "../components/CartButton.svelte";
    import Page from "../components/Page.svelte";
    import Tabs from "../components/Tabs.svelte";
    import TicketCard from "../components/home/TicketCard.svelte";

    const hour = $derived(Math.floor(wall(clock.now).minutes / 60));
    const greeting = $derived(hour < 5 ? "Late night" : hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : hour < 21 ? "Good evening" : "Late night");
    const hint = $derived(hour < 11 ? "chai first?" : hour < 16 ? "lunch time!" : hour < 19 ? "snack o'clock" : "dinner sorted?");

    const openCount = $derived(places.sorted.filter((r) => ["open", "unknown"].includes(openState(r, clock.now).kind)).length);
    const readyCount = $derived(activity.active.filter((t) => t.stage === "ready").length);
    let adding = $state("");

    async function again(f: (typeof activity.favourites)[number]) {
        adding = `${f.restaurantId}:${f.itemId}`;
        await addAgain({ id: f.restaurantId, name: f.restaurantName }, [{ itemId: f.itemId, quantity: 1 }]);
        adding = "";
    }
</script>

<Page tabs>
    <header class="relative flex items-start justify-between gap-3 pt-[max(1rem,env(safe-area-inset-top))] pb-3">
        <span aria-hidden="true" class="deva pointer-events-none absolute top-6 left-28 text-[72px] leading-none text-ink/10 select-none">नमस्ते</span>
        <div class="relative">
            <p class="hand text-lg leading-none text-red">{hint}</p>
            <h1 class="relative mt-1 text-[44px] leading-[0.9]">
                <BrushMark tone="pink" class="absolute -inset-x-2 top-[40%] -z-0 h-[58%] w-[calc(100%+1rem)]" />
                <span class="relative">{greeting}</span>
            </h1>
        </div>
        <CartButton />
    </header>

    {#if !activity.loaded}
        <Skeleton class="mt-2 h-40 w-full" />
    {:else if activity.error}
        <p role="alert" class="sign mt-2 p-4 font-semibold text-red">{activity.error}</p>
    {:else if activity.active.length > 0}
        <section class="mt-2 flex flex-col gap-4" aria-label="Your orders">
            <SectionHead title={readyCount > 0 ? "Collect now" : "On the stove"} count={activity.active.length} deva="ऑर्डर" />
            {#each activity.active as ticket, i (`${ticket.kind}:${ticket.id}`)}
                <div class="relative animate-rise" style="animation-delay: {Math.min(i, 6) * 40}ms">
                    {#if ticket.stage === "ready" && i === 0}
                        <Stamp text="Ready" tone="red" tilt={-10} slam class="absolute -top-7 right-24 z-10 bg-cream" />
                    {/if}
                    <TicketCard {ticket} />
                </div>
            {/each}
        </section>
    {/if}

    <a href="#/restaurants" class="press sign sign-print relative mt-7 block overflow-hidden p-5">
        <div class="halftone absolute -top-4 -right-4 size-32 opacity-40" aria-hidden="true"></div>
        <span aria-hidden="true" class="deva pointer-events-none absolute right-3 bottom-1 text-[56px] leading-none text-red/20 select-none">मेनू</span>
        <p class="label relative text-ink-soft">
            {places.loaded ? `${openCount} stall${openCount === 1 ? "" : "s"} open now` : "Checking the stalls"}
        </p>
        <p class="relative mt-1 font-sign text-[40px] leading-[0.95] uppercase">
            Hungry?<br /><span class="text-red">Pick a stall</span>
        </p>
        <span class="relative mt-4 inline-flex min-h-12 items-center gap-2 border-[3px] border-ink bg-accent px-5 font-sign text-lg tracking-wide text-on-accent uppercase wobble shadow-ink-sm">
            See restaurants <ArrowRight size={20} strokeWidth={3} />
        </span>
    </a>

    <section class="mt-8" aria-label="Order again">
        <SectionHead title="Order again" deva="फिर से" />
        {#if !activity.loaded}
            <Skeleton class="mt-3 h-28 w-full" />
        {:else if activity.favourites.length === 0}
            <div class="sign mt-3 p-1">
                <EmptyState icon={Soup} title="No favourites yet" aside="order a few times!">
                    Your most-ordered dishes land here for one-tap reordering.
                </EmptyState>
            </div>
        {:else}
            <ul class="no-scrollbar -mx-4 mt-3 flex snap-x gap-3 overflow-x-auto px-4 pb-4">
                {#each activity.favourites as f, i (`${f.restaurantId}:${f.itemId}`)}
                    <li class="sign animate-rise flex w-44 shrink-0 snap-start flex-col justify-between gap-3 p-3" style="animation-delay: {Math.min(i, 6) * 40}ms">
                        <div>
                            <h3 class="line-clamp-2 text-xl leading-tight">{f.name}</h3>
                            <p class="truncate text-sm font-medium text-muted">{f.restaurantName}</p>
                            <Tag tone="ink" class="mt-1.5">{f.times}× ordered</Tag>
                        </div>
                        <div class="flex items-center justify-between gap-2">
                            <span class="font-sign text-xl">{rupees(f.price)}</span>
                            <Button size="sm" icon={Plus} loading={adding === `${f.restaurantId}:${f.itemId}`} onclick={() => again(f)}>Add</Button>
                        </div>
                    </li>
                {/each}
            </ul>
        {/if}
    </section>
</Page>

<Tabs active="home" />
