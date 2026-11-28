<script lang="ts">
    import type { HTMLInputAttributes } from "svelte/elements";

    let {
        label,
        value = $bindable(""),
        error,
        hint,
        multiline = false,
        rows = 3,
        class: className = "",
        ...rest
    }: Omit<HTMLInputAttributes, "value"> & {
        label: string;
        value?: string;
        error?: string;
        hint?: string;
        multiline?: boolean;
        rows?: number;
    } = $props();

    const id = $props.id();
    const describedBy = $derived(error ? `${id}-error` : hint ? `${id}-hint` : undefined);

    const field = $derived(
        `wobble block w-full border-[3px] bg-surface px-4 py-3 text-base font-medium text-ink placeholder:text-muted/70 shadow-[inset_2px_2px_0_var(--surface-2)] transition focus:outline-none focus:shadow-[0_0_0_4px_var(--pink-soft),3px_3px_0_var(--red)] disabled:opacity-50 ${
            error ? "border-red" : "border-ink focus:border-red"
        } ${className}`,
    );
</script>

<div class="flex flex-col gap-1.5">
    <label for={id} class="label text-ink">{label}</label>
    {#if multiline}
        <textarea
            {...rest as object}
            {id}
            {rows}
            bind:value
            class="{field} min-h-24 resize-y"
            aria-invalid={error ? "true" : undefined}
            aria-describedby={describedBy}
        ></textarea>
    {:else}
        <input
            {...rest}
            {id}
            bind:value
            class="{field} min-h-12"
            aria-invalid={error ? "true" : undefined}
            aria-describedby={describedBy}
        />
    {/if}
    {#if error}
        {#key error}
            <p id="{id}-error" role="alert" class="animate-jiggle hand text-[15px] leading-tight text-red">{error}</p>
        {/key}
    {:else if hint}
        <p id="{id}-hint" class="hand text-[15px] leading-tight text-muted">{hint}</p>
    {/if}
</div>
