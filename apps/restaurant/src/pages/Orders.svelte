<script lang="ts">
    import { ClipboardList } from "@lucide/svelte";
    import { EmptyState, Skeleton, clock, wall } from "@thenukkad/ui";
    import Board from "../components/Board.svelte";
    import KitchenTicket from "../components/KitchenTicket.svelte";
    import Shell from "../components/Shell.svelte";
    import { kitchen } from "../lib/kitchen.svelte";

    const at = (iso: string | null) => (iso === null ? 0 : Date.parse(iso));

    const toMake = $derived(
        kitchen.orderTickets.filter((t) => t.stage === "toMake").sort((a, b) => at(a.createdAt) - at(b.createdAt)),
    );
    const ready = $derived(
        kitchen.orderTickets.filter((t) => t.stage === "ready").sort((a, b) => at(a.readyAt) - at(b.readyAt)),
    );
    const today = $derived(wall(clock.now).dayKey);
    const handed = $derived(
        kitchen.orderTickets
            .filter((t) => {
                const ms = t.stage === "handedOver" ? kitchen.handedAt(t) : null;

                return ms !== null && wall(new Date(ms)).dayKey === today;
            })
            .sort((a, b) => (kitchen.handedAt(b) ?? 0) - (kitchen.handedAt(a) ?? 0)),
    );
</script>

<Shell active="orders">
    {#if !kitchen.loaded}
        <div class="grid gap-5 md:grid-cols-2">
            <Skeleton class="h-72" />
            <Skeleton class="h-72" />
        </div>
    {:else}
        {#if kitchen.error}
            <p class="mb-4 border-[3px] border-ink bg-red px-3 py-2 font-semibold text-white">{kitchen.error}</p>
        {/if}

        {#if toMake.length === 0 && ready.length === 0}
            <EmptyState icon={ClipboardList} title="No orders right now" aside="chai break!">
                New orders pop up here with a chime.
            </EmptyState>
        {/if}

        {#if toMake.length > 0}
            <Board title="To make" count={toMake.length} deva="ऑर्डर">
                {#each toMake as ticket (ticket.id)}
                    <KitchenTicket {ticket} />
                {/each}
            </Board>
        {/if}

        {#if ready.length > 0}
            <Board title="Ready for pickup" count={ready.length}>
                {#each ready as ticket (ticket.id)}
                    <KitchenTicket {ticket} />
                {/each}
            </Board>
        {/if}

        {#if handed.length > 0}
            <Board title="Handed over today" count={handed.length} collapsible>
                {#each handed as ticket (ticket.id)}
                    <KitchenTicket {ticket} />
                {/each}
            </Board>
        {/if}
    {/if}
</Shell>
