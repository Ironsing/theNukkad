<script lang="ts">
    import { CircleDollarSign } from "@lucide/svelte";
    import { Button, EmptyState, TopBar } from "@thenukkad/ui";
    import Page from "../components/Page.svelte";

    let { params }: { params: { id: string } } = $props();
</script>

<TopBar title="Pay" back />

<Page>
    <EmptyState icon={CircleDollarSign} title="Payments are on the way" aside="jaldi aa raha hai">
        Online payment isn't switched on yet. For now, pay at the counter when you collect.
        {#snippet action()}<Button href="#/ticket/preorder/{params.id}">Back to my order</Button>{/snippet}
    </EmptyState>
</Page>
