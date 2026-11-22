<script lang="ts">
    import { untrack } from "svelte";
    import { ArrowLeft, Leaf, MapPin, Phone, UtensilsCrossed } from "@lucide/svelte";
    import { MenuReader, foldMenuItems, menuSections, restaurants, type MenuItem, type Restaurant } from "@thenukkad/core";
    import {
        Awning,
        Button,
        Chip,
        Coach,
        EmptyState,
        IconButton,
        Photo,
        SectionHead,
        Seal,
        Skeleton,
        Tag,
        clock,
        friendly,
        hoursLabel,
        openLabel,
        openState,
    } from "@thenukkad/ui";
    import Page from "../components/Page.svelte";
    import CartButton from "../components/CartButton.svelte";
    import DishRow from "../components/menu/DishRow.svelte";
    import DishSheet from "../components/menu/DishSheet.svelte";
    import CartBar from "../components/menu/CartBar.svelte";
    import { cart, prefs } from "../lib/cart.svelte";
    import { places } from "../lib/places.svelte";

    let { params }: { params: { id: string } } = $props();

    let items = $state<MenuItem[]>([]);
    let loaded = $state(false);
    let error = $state("");
    let fetched = $state<Restaurant | null>(null);
    let missing = $state(false);
    let attempt = $state(0);
    let picked = $state<string | null>(null);
    let sheetOpen = $state(false);
    let category = $state("");

    const restaurant = $derived(places.get(params.id) ?? fetched);
    const hours = $derived(restaurant ? openState(restaurant, clock.now) : null);
    const paused = $derived(hours?.kind === "paused");
    const closed = $derived(hours?.kind === "closed");
    const visible = $derived(prefs.vegOnly ? items.filter((i) => i.diet === "veg") : items);
    const sections = $derived(menuSections(visible));
    const group = $derived(cart.group(params.id));
    const current = $derived(items.find((i) => i.id === picked) ?? null);

    function sync(id: string, list: MenuItem[]) {
        untrack(() => cart.refresh(id, new Map(list.map((i) => [i.id, i]))));
    }

    $effect(() => {
        const id = params.id;
        void attempt;
        items = [];
        loaded = false;
        error = "";
        missing = false;
        fetched = null;
        let dead = false;
        const reader = new MenuReader(id);

        restaurants
            .get(id)
            .then((r) => {
                if (dead) return;
                fetched = r;
                missing = r === null;
            })
            .catch(() => {});

        reader
            .list()
            .then((list) => {
                if (dead) return;
                items = list;
                loaded = true;
                sync(id, list);
            })
            .catch((e) => {
                if (dead) return;
                error = friendly(e);
                loaded = true;
            });

        const stop = reader.subscribe((change) => {
            items = foldMenuItems(items, change);
            sync(id, items);
        });

        return () => {
            dead = true;
            stop();
        };
    });

    function setQuantity(item: MenuItem, next: number) {
        if (!restaurant) return;
        cart.set({ id: restaurant.id, name: restaurant.name }, item, next);
    }

    function jump(name: string) {
        category = name;
        document.getElementById(`cat-${name}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function open(item: MenuItem) {
        picked = item.id;
        sheetOpen = true;
    }
</script>

<Page>
    <div class="flex items-center justify-between pb-3" style="padding-top: calc(0.75rem + env(safe-area-inset-top))">
        <IconButton icon={ArrowLeft} label="Back" href="#/restaurants" />
        <CartButton />
    </div>

    {#if missing}
        <EmptyState icon={UtensilsCrossed} title="No such restaurant" aside="wrong turn?">
            This place isn't on theNukkad.
            {#snippet action()}<Button href="#/restaurants">All restaurants</Button>{/snippet}
        </EmptyState>
    {:else}
        {#if restaurant && hours}
            <Coach title={restaurant.name} band={openLabel(hours)} deva="मेनू" class="animate-rise">
                {#snippet seal()}
                    <Seal text={restaurant.name} size={96} tone="pink" class="-rotate-6">
                        <Photo src={restaurant.logo} alt={restaurant.name} class="size-full object-cover" />
                    </Seal>
                {/snippet}
                <ul class="flex flex-col gap-1.5 text-[15px] font-semibold text-ink">
                    <li>{hoursLabel(restaurant.opensAt, restaurant.closesAt)}</li>
                    {#if restaurant.address}
                        <li class="flex items-center gap-1.5"><MapPin size={16} strokeWidth={2.6} class="shrink-0 text-red" />Pickup: {restaurant.address}</li>
                    {/if}
                    {#if restaurant.phone}
                        <li>
                            <a href="tel:{restaurant.phone}" class="inline-flex min-h-11 items-center gap-1.5 underline decoration-pink decoration-[3px] underline-offset-4">
                                <Phone size={16} strokeWidth={2.6} class="text-red" />{restaurant.phone}
                            </a>
                        </li>
                    {/if}
                </ul>
            </Coach>
        {:else}
            <Skeleton class="h-56 w-full" />
        {/if}

        {#if paused}
            <div class="stripes sign mt-4 p-1">
                <p class="bg-white px-3 py-2 text-center font-sign text-lg tracking-wide text-ink uppercase">Paused: not taking orders right now</p>
            </div>
        {:else if closed}
            <div class="sign mt-4 flex items-center gap-2 !bg-pink-soft px-3 py-2.5">
                <Tag tone="ink">Closed</Tag>
                <p class="text-sm font-semibold text-ink">Not open yet. You can still schedule an order for later.</p>
            </div>
        {/if}

        <div class="sticky z-20 -mx-4 mt-4 border-y-[3px] border-ink bg-kraft/90 px-4 py-2 backdrop-blur-md" style="top: env(safe-area-inset-top)">
            <div class="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 py-1">
                <Chip icon={Leaf} selected={prefs.vegOnly} onclick={() => (prefs.vegOnly = !prefs.vegOnly)}>Veg only</Chip>
                {#each sections as section (section.category)}
                    <Chip selected={category === section.category} onclick={() => jump(section.category)}>{section.category}</Chip>
                {/each}
            </div>
        </div>

        <div class="mt-4 flex flex-col gap-5" style="padding-bottom: {group ? '5.5rem' : '0'}">
            {#if !loaded}
                {#each [0, 1, 2, 3] as n (n)}
                    <Skeleton class="h-28 w-full" />
                {/each}
            {:else if error}
                <EmptyState title="Menu didn't load" aside="oops!">
                    {error}
                    {#snippet action()}<Button onclick={() => attempt++}>Try again</Button>{/snippet}
                </EmptyState>
            {:else if sections.length === 0}
                <EmptyState icon={prefs.vegOnly ? Leaf : UtensilsCrossed} title={prefs.vegOnly ? "No veg dishes" : "Menu is empty"} aside="hmm...">
                    {#if prefs.vegOnly}Turn off Veg only to see everything.{:else}This restaurant hasn't added dishes yet.{/if}
                    {#snippet action()}
                        {#if prefs.vegOnly}<Button variant="secondary" onclick={() => (prefs.vegOnly = false)}>Show everything</Button>{/if}
                    {/snippet}
                </EmptyState>
            {:else}
                {#each sections as section (section.category)}
                    <section id="cat-{section.category}" class="scroll-mt-24">
                        <SectionHead title={section.category} count={section.items.length} />
                        <ul class="mt-2 flex flex-col gap-3">
                            {#each section.items as item (item.id)}
                                <DishRow
                                    {item}
                                    quantity={cart.quantity(params.id, item.id)}
                                    locked={paused}
                                    onopen={() => open(item)}
                                    onchange={(next) => setQuantity(item, next)}
                                />
                            {/each}
                        </ul>
                    </section>
                {/each}
                <div class="-mx-4"><Awning /></div>
            {/if}
        </div>
    {/if}
</Page>

<DishSheet
    bind:open={sheetOpen}
    item={current}
    quantity={current ? cart.quantity(params.id, current.id) : 0}
    locked={paused}
    onchange={(next) => current && setQuantity(current, next)}
/>
<CartBar {group} />
