<script lang="ts">
    import { replace } from "svelte-spa-router";
    import { signIn } from "@thenukkad/core";
    import { Button, Tapri, TextField, friendly } from "@thenukkad/ui";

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

<div class="flex min-h-dvh flex-col md:landscape:flex-row">
    <div class="relative h-[38dvh] shrink-0 overflow-hidden border-b-2 border-ink md:landscape:h-auto md:landscape:w-1/2 md:landscape:border-r-2 md:landscape:border-b-0">
        <Tapri class="absolute inset-0 size-full" />
    </div>

    <div class="flex flex-1 items-start justify-center px-5 pt-8 pb-10 md:landscape:items-center">
        <div class="w-full max-w-sm">
            <p class="font-sign text-2xl text-ink-soft uppercase">@theNukkad</p>
            <h1 class="mt-1 text-5xl text-ink">Kitchen login</h1>

            <form class="sign mt-6 flex flex-col gap-4 px-5 py-6" onsubmit={submit}>
                <TextField label="Email" type="email" autocomplete="email" inputmode="email" required bind:value={email} />
                <TextField label="Password" type="password" autocomplete="current-password" required bind:value={password} {error} />
                <Button type="submit" size="lg" full loading={busy}>Log in</Button>
                <a href="#/forgot" class="text-center font-semibold text-ink underline underline-offset-4">Forgot password?</a>
            </form>

            <p class="mt-6 text-center text-[15px] text-muted">Kitchen accounts are set up by the theNukkad team.</p>
        </div>
    </div>
</div>
