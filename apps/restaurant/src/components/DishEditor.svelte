<script lang="ts">
    import { untrack } from "svelte";
    import { Camera, Trash2 } from "@lucide/svelte";
    import { diets, dietLabels, menuEditor, type Diet, type MenuItem } from "@thenukkad/core";
    import { Button, Chip, ConfirmSheet, DietMark, Photo, Sheet, TextField, Toggle, friendly } from "@thenukkad/ui";

    let {
        open = $bindable(false),
        item,
        categories,
        version = 0,
        onsaved,
        onremoved,
    }: {
        open?: boolean;
        item: MenuItem | null;
        categories: string[];
        version?: number;
        onsaved: (item: MenuItem, photoChanged: boolean) => void;
        onremoved: (id: string) => void;
    } = $props();

    let name = $state("");
    let price = $state("");
    let calories = $state("");
    let category = $state("");
    let diet = $state<Diet>("veg");
    let vegan = $state(false);
    let jain = $state(false);
    let photo = $state<File | null>(null);
    let preview = $state("");
    let error = $state("");
    let busy = $state(false);
    let removing = $state(false);

    $effect(() => {
        if (!open) {
            return;
        }

        untrack(() => {
            name = item?.name ?? "";
            price = item ? String(item.price) : "";
            calories = item?.calories ? String(item.calories) : "";
            category = item?.category ?? categories[0] ?? "";
            diet = item?.diet ?? "veg";
            vegan = item?.vegan ?? false;
            jain = item?.jain ?? false;
            photo = null;
            clearPreview();
            error = "";
            busy = false;
        });
    });

    function clearPreview() {
        if (preview) {
            URL.revokeObjectURL(preview);
        }

        preview = "";
    }

    function pick(event: Event) {
        const file = (event.currentTarget as HTMLInputElement).files?.[0];

        if (file) {
            clearPreview();
            photo = file;
            preview = URL.createObjectURL(file);
        }
    }

    function setDiet(next: Diet) {
        diet = next;

        if (next !== "veg") {
            vegan = false;
            jain = false;
        }
    }

    async function save() {
        error = "";

        const amount = Number.parseFloat(price.replace(/[^\d.]/g, ""));
        const kcal = calories.replace(/[^\d]/g, "");

        busy = true;

        try {
            const fields = {
                name,
                price: amount,
                category,
                diet,
                vegan,
                jain,
                calories: kcal === "" ? null : Number(kcal),
            };
            let saved = item ? await menuEditor.update(item.id, fields) : await menuEditor.add(fields);

            if (photo) {
                await menuEditor.savePhoto(saved.id, photo);
            }

            onsaved(saved, photo !== null);
            open = false;
        } catch (e) {
            error = friendly(e);
        } finally {
            busy = false;
        }
    }

    async function remove() {
        if (!item) {
            return;
        }

        busy = true;

        try {
            await menuEditor.remove(item.id);
            removing = false;
            open = false;
            onremoved(item.id);
        } catch (e) {
            removing = false;
            error = friendly(e);
        } finally {
            busy = false;
        }
    }
</script>

<Sheet bind:open title={item ? "Edit dish" : "Add dish"}>
    <form
        class="flex flex-col gap-5 pt-1"
        onsubmit={(event) => {
            event.preventDefault();
            void save();
        }}
    >
        <div class="flex items-center gap-4">
            <label class="press wobble relative block size-24 shrink-0 cursor-pointer overflow-hidden border-[3px] border-ink bg-surface shadow-ink">
                {#if preview}
                    <img src={preview} alt="New dish" class="size-full object-cover" />
                {:else}
                    <Photo src={item?.photo} {version} alt={item?.name ?? ""} fallback="camera" class="size-full" />
                {/if}
                <input type="file" accept="image/*" class="sr-only" onchange={pick} />
            </label>
            <p class="hand flex items-center gap-1.5 text-lg text-muted"><Camera size={18} /> Tap to add or change the photo</p>
        </div>

        <TextField label="Dish name" required maxlength={80} bind:value={name} />

        <div class="grid grid-cols-2 gap-4">
            <TextField label="Price" inputmode="decimal" placeholder="₹49.50" required bind:value={price} />
            <TextField label="Calories (kcal)" inputmode="numeric" hint="Optional" bind:value={calories} />
        </div>

        <TextField label="Category" required list="dish-categories" maxlength={40} bind:value={category} />
        <datalist id="dish-categories">
            {#each categories as c (c)}<option value={c}></option>{/each}
        </datalist>

        <div class="flex flex-col gap-1.5">
            <span class="label text-ink">Kind</span>
            <div class="flex flex-wrap gap-2.5">
                {#each diets as d (d)}
                    <Chip selected={diet === d} onclick={() => setDiet(d)}>
                        <span class="flex items-center gap-1.5"><DietMark diet={d} size={16} /> {dietLabels[d]}</span>
                    </Chip>
                {/each}
            </div>
        </div>

        {#if diet === "veg"}
            <div class="flex flex-wrap gap-x-8 gap-y-1">
                <Toggle label="Vegan" bind:checked={vegan} />
                <Toggle label="Jain" bind:checked={jain} />
            </div>
        {/if}

        {#if error}
            <p class="border-[3px] border-ink bg-red px-3 py-2 font-semibold text-white" role="alert">{error}</p>
        {/if}

        <Button type="submit" size="lg" full loading={busy}>{item ? "Save dish" : "Add dish"}</Button>
        {#if item}
            <div class="flex justify-center">
                <Button variant="ghost" icon={Trash2} onclick={() => (removing = true)}>Delete this dish</Button>
            </div>
        {/if}
    </form>
</Sheet>

<ConfirmSheet bind:open={removing} title="Delete this dish?" confirmLabel="Delete" cancelLabel="Keep it" danger {busy} onconfirm={remove}>
    {item?.name} comes off your menu for good. Past orders keep their record of it.
</ConfirmSheet>
