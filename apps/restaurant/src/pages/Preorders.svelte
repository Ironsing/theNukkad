<script lang="ts">
    import { ChevronDown } from "@lucide/svelte";
    import { Skeleton, clock, dayLabel } from "@thenukkad/ui";
    import DoneRow from "../components/DoneRow.svelte";
    import KitchenTicket from "../components/KitchenTicket.svelte";
    import Shell from "../components/Shell.svelte";
    import { kitchen, type Ticket } from "../lib/kitchen.svelte";

    let showDone = $state(false);

    const due = (t: Ticket) => Date.parse(t.deadline ?? t.createdAt);
    const all = $derived(kitchen.preorderTickets);

    const asks = $derived(all.filter((t) => t.stage === "needsAnswer").sort((a, b) => due(a) - due(b)));
    const days = $derived.by(() => {
        const ahead = all
            .filter((t) => t.stage === "awaitingPayment" || (t.stage === "toMake" && !kitchen.isDue(t)))
            .sort((a, b) => due(a) - due(b));
        const groups = new Map<string, Ticket[]>();

        for (const t of ahead) {
            const day = dayLabel(t.deadline ?? t.createdAt, clock.now);
            groups.set(day, [...(groups.get(day) ?? []), t]);
        }

        return [...groups];
    });
    const done = $derived(
        all.filter((t) => ["handedOver", "turnedDown", "missed"].includes(t.stage)).sort((a, b) => due(b) - due(a)),
    );
</script>

<Shell active="preorders">
    {#if !kitchen.loaded}
        <Skeleton class="h-64 rounded-xl" />
    {:else}
        {#if asks.length > 0}
            <section class="mb-8">
                <h2 class="mb-3 text-3xl text-ink">Needs an answer</h2>
                <div class="grid items-start gap-4 md:grid-cols-2">
                    {#each asks as ticket (ticket.id)}
                        <KitchenTicket {ticket} />
                    {/each}
                </div>
            </section>
        {/if}

        {#each days as [day, tickets] (day)}
            <section class="mb-8">
                <h2 class="mb-3 text-3xl text-ink">{day}</h2>
                <div class="grid items-start gap-4 md:grid-cols-2">
                    {#each tickets as ticket (ticket.id)}
                        <KitchenTicket {ticket} />
                    {/each}
                </div>
            </section>
        {/each}

        {#if asks.length === 0 && days.length === 0}
            <p class="rounded-xl border-2 border-dashed border-ink/40 px-4 py-8 text-center font-semibold text-muted">
                No scheduled orders coming up. Once it's time to start one, it moves to Orders.
            </p>
        {/if}

        {#if done.length > 0}
            <section class="mt-8">
                <button
                    type="button"
                    class="flex min-h-12 items-center gap-2 font-sign text-xl tracking-wide text-muted uppercase"
                    aria-expanded={showDone}
                    onclick={() => (showDone = !showDone)}
                >
                    Done or not made ({done.length})
                    <ChevronDown size={22} strokeWidth={2.8} class="transition-transform {showDone ? 'rotate-180' : ''}" />
                </button>
                {#if showDone}
                    <ul class="mt-2 grid gap-2 md:grid-cols-2">
                        {#each done as ticket (ticket.id)}
                            <DoneRow {ticket} />
                        {/each}
                    </ul>
                {/if}
            </section>
        {/if}
    {/if}
</Shell>
