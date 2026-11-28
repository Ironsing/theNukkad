<script lang="ts">
    import { MailCheck } from "@lucide/svelte";
    import { startSignup, supabase, usesEmailLinks, verifyEmailCode } from "@thenukkad/core";
    import { AuthShell, Button, Stamp, TextField, friendly, toasts } from "@thenukkad/ui";

    let email = $state("");
    let password = $state("");
    let sentTo = $state("");
    let code = $state("");
    let error = $state("");
    let busy = $state(false);
    let resending = $state(false);

    async function submit(event: SubmitEvent) {
        event.preventDefault();
        error = "";

        if (password.length < 6) {
            error = "Use at least 6 characters.";
            return;
        }

        busy = true;

        try {
            await startSignup(email.trim(), password);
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
            await verifyEmailCode(sentTo, code.replace(/\D/g, ""), "signup");
        } catch (e) {
            error = friendly(e);
        } finally {
            busy = false;
        }
    }

    async function resend() {
        resending = true;

        try {
            const { error: failure } = await supabase.auth.resend({ type: "signup", email: sentTo });

            if (failure) {
                throw failure;
            }

            toasts.show("Sent again. Check your inbox.", "success");
        } catch (e) {
            toasts.show(friendly(e), "error");
        } finally {
            resending = false;
        }
    }

    function change() {
        sentTo = "";
        code = "";
        error = "";
    }
</script>

{#if !sentTo}
    <AuthShell app="Student" title="Join the queue" subtitle="Order ahead at every stall on campus." back="#/welcome">
        <form class="flex flex-col gap-4" onsubmit={submit}>
            <TextField label="Email" type="email" autocomplete="email" inputmode="email" required bind:value={email} />
            <TextField
                label="Password"
                type="password"
                autocomplete="new-password"
                minlength={6}
                required
                hint="At least 6 characters."
                bind:value={password}
                {error}
            />
            <Button type="submit" size="lg" full loading={busy}>Create account</Button>
        </form>

        {#snippet footer()}
            Already have one? <a href="#/login" class="font-bold text-red underline decoration-[3px] underline-offset-4">Log in</a>
        {/snippet}
    </AuthShell>
{:else}
    <AuthShell app="Student" title="Check your email" subtitle="One tap and you're in." back="#/signup">
        <div class="relative mb-4 flex items-start gap-3">
            <MailCheck size={36} strokeWidth={2.4} class="shrink-0 text-red" />
            <p class="text-[15px] leading-relaxed font-medium text-ink">
                We sent a confirmation to <b class="break-all">{sentTo}</b>.
                {usesEmailLinks() ? "Open the email and follow the link to finish." : "Type the 6-digit code from it below."}
            </p>
            <Stamp text="Sent" tone="red" tilt={10} slam class="absolute -top-9 right-0 bg-surface" />
        </div>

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
                <Button type="submit" size="lg" full loading={busy}>Confirm</Button>
            </form>
        {/if}

        <div class="mt-5 flex flex-wrap items-center justify-between gap-2">
            <Button variant="ghost" size="sm" onclick={resend} loading={resending}>Send it again</Button>
            <Button variant="ghost" size="sm" onclick={change}>Use a different email</Button>
        </div>
    </AuthShell>
{/if}
