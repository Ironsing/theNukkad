<script lang="ts">
    import { CircleUser, House, ReceiptText } from "@lucide/svelte";
    import { TabBar } from "@thenukkad/ui";
    import { activity } from "../lib/activity.svelte";

    let { active }: { active: "home" | "orders" | "account" } = $props();

    const items = $derived([
        { href: "#/home", label: "Home", icon: House, match: "home" },
        { href: "#/orders", label: "Orders", icon: ReceiptText, match: "orders", badge: activity.attention },
        { href: "#/account", label: "Account", icon: CircleUser, match: "account" },
    ]);
</script>

<TabBar {items} {active} />
