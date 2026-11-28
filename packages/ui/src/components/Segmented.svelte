<script lang="ts" generics="T extends string">
    import type { Component } from "svelte";

    type Option = {
        value: T;
        label: string;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        icon?: Component<any>;
        count?: number;
        disabled?: boolean;
    };

    let {
        options,
        value = $bindable(),
        label,
        onchange,
    }: {
        options: Option[];
        value: T;
        label: string;
        onchange?: (value: T) => void;
    } = $props();

    const index = $derived(Math.max(0, options.findIndex((o) => o.value === value)));

    function pick(option: Option) {
        if (option.disabled || option.value === value) {
            return;
        }

        value = option.value;
        onchange?.(option.value);
    }

    function key(event: KeyboardEvent) {
        const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;

        if (step === 0) {
            return;
        }

        event.preventDefault();
        const group = event.currentTarget as HTMLElement;

        for (let i = 1; i <= options.length; i++) {
            const next = options[(((index + step * i) % options.length) + options.length) % options.length];

            if (!next.disabled) {
                pick(next);
                group.querySelector<HTMLElement>(`[data-value="${next.value}"]`)?.focus();
                break;
            }
        }
    }
</script>

<div
    role="radiogroup"
    aria-label={label}
    tabindex="-1"
    onkeydown={key}
    class="wobble relative grid border-[3px] border-ink bg-surface-2 p-1 shadow-ink-sm"
    style="grid-template-columns: repeat({options.length}, minmax(0, 1fr))"
>
    <span
        aria-hidden="true"
        class="wobble absolute top-1 bottom-1 left-1 bg-navy shadow-[2px_2px_0_var(--pink)] transition-transform duration-300 ease-[var(--ease-spring)]"
        style="width: calc((100% - 0.5rem) / {options.length}); transform: translateX({index * 100}%)"
    ></span>
    {#each options as option (option.value)}
        {@const Icon = option.icon}
        {@const on = option.value === value}
        <button
            type="button"
            role="radio"
            aria-checked={on}
            data-value={option.value}
            tabindex={on ? 0 : -1}
            disabled={option.disabled}
            onclick={() => pick(option)}
            class="relative z-10 inline-flex min-h-10 items-center justify-center gap-1.5 px-2 font-sign text-[15px] tracking-wide uppercase transition-colors duration-200 disabled:opacity-40 {on
                ? 'text-cream'
                : 'text-ink'}"
        >
            {#if Icon}<Icon size={16} strokeWidth={2.8} />{/if}
            <span>{option.label}</span>
            {#if option.count !== undefined}
                <span class="rounded-full bg-red px-1.5 py-0.5 text-xs leading-none text-white">{option.count}</span>
            {/if}
        </button>
    {/each}
</div>
