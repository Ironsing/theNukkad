<script lang="ts">
    import { replace } from "svelte-spa-router";
    import { Skeleton, TopBar, toasts } from "@thenukkad/ui";
    import ProfileForm from "../components/ProfileForm.svelte";
    import { kitchen } from "../lib/kitchen.svelte";
</script>

<TopBar title="Restaurant details" back="/account" />

<main class="mx-auto max-w-xl px-4 pt-5 pb-16">
    <div class="sign px-5 py-6">
        {#if kitchen.restaurant}
            <ProfileForm
                submitLabel="Save"
                onsaved={(saved) => {
                    kitchen.restaurant = saved;
                    toasts.show("Saved.", "success");
                    replace("/account");
                }}
            />
        {:else}
            <div class="flex flex-col gap-4">
                <Skeleton class="h-24 w-24" />
                <Skeleton class="h-14" />
                <Skeleton class="h-14" />
            </div>
        {/if}
    </div>
</main>
