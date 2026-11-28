<script lang="ts">
    import { push, router } from "svelte-spa-router";
    import { updatePassword } from "@thenukkad/core";
    import AuthShell from "./AuthShell.svelte";
    import Button from "./Button.svelte";
    import TextField from "./TextField.svelte";
    import { friendly } from "../lib/errors";
    import { toasts } from "../lib/live.svelte";

    let { app, home, plain = false }: { app: string; home: string; plain?: boolean } = $props();

    const changing = $derived(router.location === "/password");

    let password = $state("");
    let again = $state("");
    let error = $state("");
    let busy = $state(false);

    async function submit(event: SubmitEvent) {
        event.preventDefault();
        error = "";

        if (password.length < 6) {
            error = "Use at least 6 characters.";
            return;
        }

        if (password !== again) {
            error = "Those two don't match.";
            return;
        }

        busy = true;

        try {
            await updatePassword(password);
            toasts.show("Password updated.", "success");

            if (changing) {
                push(home);
            }
        } catch (e) {
            error = friendly(e);
        } finally {
            busy = false;
        }
    }
</script>

<AuthShell {app} {plain} title={changing ? "Change password" : "Choose a new password"} back={changing ? `#${home}` : undefined}>
    <form class="flex flex-col gap-4" onsubmit={submit}>
        <TextField label="New password" type="password" autocomplete="new-password" required bind:value={password} />
        <TextField label="Type it again" type="password" autocomplete="new-password" required bind:value={again} {error} />
        <Button type="submit" size="lg" full loading={busy}>Save password</Button>
    </form>
</AuthShell>
