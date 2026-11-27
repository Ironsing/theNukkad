<script lang="ts">
    import { Check, X } from "@lucide/svelte";

    let {
        steps,
        current,
        failed = false,
    }: {
        steps: string[];
        current: number;
        failed?: boolean;
    } = $props();
</script>

<ol class="flex items-start" aria-label="Progress">
    {#each steps as step, i (step)}
        {@const done = i < current}
        {@const here = i === current && !failed}
        {@const broken = failed && i === current}
        <li class="relative flex flex-1 flex-col items-center gap-1.5 text-center" aria-current={here ? "step" : undefined}>
            {#if i > 0}
                <span class="absolute top-5 right-1/2 h-1.5 w-full -translate-y-1/2 border-y-2 border-ink {i <= current ? 'bg-navy' : 'bg-surface-2'}" aria-hidden="true"></span>
            {/if}
            <span
                class="relative z-10 flex size-10 items-center justify-center rounded-full border-[3px] border-ink font-sign text-lg {done
                    ? 'bg-navy text-cream'
                    : broken
                      ? 'bg-red text-white'
                      : here
                        ? 'animate-squash bg-accent text-on-accent shadow-[3px_3px_0_var(--shade)]'
                        : 'bg-surface text-muted'}"
            >
                {#if done}<Check size={18} strokeWidth={3.4} />{:else if broken}<X size={18} strokeWidth={3.4} />{:else}{i + 1}{/if}
            </span>
            <span class="font-sign text-[13px] tracking-wider uppercase {done || here || broken ? 'text-ink' : 'text-muted'}">{step}</span>
        </li>
    {/each}
</ol>
