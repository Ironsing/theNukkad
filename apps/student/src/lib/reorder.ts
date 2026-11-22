import { MenuReader } from '@thenukkad/core';
import { friendly, toasts } from '@thenukkad/ui';
import { cart } from './cart.svelte';

export async function addAgain(
    restaurant: { id: string; name: string },
    wanted: { itemId: string; quantity: number }[],
): Promise<boolean> {
    try {
        const menu = new Map((await new MenuReader(restaurant.id).list()).map((item) => [item.id, item]));
        let added = 0;
        let skipped = 0;

        for (const want of wanted) {
            const item = menu.get(want.itemId);

            if (item && item.available) {
                cart.add(restaurant, item, want.quantity);
                added++;
            } else {
                skipped++;
            }
        }

        if (added === 0) {
            toasts.show("None of that is available right now.", 'error');
            return false;
        }

        toasts.show(
            skipped > 0 ? `Added to cart. ${skipped} item${skipped === 1 ? " isn't" : "s aren't"} available.` : 'Added to cart.',
            'success',
        );
        return true;
    } catch (e) {
        toasts.show(friendly(e), 'error');
        return false;
    }
}
