<script lang="ts">
    import { replace } from "svelte-spa-router";
    import { Awning, Skeleton, Stamp } from "@thenukkad/ui";
    import ProfileForm from "../components/ProfileForm.svelte";
    import { kitchen } from "../lib/kitchen.svelte";

    let finishing = $state(false);

    $effect(() => {
        if (kitchen.restaurant && !finishing) {
            replace("/orders");
        }
    });
</script>

<div class="mx-auto flex min-h-dvh max-w-xl flex-col px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-12">
    <div class="mt-6 mb-5 flex items-center gap-3">
        <h1 class="text-5xl text-ink">Set up your kitchen</h1>
        <Stamp text="Step 1" tone="red" tilt={6} />
    </div>
    <p class="hand mb-5 text-xl text-ink-soft">Tell students who you are. Next, you will add your menu.</p>

    <div class="sign sign-print overflow-hidden">
        <Awning />
        <div class="px-5 pt-5 pb-6">
            {#if kitchen.restaurant === undefined}
                <div class="flex flex-col gap-4">
                    <Skeleton class="h-24 w-24" />
                    <Skeleton class="h-14" />
                    <Skeleton class="h-14" />
                </div>
            {:else}
                <ProfileForm
                    submitLabel="Save and add menu"
                    onsaved={(saved) => {
                        finishing = true;
                        kitchen.restaurant = saved;
                        replace("/menu");
                    }}
                />
            {/if}
        </div>
    </div>
</div>
