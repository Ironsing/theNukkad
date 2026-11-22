<script lang="ts">
    import { Moon, Sun, SunMoon } from "@lucide/svelte";
    import { theme, type ThemeChoice } from "../lib/live.svelte";
    import Segmented from "./Segmented.svelte";

    const options: { value: ThemeChoice; label: string; icon: typeof Sun }[] = [
        { value: "light", label: "Light", icon: Sun },
        { value: "dark", label: "Dark", icon: Moon },
        { value: "system", label: "Auto", icon: SunMoon },
    ];
</script>

<Segmented {options} label="Theme" value={theme.choice} onchange={(next) => (theme.choice = next)} />
