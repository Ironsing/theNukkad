import type { Diet } from '@thenukkad/core';
import { Persisted } from '@thenukkad/ui';

export type CartLine = {
    itemId: string;
    name: string;
    price: number;
    diet: Diet;
    quantity: number;
};

export type CartGroup = {
    restaurantId: string;
    restaurantName: string;
    notes: string;
    lines: CartLine[];
};

type Saved = Record<string, CartGroup>;

export const mostOfOneItem = 20;

class Cart {
    #saved = new Persisted<Saved>('nukkad:cart', {});
    // Bumped on every add so the cart badge can replay its squish.
    pulse = $state(0);

    groups = $derived(Object.values(this.#saved.value).filter((g) => g.lines.length > 0));
    count = $derived(this.groups.reduce((n, g) => n + g.lines.reduce((m, l) => m + l.quantity, 0), 0));

    group(restaurantId: string): CartGroup | null {
        return this.#saved.value[restaurantId] ?? null;
    }

    quantity(restaurantId: string, itemId: string): number {
        return this.group(restaurantId)?.lines.find((l) => l.itemId === itemId)?.quantity ?? 0;
    }

    set(
        restaurant: { id: string; name: string },
        item: { id: string; name: string; price: number; diet: Diet },
        quantity: number,
    ) {
        const next = Math.max(0, Math.min(mostOfOneItem, quantity));
        const current = this.group(restaurant.id) ?? {
            restaurantId: restaurant.id,
            restaurantName: restaurant.name,
            notes: '',
            lines: [],
        };
        const others = current.lines.filter((l) => l.itemId !== item.id);
        const before = this.quantity(restaurant.id, item.id);
        const lines =
            next === 0
                ? others
                : current.lines.some((l) => l.itemId === item.id)
                  ? current.lines.map((l) => (l.itemId === item.id ? { ...l, quantity: next } : l))
                  : [...others, { itemId: item.id, name: item.name, price: item.price, diet: item.diet, quantity: next }];

        this.#write({ ...current, restaurantName: restaurant.name, lines });

        if (next > before) {
            this.pulse++;
        }
    }

    add(restaurant: { id: string; name: string }, item: { id: string; name: string; price: number; diet: Diet }, by = 1) {
        this.set(restaurant, item, this.quantity(restaurant.id, item.id) + by);
    }

    setNotes(restaurantId: string, notes: string) {
        const current = this.group(restaurantId);

        if (current) {
            this.#write({ ...current, notes });
        }
    }

    // Keeps a group in step with the live menu: new prices and names, and drops
    // lines whose item no longer exists.
    refresh(restaurantId: string, menu: Map<string, { name: string; price: number; diet: Diet }>) {
        const current = this.group(restaurantId);

        if (!current) {
            return;
        }

        const lines = current.lines
            .filter((l) => menu.has(l.itemId))
            .map((l) => {
                const live = menu.get(l.itemId)!;

                return { ...l, name: live.name, price: live.price, diet: live.diet };
            });

        this.#write({ ...current, lines });
    }

    clear(restaurantId: string) {
        const { [restaurantId]: _, ...rest } = this.#saved.value;
        this.#saved.value = rest;
    }

    #write(group: CartGroup) {
        this.#saved.value =
            group.lines.length === 0
                ? Object.fromEntries(Object.entries(this.#saved.value).filter(([id]) => id !== group.restaurantId))
                : { ...this.#saved.value, [group.restaurantId]: group };
    }
}

export const cart = new Cart();

export function groupTotal(group: CartGroup): number {
    return group.lines.reduce((total, l) => total + l.price * l.quantity, 0);
}

export function groupCount(group: CartGroup): number {
    return group.lines.reduce((n, l) => n + l.quantity, 0);
}

class Prefs {
    #vegOnly = new Persisted<boolean>('nukkad:veg-only', false);

    get vegOnly() {
        return this.#vegOnly.value;
    }

    set vegOnly(next: boolean) {
        this.#vegOnly.value = next;
    }
}

export const prefs = new Prefs();
