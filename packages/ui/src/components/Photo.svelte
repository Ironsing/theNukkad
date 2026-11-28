<script lang="ts">
    import { Camera } from "@lucide/svelte";

    let {
        src,
        alt = "",
        fallback = "letter",
        version,
        class: className = "",
    }: {
        src?: string | null;
        alt?: string;
        fallback?: "letter" | "blank" | "camera" | "none";
        version?: number;
        class?: string;
    } = $props();

    let failed = $state(false);
    let loaded = $state(false);

    const url = $derived(src ? (version === undefined ? src : `${src}${src.includes("?") ? "&" : "?"}v=${version}`) : "");
    const missing = $derived(!src || failed);
    const initial = $derived(alt.trim().charAt(0).toUpperCase());

    $effect(() => {
        url;
        failed = false;
        loaded = false;
    });
</script>

{#if fallback === "none"}
    {#if !missing}
        <img
            src={url}
            {alt}
            loading="eager"
            class="{className} {loaded ? '' : 'hidden'}"
            onload={() => (loaded = true)}
            onerror={() => (failed = true)}
        />
    {/if}
{:else if missing}
    <div
        role={alt ? "img" : undefined}
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : "true"}
        class="flex items-center justify-center overflow-hidden bg-surface-2 text-ink/70 {className}"
    >
        {#if fallback === "letter"}
            <span class="font-sign text-[2.5em] leading-none">{initial}</span>
        {:else if fallback === "camera"}
            <Camera size={24} strokeWidth={2.4} />
        {/if}
    </div>
{:else}
    <img
        src={url}
        {alt}
        loading="lazy"
        class="object-cover {loaded ? '' : 'skeleton'} {className}"
        onload={() => (loaded = true)}
        onerror={() => (failed = true)}
    />
{/if}
