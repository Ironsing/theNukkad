<script lang="ts">
    import { ShoppingBag } from "@lucide/svelte";
    import { IconButton } from "@thenukkad/ui";
    import { cart } from "../lib/cart.svelte";
</script>

<IconButton icon={ShoppingBag} label="Cart" href="#/cart" badge={cart.count} bounce={cart.pulse} tone={cart.count > 0 ? "accent" : "cream"} />
