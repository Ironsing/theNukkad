<script lang="ts">
    import { ReceiptText } from "@lucide/svelte";
    import { Button, EmptyState, Persisted, Segmented, Skeleton, TopBar } from "@thenukkad/ui";
    import { activity } from "../lib/activity.svelte";
    import CartButton from "../components/CartButton.svelte";
    import Page from "../components/Page.svelte";
    import Tabs from "../components/Tabs.svelte";
    import TicketCard from "../components/home/TicketCard.svelte";

    const remembered = new Persisted<"active" | "past">("nukkad:orders-view", "active");
    let view = $state<"active" | "past">(remembered.value);

    const list = $derived(view === "active" ? activity.active : activity.past);
</script>

<TopBar title="Orders" subtitle="tickets, old and new">
    {#snippet right()}<CartButton />{/snippet}
</TopBar>

<Page tabs>
    <div class="mt-4">
        <Segmented
            label="Which orders"
            bind:value={view}
            onchange={(next) => (remembered.value = next)}
            options={[
                { value: "active", label: "Active", count: activity.active.length || undefined },
                { value: "past", label: "Past" },
            ]}
        />
    </div>

    <div class="mt-5 flex flex-col gap-4">
        {#if !activity.loaded}
            <Skeleton class="h-28 w-full" />
            <Skeleton class="h-28 w-full" />
        {:else if activity.error}
            <p role="alert" class="sign p-4 font-semibold text-red">{activity.error}</p>
            <Button variant="secondary" onclick={() => activity.refresh()}>Try again</Button>
        {:else if list.length === 0}
            <EmptyState
                icon={ReceiptText}
                title={view === "active" ? "Nothing cooking" : "No past orders"}
                aside={view === "active" ? "go on, order something!" : "your history shows up here"}
            >
                {#snippet action()}
                    {#if view === "active"}<Button href="#/restaurants">Find food</Button>{/if}
                {/snippet}
            </EmptyState>
        {:else}
            {#each list as ticket, i (`${ticket.kind}:${ticket.id}`)}
                <div class="animate-rise" style="animation-delay: {Math.min(i, 6) * 40}ms">
                    <TicketCard {ticket} />
                </div>
            {/each}
        {/if}
    </div>
</Page>

<Tabs active="orders" />
