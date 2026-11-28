<script lang="ts">
    let {
        checked = $bindable(false),
        label,
        hideLabel = false,
        disabled = false,
        onchange,
    }: {
        checked?: boolean;
        label: string;
        hideLabel?: boolean;
        disabled?: boolean;
        onchange?: (checked: boolean) => void;
    } = $props();

    function flip() {
        checked = !checked;
        onchange?.(checked);
    }
</script>

<button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={hideLabel ? label : undefined}
    {disabled}
    onclick={flip}
    class="group inline-flex min-h-11 items-center gap-3 disabled:opacity-45"
>
    <span
        class="wobble-pill relative inline-block h-8 w-14 shrink-0 border-[3px] border-ink shadow-ink-sm transition-colors duration-200 {checked
            ? 'bg-accent'
            : 'bg-surface-2'}"
    >
        <span
            class="absolute top-0.5 left-0.5 size-5 rounded-full border-[3px] border-ink bg-surface dark:bg-white transition-transform duration-300 ease-[var(--ease-spring)] group-active:scale-x-125 {checked
                ? 'translate-x-6'
                : ''}"
        ></span>
    </span>
    {#if !hideLabel}
        <span class="text-left font-semibold text-ink">{label}</span>
    {/if}
</button>
