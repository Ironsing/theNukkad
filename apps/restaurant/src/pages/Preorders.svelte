<script lang="ts">
    import { CalendarClock } from "@lucide/svelte";
    import { EmptyState, Persisted, Segmented, Skeleton, clock, wall } from "@thenukkad/ui";
    import Board from "../components/Board.svelte";
    import KitchenTicket from "../components/KitchenTicket.svelte";
    import Shell from "../components/Shell.svelte";
    import { kitchen, type Ticket } from "../lib/kitchen.svelte";

    type Day = "any" | "today" | "tomorrow";
    type Span = "any" | "hour" | "three";

    const day = new Persisted<Day>("nukkad:pre-day", "any");
    const span = new Persisted<Span>("nukkad:pre-span", "any");

    const due = (t: Ticket) => Date.parse(t.deadline ?? t.createdAt);

    function passes(t: Ticket): boolean {
        const now = clock.now;

        if (day.value !== "any") {
            const target = wall(new Date(now.getTime() + (day.value === "tomorrow" ? 86_400_000 : 0))).dayKey;

            if (wall(t.deadline ?? t.createdAt).dayKey !== target) {
                return false;
            }
        }

        if (span.value !== "any") {
            return due(t) <= now.getTime() + (span.value === "hour" ? 1 : 3) * 3_600_000;
        }

        return true;
    }

    const all = $derived(kitchen.preorderTickets);
    const needsAnswer = $derived(all.filter((t) => t.stage === "needsAnswer").sort((a, b) => due(a) - due(b)));
    const pick = (stage: Ticket["stage"]) => all.filter((t) => t.stage === stage && passes(t));
    const toMake = $derived(
        pick("toMake").sort((a, b) => (kitchen.startBy(a)?.getTime() ?? 0) - (kitchen.startBy(b)?.getTime() ?? 0)),
    );
    const waiting = $derived(pick("awaitingPayment").sort((a, b) => due(a) - due(b)));
    const ready = $derived(pick("ready").sort((a, b) => due(a) - due(b)));
    const done = $derived(
        all.filter((t) => ["handedOver", "turnedDown", "missed"].includes(t.stage) && passes(t)).sort((a, b) => due(b) - due(a)),
    );
    const nothing = $derived(needsAnswer.length + toMake.length + waiting.length + ready.length === 0);
    const filtered = $derived(day.value !== "any" || span.value !== "any");
</script>

<Shell active="preorders">
    <div class="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Segmented
            label="Day"
            value={day.value}
            onchange={(v) => (day.value = v)}
            options={[
                { value: "any", label: "Any day" },
                { value: "today", label: "Today" },
                { value: "tomorrow", label: "Tomorrow" },
            ]}
        />
        <Segmented
            label="Window"
            value={span.value}
            onchange={(v) => (span.value = v)}
            options={[
                { value: "any", label: "Any time" },
                { value: "hour", label: "Next hour" },
                { value: "three", label: "Next 3 h" },
            ]}
        />
    </div>

    {#if !kitchen.loaded}
        <div class="grid gap-5 md:grid-cols-2">
            <Skeleton class="h-72" />
            <Skeleton class="h-72" />
        </div>
    {:else}
        {#if nothing}
            <EmptyState icon={CalendarClock} title={filtered ? "Nothing in this window" : "Nothing scheduled"} aside="all clear!">
                {filtered ? "Change the filters to see more." : "Scheduled orders from students show up here."}
            </EmptyState>
        {/if}

        {#if needsAnswer.length > 0}
            <Board title="Needs an answer" count={needsAnswer.length}>
                {#each needsAnswer as ticket (ticket.id)}
                    <KitchenTicket {ticket} />
                {/each}
            </Board>
        {/if}

        {#if toMake.length > 0}
            <Board title="To make" count={toMake.length}>
                {#each toMake as ticket (ticket.id)}
                    <KitchenTicket {ticket} />
                {/each}
            </Board>
        {/if}

        {#if waiting.length > 0}
            <Board title="Awaiting payment" count={waiting.length}>
                {#each waiting as ticket (ticket.id)}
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

        {#if done.length > 0}
            <Board title="Done or not made" count={done.length} collapsible>
                {#each done as ticket (ticket.id)}
                    <KitchenTicket {ticket} />
                {/each}
            </Board>
        {/if}
    {/if}
</Shell>
