<script lang="ts">
    import { replace } from "svelte-spa-router";
    import { signIn } from "@thenukkad/core";
    import { AuthShell, Button, TextField, friendly } from "@thenukkad/ui";

    let email = $state("");
    let password = $state("");
    let error = $state("");
    let busy = $state(false);

    async function submit(event: SubmitEvent) {
        event.preventDefault();
        error = "";
        busy = true;

        try {
            await signIn(email.trim(), password, "restaurant");
            replace("/orders");
        } catch (e) {
            error = friendly(e);
        } finally {
            busy = false;
        }
    }
</script>

<AuthShell app="Kitchen" title="Log in" plain>
    <form class="flex flex-col gap-4" onsubmit={submit}>
        <TextField label="Email" type="email" autocomplete="email" inputmode="email" required bind:value={email} />
        <TextField label="Password" type="password" autocomplete="current-password" required bind:value={password} {error} />
        <Button type="submit" size="lg" full loading={busy}>Log in</Button>
        <a href="#/forgot" class="text-center font-semibold text-ink underline underline-offset-4">Forgot password?</a>
    </form>

    {#snippet footer()}
        <p class="font-medium text-muted">Kitchen accounts are set up by the theNukkad team.</p>
    {/snippet}
</AuthShell>
