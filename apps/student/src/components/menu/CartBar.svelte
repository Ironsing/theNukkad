<script lang="ts">
    import { ShoppingBag } from "@lucide/svelte";
    import { rupees } from "@thenukkad/core";
    import { groupCount, groupTotal, type CartGroup } from "../../lib/cart.svelte";

    let { group }: { group: CartGroup | null } = $props();
    const count = $derived(group ? groupCount(group) : 0);
</script>

{#if group && count > 0}
    <div class="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-4" style="padding-bottom: calc(1rem + env(safe-area-inset-bottom))">
        <a
            href="#/cart"
            class="press sign-print animate-pop pointer-events-auto flex w-full max-w-md items-center justify-between gap-3 !bg-accent px-4 py-3 text-on-accent"
        >
            <span class="flex items-center gap-2.5">
                <span class="relative flex size-9 items-center justify-center rounded-full border-2 border-ink bg-cream text-ink">
                    <ShoppingBag size={18} strokeWidth={2.8} />
                </span>
                <span class="font-sign text-xl tracking-wide uppercase">View cart · {count} {count === 1 ? "item" : "items"}</span>
            </span>
            <span class="font-sign text-xl">{rupees(groupTotal(group))}</span>
        </a>
    </div>
{/if}
