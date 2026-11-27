<script lang="ts">
    import { onMount } from "svelte";
    import { Ban, Check, Plus, Search, UtensilsCrossed } from "@lucide/svelte";
    import { dietFlagLabels, menuEditor, menuSections, rupees, type MenuItem } from "@thenukkad/core";
    import { Button, DietMark, EmptyState, Photo, SectionHead, Skeleton, Tag, friendly, toasts } from "@thenukkad/ui";
    import DishEditor from "../components/DishEditor.svelte";
    import Shell from "../components/Shell.svelte";

    let items = $state<MenuItem[]>([]);
    let loaded = $state(false);
    let error = $state("");
    let query = $state("");
    let editing = $state<MenuItem | null>(null);
    let editorOpen = $state(false);
    let versions = $state<Record<string, number>>({});

    const shown = $derived(
        items.filter((i) => {
            const q = query.trim().toLowerCase();

            return q === "" || i.name.toLowerCase().includes(q) || i.category.toLowerCase().includes(q);
        }),
    );
    const sections = $derived(menuSections(shown));
    const categories = $derived([...new Set(items.map((i) => i.category))].sort());

    onMount(async () => {
        try {
            items = await menuEditor.list();
        } catch (e) {
            error = friendly(e);
        } finally {
            loaded = true;
        }
    });

    const put = (item: MenuItem) => (items = items.map((i) => (i.id === item.id ? item : i)));

    async function toggle(item: MenuItem) {
        const next = !item.available;

        put({ ...item, available: next });

        try {
            await menuEditor.setAvailable(item.id, next);
        } catch (e) {
            put(item);
            toasts.show(friendly(e), "error");
        }
    }

    function openEditor(item: MenuItem | null) {
        editing = item;
        editorOpen = true;
    }

    function saved(item: MenuItem, photoChanged: boolean) {
        items = items.some((i) => i.id === item.id) ? items.map((i) => (i.id === item.id ? item : i)) : [...items, item];

        if (photoChanged) {
            versions[item.id] = Date.now();
        }
    }
</script>

<Shell active="menu">
    <div class="mb-5 flex gap-3">
        <label class="relative min-w-0 flex-1">
            <span class="sr-only">Search dishes</span>
            <Search size={20} strokeWidth={2.8} class="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink" />
            <input
                type="search"
                placeholder="Search dishes"
                bind:value={query}
                class="wobble block min-h-12 w-full border-[3px] border-ink bg-surface py-2 pr-3 pl-11 font-medium text-ink shadow-ink-sm placeholder:text-muted/70 focus:outline-none focus:border-red"
            />
        </label>
        <Button icon={Plus} onclick={() => openEditor(null)}>Add dish</Button>
    </div>

    {#if !loaded}
        <div class="flex flex-col gap-3">
            <Skeleton class="h-20" />
            <Skeleton class="h-20" />
            <Skeleton class="h-20" />
        </div>
    {:else if error}
        <p class="border-[3px] border-ink bg-red px-3 py-2 font-semibold text-white">{error}</p>
    {:else if items.length === 0}
        <EmptyState icon={UtensilsCrossed} title="Your menu is empty" aside="add your first dish!">
            {#snippet action()}
                <Button size="lg" icon={Plus} onclick={() => openEditor(null)}>Add dish</Button>
            {/snippet}
        </EmptyState>
    {:else if sections.length === 0}
        <EmptyState icon={Search} title="No dish matches" aside="try another word" />
    {:else}
        {#each sections as section (section.category)}
            <section class="mb-7">
                <div class="mb-3"><SectionHead title={section.category} count={section.items.length} /></div>
                <ul class="grid gap-3 md:grid-cols-2">
                    {#each section.items as item (item.id)}
                        <li
                            class="sign flex items-center gap-3 p-2.5 {item.available ? '' : '!bg-kraft-mid/60'}"
                        >
                            <button
                                type="button"
                                class="flex min-w-0 flex-1 items-center gap-3 text-left"
                                aria-label="Edit {item.name}"
                                onclick={() => openEditor(item)}
                            >
                                <Photo
                                    src={item.photo}
                                    version={versions[item.id]}
                                    alt=""
                                    fallback="camera"
                                    class="wobble size-16 shrink-0 border-2 border-ink {item.available ? '' : 'opacity-50 grayscale'}"
                                />
                                <span class="min-w-0">
                                    <span class="flex items-center gap-1.5">
                                        <DietMark diet={item.diet} size={16} />
                                        <span class="truncate font-sign text-xl tracking-wide text-ink uppercase {item.available ? '' : 'line-through opacity-60'}">
                                            {item.name}
                                        </span>
                                    </span>
                                    <span class="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm font-semibold text-muted">
                                        <span class="font-sign text-lg text-ink">{rupees(item.price)}</span>
                                        {#if item.calories}<span>{item.calories} kcal</span>{/if}
                                        {#if item.vegan}<Tag tone="kraft">{dietFlagLabels.vegan}</Tag>{/if}
                                        {#if item.jain}<Tag tone="kraft">{dietFlagLabels.jain}</Tag>{/if}
                                    </span>
                                </span>
                            </button>
                            <button
                                type="button"
                                role="switch"
                                aria-checked={item.available}
                                aria-label="{item.name} available"
                                onclick={() => toggle(item)}
                                class="press wobble-pill flex min-h-12 w-28 shrink-0 items-center justify-center gap-1 border-[3px] border-ink font-sign text-base tracking-wide uppercase {item.available
                                    ? 'bg-white text-ink shadow-ink-sm'
                                    : 'stripes text-red shadow-ink-sm'}"
                            >
                                {#if item.available}
                                    <Check size={18} strokeWidth={3.4} /> In stock
                                {:else}
                                    <span class="flex items-center gap-1 bg-white px-1.5"><Ban size={16} strokeWidth={3.4} /> Sold out</span>
                                {/if}
                            </button>
                        </li>
                    {/each}
                </ul>
            </section>
        {/each}
    {/if}
</Shell>

<DishEditor
    bind:open={editorOpen}
    item={editing}
    {categories}
    version={editing ? versions[editing.id] : undefined}
    onsaved={saved}
    onremoved={(id) => (items = items.filter((i) => i.id !== id))}
/>
