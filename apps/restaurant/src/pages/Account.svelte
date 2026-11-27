<script lang="ts">
    import { onMount } from "svelte";
    import { replace } from "svelte-spa-router";
    import { Clock, KeyRound, LogOut, Mail, Minus, Plus, Store, Volume2 } from "@lucide/svelte";
    import { signOut, supabase } from "@thenukkad/core";
    import { ConfirmSheet, SettingRow, ThemePicker, Toggle, friendly, toasts } from "@thenukkad/ui";
    import Shell from "../components/Shell.svelte";
    import { kitchen } from "../lib/kitchen.svelte";

    let email = $state("");
    let leaving = $state(false);
    let busy = $state(false);

    onMount(async () => {
        const { data } = await supabase.auth.getUser();
        email = data.user?.email ?? "";
    });

    const prep = $derived(kitchen.prepMinutes.value);
    const nudge = (by: number) => (kitchen.prepMinutes.value = Math.min(120, Math.max(5, prep + by)));

    async function leave() {
        busy = true;

        try {
            await signOut();
            replace("/login");
        } catch (e) {
            toasts.show(friendly(e), "error");
        } finally {
            busy = false;
            leaving = false;
        }
    }
</script>

<Shell active="account">
    <div class="mx-auto max-w-2xl">
        <div class="sign divide-y-2 divide-ink/20 overflow-hidden">
            <SettingRow icon={Store} label="Restaurant details" detail={kitchen.restaurant?.name} href="#/profile" />
            <SettingRow icon={Clock} label="Prep time" detail="Scheduled orders show a start-by time">
                {#snippet trailing()}
                    <span class="flex items-center gap-1.5">
                        <button
                            type="button"
                            aria-label="Less prep time"
                            onclick={() => nudge(-5)}
                            class="press flex size-11 items-center justify-center rounded-full border-[3px] border-ink bg-surface shadow-ink-sm"
                        >
                            <Minus size={18} strokeWidth={3.2} />
                        </button>
                        <span class="min-w-14 text-center font-sign text-2xl text-ink tabular-nums">{prep}<span class="text-sm"> min</span></span>
                        <button
                            type="button"
                            aria-label="More prep time"
                            onclick={() => nudge(5)}
                            class="press flex size-11 items-center justify-center rounded-full border-[3px] border-ink bg-surface shadow-ink-sm"
                        >
                            <Plus size={18} strokeWidth={3.2} />
                        </button>
                    </span>
                {/snippet}
            </SettingRow>
            <SettingRow icon={Volume2} label="Sound for new orders">
                {#snippet trailing()}
                    <Toggle label="Sound for new orders" hideLabel bind:checked={kitchen.sound.value} />
                {/snippet}
            </SettingRow>
            <div class="px-4 py-3">
                <p class="label mb-2 text-ink">Theme</p>
                <ThemePicker />
            </div>
            <SettingRow icon={Mail} label="Email" detail={email} />
            <SettingRow icon={KeyRound} label="Change password" href="#/password" />
            <SettingRow icon={LogOut} label="Log out" danger onclick={() => (leaving = true)} />
        </div>
        <p class="hand mt-4 text-center text-lg text-muted">Prep time and sound are saved on this device only.</p>
    </div>
</Shell>

<ConfirmSheet bind:open={leaving} title="Log out?" confirmLabel="Log out" cancelLabel="Stay" danger {busy} onconfirm={leave}>
    You will stop getting order alerts on this device until you log in again.
</ConfirmSheet>
