<script lang="ts">
    import type { Component } from "svelte";

    type Item = {
        href: string;
        label: string;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        icon: Component<any>;
        match: string;
        badge?: boolean | number;
    };

    let { items, active }: { items: Item[]; active: string } = $props();
</script>

<nav
    aria-label="Main"
    class="fixed inset-x-0 bottom-0 z-40 border-t-[3px] border-ink bg-navy"
    style="padding-bottom: env(safe-area-inset-bottom)"
>
    <div class="h-1.5 stripes opacity-90" aria-hidden="true"></div>
    <ul class="mx-auto flex max-w-2xl gap-1.5 p-1.5">
        {#each items as item (item.href)}
            {@const Icon = item.icon}
            {@const on = item.match === active}
            <li class="flex-1">
                <a
                    href={item.href}
                    aria-current={on ? "page" : undefined}
                    class="wobble relative flex min-h-[52px] flex-col items-center justify-center gap-0.5 border-2 px-2 py-1 font-sign text-[13px] tracking-wider uppercase transition-transform duration-200 ease-[var(--ease-spring)] active:scale-95 {on
                        ? '-translate-y-0.5 -rotate-1 border-cream bg-accent text-white shadow-[2px_2px_0_var(--cream)]'
                        : 'border-transparent text-cream'}"
                >
                    <Icon size={21} strokeWidth={on ? 3 : 2.4} />
                    <span>{item.label}</span>
                    {#if item.badge}
                        <span class="absolute top-1 right-[22%] flex size-3 rounded-full border-2 border-ink {on ? 'bg-white' : 'bg-red'}">
                            <span class="sr-only">
                                {typeof item.badge === "number" ? `${item.badge} new` : "New activity"}
                            </span>
                        </span>
                    {/if}
                </a>
            </li>
        {/each}
    </ul>
</nav>
