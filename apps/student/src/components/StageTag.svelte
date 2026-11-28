<script lang="ts">
    import { Ban, Check, ChefHat, CircleDollarSign, Hourglass, PartyPopper, Timer } from "@lucide/svelte";
    import { Tag } from "@thenukkad/ui";
    import { stageLabels, type Stage } from "../lib/activity.svelte";

    let { stage }: { stage: Stage } = $props();

    const look = {
        requested: { tone: "cream", icon: Hourglass, pulse: false },
        awaitingPayment: { tone: "pink", icon: CircleDollarSign, pulse: true },
        preparing: { tone: "ink", icon: ChefHat, pulse: true },
        ready: { tone: "gingham", icon: PartyPopper, pulse: false },
        collected: { tone: "kraft", icon: Check, pulse: false },
        turnedDown: { tone: "red", icon: Ban, pulse: false },
        missed: { tone: "kraft", icon: Timer, pulse: false },
    } as const;
</script>

<Tag tone={look[stage].tone} icon={look[stage].icon} pulse={look[stage].pulse}>{stageLabels[stage]}</Tag>
