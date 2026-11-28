import type { Preorder } from '@thenukkad/core';

// Off until the payments work lands a paid flag; while off, an accepted
// preorder counts as confirmed on both apps.
export const paymentsEnabled = false;

export function isPaid(_preorder: Preorder): boolean {
    return !paymentsEnabled;
}
