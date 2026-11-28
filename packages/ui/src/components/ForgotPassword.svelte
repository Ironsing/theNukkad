<script lang="ts">
    import { passwordReset, usesEmailLinks, verifyEmailCode } from "@thenukkad/core";
    import AuthShell from "./AuthShell.svelte";
    import Button from "./Button.svelte";
    import TextField from "./TextField.svelte";
    import { friendly } from "../lib/errors";

    let { app, plain = false }: { app: string; plain?: boolean } = $props();

    let email = $state("");
    let sentTo = $state("");
    let code = $state("");
    let error = $state("");
    let busy = $state(false);

    async function send(event: SubmitEvent) {
        event.preventDefault();
        error = "";
        busy = true;

        try {
            await passwordReset(email.trim());
            sentTo = email.trim();
        } catch (e) {
            error = friendly(e);
        } finally {
            busy = false;
        }
    }

    async function verify(event: SubmitEvent) {
        event.preventDefault();
        error = "";
        busy = true;

        try {
            await verifyEmailCode(sentTo, code.replace(/\D/g, ""), "recovery");
        } catch (e) {
            error = friendly(e);
        } finally {
            busy = false;
        }
    }
</script>

{#if !sentTo}
    <AuthShell {app} {plain} title="Forgot password?" subtitle="We'll email you a way back in." back="#/login">
        <form class="flex flex-col gap-4" onsubmit={send}>
            <TextField label="Email" type="email" autocomplete="email" inputmode="email" required bind:value={email} {error} />
            <Button type="submit" size="lg" full loading={busy}>Send reset email</Button>
        </form>
    </AuthShell>
{:else}
    <AuthShell {app} {plain} title="Check your email" back="#/login">
        <p class="mb-4 text-[15px] leading-relaxed text-muted">
            If {sentTo} has an account, a reset email is on its way.
            {usesEmailLinks() ? "Tap the link inside to choose a new password." : "Type the code from it below."}
        </p>

        {#if !usesEmailLinks()}
            <form class="flex flex-col gap-4" onsubmit={verify}>
                <TextField
                    label="6-digit code"
                    inputmode="numeric"
                    autocomplete="one-time-code"
                    maxlength={7}
                    required
                    bind:value={code}
                    class="[&_input]:text-center [&_input]:text-2xl [&_input]:tracking-[0.4em]"
                    {error}
                />
                <Button type="submit" size="lg" full loading={busy}>Continue</Button>
            </form>
        {/if}
    </AuthShell>
{/if}
