import { fold, restaurants, type Restaurant } from '@thenukkad/core';
import { clock, friendly, openState } from '@thenukkad/ui';

const rank = { open: 0, unknown: 1, closed: 2, paused: 3 };

class Places {
    list = $state<Restaurant[]>([]);
    loaded = $state(false);
    error = $state('');

    sorted = $derived.by(() => {
        const at = clock.now;

        return [...this.list].sort(
            (a, b) => rank[openState(a, at).kind] - rank[openState(b, at).kind] || a.name.localeCompare(b.name),
        );
    });

    #started = false;

    start() {
        if (this.#started) {
            return;
        }

        this.#started = true;
        void this.refresh();
        restaurants.subscribe((change) => (this.list = fold(this.list, change)));
    }

    async refresh() {
        try {
            this.list = await restaurants.list();
            this.error = '';
        } catch (e) {
            this.error = friendly(e);
        } finally {
            this.loaded = true;
        }
    }

    get(id: string): Restaurant | null {
        return this.list.find((r) => r.id === id) ?? null;
    }
}

export const places = new Places();
