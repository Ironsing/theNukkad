<script lang="ts">
    import Router, { replace, router } from "svelte-spa-router";
    import { wrap } from "svelte-spa-router/wrap";
    import { redirectSignedInTo, requireSignedIn, supabase } from "@thenukkad/core";
    import { ForgotPassword, NewPassword, Toaster } from "@thenukkad/ui";
    import { kitchen } from "./lib/kitchen.svelte";
    import Login from "./pages/Login.svelte";
    import Setup from "./pages/Setup.svelte";
    import Orders from "./pages/Orders.svelte";
    import Preorders from "./pages/Preorders.svelte";
    import Menu from "./pages/Menu.svelte";
    import Account from "./pages/Account.svelte";
    import Profile from "./pages/Profile.svelte";

    const guard = (component: any, path: string, props?: Record<string, unknown>) =>
        wrap({ component, props, conditions: [requireSignedIn(path)] });
    const passwordProps = { app: "Kitchen", home: "/account", plain: true };

    const routes = {
        "/": wrap({ component: Login, conditions: [redirectSignedInTo("/orders")] }),
        "/home": wrap({ component: Login, conditions: [redirectSignedInTo("/orders")] }),
        "/login": Login,
        "/forgot": wrap({ component: ForgotPassword, props: { app: "Kitchen", plain: true } }),
        "/reset-password": guard(NewPassword, "/reset-password", passwordProps),
        "/password": guard(NewPassword, "/password", passwordProps),
        "/setup": guard(Setup, "/setup"),
        "/orders": guard(Orders, "/orders"),
        "/preorders": guard(Preorders, "/preorders"),
        "/menu": guard(Menu, "/menu"),
        "/account": guard(Account, "/account"),
        "/profile": guard(Profile, "/profile"),
        "*": wrap({ component: Login, conditions: [redirectSignedInTo("/orders")] }),
    };

    $effect(() => {
        const { data } = supabase.auth.onAuthStateChange((event, session) => {
            if (session && event !== "PASSWORD_RECOVERY") {
                void kitchen.start();
            } else if (!session) {
                kitchen.stop();
            }
        });

        return () => data.subscription.unsubscribe();
    });

    $effect(() => {
        const location = router.location;

        if (kitchen.restaurant === null && location !== "/setup" && !["/login", "/forgot", "/reset-password"].includes(location)) {
            replace("/setup");
        }
    });
</script>

<Router {routes} restoreScrollState={true} />
<Toaster />
