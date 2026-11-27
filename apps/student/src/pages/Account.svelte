<script lang="ts">
    import { KeyRound, Leaf, LogOut, Mail } from "@lucide/svelte";
    import { signOut, supabase } from "@thenukkad/core";
    import { ConfirmSheet, SectionHead, SettingRow, Stamp, ThemePicker, Toggle, TopBar, friendly, toasts } from "@thenukkad/ui";
    import { prefs } from "../lib/cart.svelte";
    import CartButton from "../components/CartButton.svelte";
    import Page from "../components/Page.svelte";
    import Tabs from "../components/Tabs.svelte";

    let email = $state("");
    let confirming = $state(false);
    let busy = $state(false);

    $effect(() => {
        void supabase.auth.getUser().then(({ data }) => (email = data.user?.email ?? ""));
    });

    async function logOut() {
        busy = true;

        try {
            await signOut();
        } catch (e) {
            toasts.show(friendly(e), "error");
            busy = false;
            confirming = false;
        }
    }
</script>

<TopBar title="Account" subtitle="your corner of the nukkad">
    {#snippet right()}<CartButton />{/snippet}
</TopBar>

<Page tabs>
    <div class="relative mt-5 flex items-center gap-3 sign sign-print gingham p-4 dark:bg-surface dark:[background-image:none]">
        <span class="flex size-14 shrink-0 items-center justify-center rounded-full border-[3px] border-ink bg-white font-sign text-3xl text-red">
            {email.charAt(0).toUpperCase() || "?"}
        </span>
        <div class="min-w-0 rounded bg-white/85 px-2 py-1">
            <p class="label text-ink-soft">Signed in as</p>
            <p class="truncate font-bold text-ink">{email || "..."}</p>
        </div>
        <Stamp text="Student" tone="ink" tilt={8} class="absolute -top-3 -right-2 bg-surface" />
    </div>

    <SectionHead title="Look" deva="रंग" />
    <div class="sign mt-2 p-4">
        <ThemePicker />
    </div>

    <SectionHead title="Menu" />
    <div class="sign mt-2 flex items-center justify-between gap-3 px-4 py-2">
        <div class="flex min-w-0 items-center gap-3">
            <span class="flex size-9 shrink-0 items-center justify-center rounded-lg border-2 border-ink bg-pink-soft"><Leaf size={18} strokeWidth={2.6} /></span>
            <div class="min-w-0">
                <p class="font-sign text-lg leading-tight tracking-wide uppercase">Veg only</p>
                <p class="text-sm font-medium text-muted">Hide non-veg dishes on menus</p>
            </div>
        </div>
        <Toggle label="Veg only" hideLabel bind:checked={prefs.vegOnly} />
    </div>

    <SectionHead title="You" />
    <div class="sign mt-2 divide-y-2 divide-ink/15 overflow-hidden">
        <SettingRow icon={Mail} label="Email" detail={email} />
        <SettingRow icon={KeyRound} label="Change password" href="#/password" />
        <SettingRow icon={LogOut} label="Log out" danger onclick={() => (confirming = true)} />
    </div>

    <p class="hand mt-8 text-center text-lg text-muted">made for the hungry at SNU</p>
</Page>

<ConfirmSheet bind:open={confirming} title="Log out?" confirmLabel="Log out" danger {busy} onconfirm={logOut}>
    You'll need your email and password to get back in.
</ConfirmSheet>

<Tabs active="account" />
