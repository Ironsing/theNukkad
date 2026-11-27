<script lang="ts">
    import { Chip, timeLabel } from "@thenukkad/ui";

    let {
        days,
        day,
        slots,
        slot,
        onday,
        onslot,
    }: {
        days: { key: string; label: string }[];
        day: string;
        slots: Date[];
        slot: number | null;
        onday: (key: string) => void;
        onslot: (ms: number) => void;
    } = $props();
</script>

<div class="flex flex-col gap-3">
    <div class="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 py-1" role="group" aria-label="Day">
        {#each days as d (d.key)}
            <Chip selected={d.key === day} onclick={() => onday(d.key)}>{d.label}</Chip>
        {/each}
    </div>
    <div class="grid grid-cols-3 gap-2 pt-2" role="group" aria-label="Pickup time">
        {#each slots as s, i (s.getTime())}
            {@const picked = s.getTime() === slot}
            <button
                type="button"
                aria-pressed={picked}
                onclick={() => onslot(s.getTime())}
                class="press wobble relative flex min-h-12 items-center justify-center border-[3px] border-ink px-1 font-sign text-[17px] tracking-wide uppercase {picked
                    ? 'bg-accent text-on-accent shadow-[3px_3px_0_var(--shade)]'
                    : 'bg-surface text-ink shadow-ink-sm'}"
            >
                {timeLabel(s)}
                {#if i === 0}
                    <span class="hand absolute -top-3 -right-1 rotate-6 rounded bg-white px-1 text-[13px] leading-tight text-red">soonest!</span>
                {/if}
            </button>
        {/each}
    </div>
</div>
