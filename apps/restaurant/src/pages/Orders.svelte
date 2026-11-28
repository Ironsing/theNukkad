<script lang="ts">
    import { ChevronDown } from "@lucide/svelte";
    import { Skeleton, clock, wall } from "@thenukkad/ui";
    import DoneRow from "../components/DoneRow.svelte";
    import KitchenTicket from "../components/KitchenTicket.svelte";
    import Shell from "../components/Shell.svelte";
    import { kitchen } from "../lib/kitchen.svelte";

    let view = $state<"make" | "ready">("make");
    let showHanded = $state(false);
    let showStale = $state(false);

    const today = $derived(wall(clock.now).dayKey);
    const handed = $derived(
        [...kitchen.orderTickets, ...kitchen.preorderTickets]
            .filter((t) => {
                const ms = t.stage === "handedOver" ? kitchen.handedAt(t) : null;

                return ms !== null && wall(new Date(ms)).dayKey === today;
            })
            .sort((a, b) => (kitchen.handedAt(b) ?? 0) - (kitchen.handedAt(a) ?? 0)),
    );

    const isToday = (iso: string | null) => iso !== null && wall(iso).dayKey === today;
    // Pickups nobody came for on an earlier day would otherwise sit at the top of Ready forever.
    const readyToday = $derived(kitchen.ready.filter((t) => isToday(t.readyAt)));
    const stale = $derived(kitchen.ready.filter((t) => !isToday(t.readyAt)));

    const columns = $derived([
        { key: "make" as const, title: "To make", tickets: kitchen.cooking, empty: "Nothing to make. New orders show up here with a sound." },
        { key: "ready" as const, title: "Ready", tickets: readyToday, empty: "Nothing waiting for pickup." },
    ]);
</script>

<Shell active="orders">
    {#if kitchen.error}
        <p class="mb-4 rounded-lg border-2 border-ink bg-red px-3 py-2 font-semibold text-white">{kitchen.error}</p>
    {/if}

    <div class="mb-4 grid grid-cols-2 gap-1 rounded-xl border-2 border-ink bg-surface p-1 md:hidden" role="tablist">
        {#each columns as column (column.key)}
            <button
                type="button"
                role="tab"
                aria-selected={view === column.key}
                onclick={() => (view = column.key)}
                class="flex min-h-12 items-center justify-center gap-2 rounded-lg font-sign text-xl tracking-wide uppercase {view === column.key
                    ? column.key === 'make'
                        ? 'bg-red text-white'
                        : 'bg-pink text-navy'
                    : 'text-ink'}"
            >
                {column.title}
                <span class="rounded-full bg-white px-2 text-base text-navy tabular-nums">{column.tickets.length}</span>
            </button>
        {/each}
    </div>

    <div class="grid items-start gap-6 md:grid-cols-2">
        {#each columns as column (column.key)}
            <section class="{view === column.key ? '' : 'hidden'} md:block" aria-label={column.title}>
                <h2 class="mb-3 hidden items-center gap-2 text-3xl text-ink md:flex">
                    {column.title}
                    <span
                        class="rounded-full px-2.5 py-0.5 font-sign text-lg leading-none tabular-nums {column.key === 'make'
                            ? 'bg-red text-white'
                            : 'bg-pink text-navy'}"
                    >
                        {column.tickets.length}
                    </span>
                </h2>

                {#if !kitchen.loaded}
                    <Skeleton class="h-64 rounded-xl" />
                {:else if column.tickets.length === 0}
                    <p class="rounded-xl border-2 border-dashed border-ink/40 px-4 py-8 text-center font-semibold text-muted">
                        {column.empty}
                    </p>
                {:else}
                    <div class="flex flex-col gap-4">
                        {#each column.tickets as ticket (`${ticket.kind}:${ticket.id}`)}
                            <KitchenTicket {ticket} />
                        {/each}
                    </div>
                {/if}
            </section>
        {/each}
    </div>

    {#if stale.length > 0}
        <section class="mt-8">
            <button
                type="button"
                class="flex min-h-12 items-center gap-2 font-sign text-xl tracking-wide text-muted uppercase"
                aria-expanded={showStale}
                onclick={() => (showStale = !showStale)}
            >
                Not collected on earlier days ({stale.length})
                <ChevronDown size={22} strokeWidth={2.8} class="transition-transform {showStale ? 'rotate-180' : ''}" />
            </button>
            {#if showStale}
                <div class="mt-2 grid items-start gap-4 md:grid-cols-2">
                    {#each stale as ticket (`${ticket.kind}:${ticket.id}`)}
                        <KitchenTicket {ticket} />
                    {/each}
                </div>
            {/if}
        </section>
    {/if}

    {#if handed.length > 0}
        <section class="mt-8">
            <button
                type="button"
                class="flex min-h-12 items-center gap-2 font-sign text-xl tracking-wide text-muted uppercase"
                aria-expanded={showHanded}
                onclick={() => (showHanded = !showHanded)}
            >
                Handed over today ({handed.length})
                <ChevronDown size={22} strokeWidth={2.8} class="transition-transform {showHanded ? 'rotate-180' : ''}" />
            </button>
            {#if showHanded}
                <ul class="mt-2 grid gap-2 md:grid-cols-2">
                    {#each handed as ticket (`${ticket.kind}:${ticket.id}`)}
                        <DoneRow {ticket} />
                    {/each}
                </ul>
            {/if}
        </section>
    {/if}
</Shell>
