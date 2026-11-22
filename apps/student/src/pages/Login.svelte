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
            await signIn(email.trim(), password, "student");
            replace("/home");
        } catch (e) {
            error = friendly(e);
        } finally {
            busy = false;
        }
    }
</script>

<AuthShell app="Student" title="Welcome back" subtitle="Log in to see your orders." back="#/welcome">
    <form class="flex flex-col gap-4" onsubmit={submit}>
        <TextField label="Email" type="email" autocomplete="email" inputmode="email" required bind:value={email} />
        <TextField label="Password" type="password" autocomplete="current-password" required bind:value={password} {error} />
        <a href="#/forgot" class="hand -mt-1 self-end text-base text-red underline decoration-2 underline-offset-2">Forgot password?</a>
        <Button type="submit" size="lg" full loading={busy}>Log in</Button>
    </form>

    {#snippet footer()}
        New here? <a href="#/signup" class="font-bold text-red underline decoration-[3px] underline-offset-4">Create an account</a>
    {/snippet}
</AuthShell>
