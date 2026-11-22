<script lang="ts">
    import Router from "svelte-spa-router";
    import { wrap } from "svelte-spa-router/wrap";
    import { redirectSignedInTo, requireSignedIn, supabase } from "@thenukkad/core";
    import { Backdrop, ForgotPassword, NewPassword, Toaster } from "@thenukkad/ui";
    import { activity } from "./lib/activity.svelte";
    import { places } from "./lib/places.svelte";
    import Welcome from "./pages/Welcome.svelte";
    import Login from "./pages/Login.svelte";
    import Signup from "./pages/Signup.svelte";
    import Home from "./pages/Home.svelte";
    import Orders from "./pages/Orders.svelte";
    import Account from "./pages/Account.svelte";
    import Restaurants from "./pages/Restaurants.svelte";
    import Restaurant from "./pages/Restaurant.svelte";
    import Cart from "./pages/Cart.svelte";
    import Checkout from "./pages/Checkout.svelte";
    import Ticket from "./pages/Ticket.svelte";
    import Pay from "./pages/Pay.svelte";

    const guard = (component: any, path: string, props?: Record<string, unknown>) =>
        wrap({ component, props, conditions: [requireSignedIn(path)] });
    const passwordProps = { app: "Student", home: "/account" };

    const routes = {
        "/": wrap({ component: Welcome, conditions: [redirectSignedInTo("/home")] }),
        "/welcome": Welcome,
        "/login": Login,
        "/signup": Signup,
        "/forgot": wrap({ component: ForgotPassword, props: { app: "Student" } }),
        "/reset-password": guard(NewPassword, "/reset-password", passwordProps),
        "/password": guard(NewPassword, "/password", passwordProps),
        "/home": guard(Home, "/home"),
        "/orders": guard(Orders, "/orders"),
        "/account": guard(Account, "/account"),
        "/restaurants": guard(Restaurants, "/restaurants"),
        "/restaurant/:id": guard(Restaurant, "/restaurant/:id"),
        "/cart": guard(Cart, "/cart"),
        "/checkout/:id": guard(Checkout, "/checkout/:id"),
        "/ticket/:kind/:id": guard(Ticket, "/ticket/:kind/:id"),
        "/pay/:id": guard(Pay, "/pay/:id"),
        "*": wrap({ component: Welcome, conditions: [redirectSignedInTo("/home")] }),
    };

    $effect(() => {
        const { data } = supabase.auth.onAuthStateChange((event, session) => {
            if (session && event !== "PASSWORD_RECOVERY") {
                activity.start();
                places.start();
            } else if (!session) {
                activity.stop();
            }
        });

        return () => data.subscription.unsubscribe();
    });
</script>

<Router {routes} restoreScrollState={true} />
<Backdrop />
<Toaster />
