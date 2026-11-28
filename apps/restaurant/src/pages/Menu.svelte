<script lang="ts">
    import { onMount } from "svelte";
    import { Plus, Search, UtensilsCrossed } from "@lucide/svelte";
    import { menuEditor, menuSections, rupees, type MenuItem } from "@thenukkad/core";
    import { Button, DietMark, EmptyState, Photo, Skeleton, friendly, toasts } from "@thenukkad/ui";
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
                class="block min-h-12 w-full rounded-lg border-2 border-ink bg-surface py-2 pr-3 pl-11 font-medium text-ink placeholder:text-muted/70 focus:border-red focus:outline-none"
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
                <h2 class="mb-3 text-3xl text-ink">{section.category}</h2>
                <ul class="grid gap-3 md:grid-cols-2">
                    {#each section.items as item (item.id)}
                        <li class="flex items-center gap-3 rounded-xl border-2 border-ink bg-surface p-2.5 shadow-[3px_3px_0_var(--shade)]">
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
                                    class="size-14 shrink-0 rounded-lg border-2 border-ink {item.available ? '' : 'opacity-50 grayscale'}"
                                />
                                <span class="min-w-0">
                                    <span class="flex items-center gap-1.5">
                                        <DietMark diet={item.diet} size={16} />
                                        <span class="line-clamp-2 text-lg leading-tight font-bold text-ink {item.available ? '' : 'text-muted line-through'}">
                                            {item.name}
                                        </span>
                                    </span>
                                    <span class="font-semibold text-muted">{rupees(item.price)}</span>
                                </span>
                            </button>
                            <button
                                type="button"
                                role="switch"
                                aria-checked={item.available}
                                aria-label="{item.name} in stock"
                                onclick={() => toggle(item)}
                                class="flex min-h-12 shrink-0 items-center gap-2 rounded-lg px-1"
                            >
                                <span class="w-[4.5rem] text-right text-[15px] font-bold {item.available ? 'text-ink' : 'text-red'}">
                                    {item.available ? "In stock" : "Sold out"}
                                </span>
                                <span
                                    class="relative h-8 w-14 rounded-full border-2 border-ink transition-colors {item.available ? 'bg-veg' : 'bg-red'}"
                                    aria-hidden="true"
                                >
                                    <span
                                        class="absolute top-0.5 left-0.5 size-6 rounded-full border-2 border-ink bg-white transition-transform {item.available
                                            ? 'translate-x-6'
                                            : ''}"
                                    ></span>
                                </span>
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
