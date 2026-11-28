<script lang="ts">
    import { onMount, untrack } from "svelte";
    import { Camera } from "@lucide/svelte";
    import { logoUrl, myRestaurant, supabase, type Restaurant } from "@thenukkad/core";
    import { Button, Photo, TextField, friendly } from "@thenukkad/ui";
    import { kitchen } from "../lib/kitchen.svelte";

    let {
        submitLabel,
        onsaved,
    }: { submitLabel: string; onsaved: (restaurant: Restaurant) => void } = $props();

    const start = untrack(() => kitchen.restaurant);
    const time = (value: string | null | undefined) => (value ? value.slice(0, 5) : "");

    let name = $state(start?.name ?? "");
    let phone = $state(start?.phone ?? "");
    let email = $state(start?.email ?? "");
    let address = $state(start?.address ?? "");
    let opensAt = $state(time(start?.opensAt));
    let closesAt = $state(time(start?.closesAt));
    let logo = $state<File | null>(null);
    let preview = $state("");
    let version = $state(Date.now());
    let error = $state("");
    let busy = $state(false);

    onMount(() => {
        if (email === "") {
            void supabase.auth.getUser().then(({ data }) => {
                email = email || (data.user?.email ?? "");
            });
        }

        return () => {
            if (preview) {
                URL.revokeObjectURL(preview);
            }
        };
    });

    function pick(event: Event) {
        const file = (event.currentTarget as HTMLInputElement).files?.[0];

        if (!file) {
            return;
        }

        if (preview) {
            URL.revokeObjectURL(preview);
        }

        logo = file;
        preview = URL.createObjectURL(file);
    }

    async function save(event: SubmitEvent) {
        event.preventDefault();
        error = "";

        if (name.trim() === "") {
            error = "Give your restaurant a name.";
            return;
        }

        if ((opensAt === "") !== (closesAt === "")) {
            error = "Set both opening and closing time, or leave both empty.";
            return;
        }

        busy = true;

        try {
            const saved = await myRestaurant.save({
                name,
                phone: phone.trim(),
                email: email.trim(),
                address: address.trim(),
                opensAt: opensAt || null,
                closesAt: closesAt || null,
                status: start?.status ?? "normal",
            });

            if (logo) {
                await myRestaurant.saveLogo(logo);
            }

            onsaved(saved);
        } catch (e) {
            error = friendly(e);
        } finally {
            busy = false;
        }
    }
</script>

<form class="flex flex-col gap-5" onsubmit={save}>
    <div class="flex items-center gap-4">
        <label class="press wobble relative block size-24 shrink-0 cursor-pointer border-[3px] border-ink bg-surface shadow-ink">
            {#if preview}
                <img src={preview} alt="New logo" class="size-full object-cover" />
            {:else}
                <Photo
                    src={start ? logoUrl(start.id) : null}
                    {version}
                    alt={name || "Logo"}
                    fallback="camera"
                    class="size-full"
                />
            {/if}
            <span class="absolute -right-2 -bottom-2 flex size-9 items-center justify-center rounded-full border-[3px] border-ink bg-accent text-on-accent">
                <Camera size={18} strokeWidth={2.8} />
            </span>
            <input type="file" accept="image/*" class="sr-only" onchange={pick} />
        </label>
        <p class="hand text-lg leading-tight text-muted">Your logo, shown to students next to your name.</p>
    </div>

    <TextField label="Restaurant name" required autocomplete="organization" bind:value={name} />
    <TextField label="Phone" type="tel" inputmode="tel" autocomplete="tel" bind:value={phone} />
    <TextField label="Email" type="email" autocomplete="email" bind:value={email} />
    <TextField label="Pickup spot" hint="Where students collect, for example Block B food court" bind:value={address} />

    <div class="grid grid-cols-2 gap-4">
        <TextField label="Opens at" type="time" bind:value={opensAt} />
        <TextField label="Closes at" type="time" hint="Past midnight is fine" bind:value={closesAt} />
    </div>

    {#if error}
        <p class="border-[3px] border-ink bg-red px-3 py-2 font-semibold text-white" role="alert">{error}</p>
    {/if}

    <Button type="submit" size="lg" full loading={busy}>{submitLabel}</Button>
</form>
