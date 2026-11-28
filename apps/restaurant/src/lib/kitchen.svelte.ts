import {
    incomingOrders,
    incomingPreorders,
    myRestaurant,
    orderTotal,
    preorderTotal,
    type Order,
    type OrderLine,
    type Preorder,
    type Restaurant,
} from '@thenukkad/core';
import { untrack } from 'svelte';
import { MarkedSet, Persisted, buzz, chime, clock, friendly, isPaid, keepAwake, toasts, whenVisible } from '@thenukkad/ui';

export type Stage =
    | 'needsAnswer'
    | 'awaitingPayment'
    | 'toMake'
    | 'ready'
    | 'handedOver'
    | 'turnedDown'
    | 'missed';

export type Ticket = {
    kind: 'order' | 'preorder';
    id: string;
    lines: OrderLine[];
    notes: string;
    createdAt: string;
    deadline: string | null;
    readyAt: string | null;
    otp: string | null;
    total: number;
    stage: Stage;
};

const handed = new MarkedSet('nukkad:handed-over');
const early = new MarkedSet('nukkad:started-early');

function orderTicket(order: Order): Ticket {
    return {
        kind: 'order',
        id: order.id,
        lines: order.lines,
        notes: order.notes,
        createdAt: order.createdAt,
        deadline: null,
        readyAt: order.readyAt,
        otp: order.otp,
        total: orderTotal(order),
        stage: order.otp === null ? 'toMake' : handed.has(`order:${order.id}`) ? 'handedOver' : 'ready',
    };
}

function preorderStage(p: Preorder, at: Date): Stage {
    const gone = Date.parse(p.deadline) < at.getTime();

    switch (p.status) {
        case 'unknown':
            return gone ? 'missed' : 'needsAnswer';
        case 'rejected':
            return 'turnedDown';
        case 'accepted':
            if (!isPaid(p)) {
                return gone ? 'missed' : 'awaitingPayment';
            }

            return 'toMake';
        case 'ready':
            return handed.has(`preorder:${p.id}`) ? 'handedOver' : 'ready';
    }
}

function preorderTicket(p: Preorder, at: Date): Ticket {
    return {
        kind: 'preorder',
        id: p.id,
        lines: p.lines,
        notes: p.notes,
        createdAt: p.createdAt,
        deadline: p.deadline,
        readyAt: p.readyAt,
        otp: p.otp,
        total: preorderTotal(p),
        stage: preorderStage(p, at),
    };
}

class Kitchen {
    restaurant = $state<Restaurant | null | undefined>(undefined);
    orders = $state<Order[]>([]);
    preorders = $state<Preorder[]>([]);
    loaded = $state(false);
    error = $state('');
    #marks = $state(0);

    sound = new Persisted<boolean>('nukkad:sound', true);
    prepMinutes = new Persisted<number>('nukkad:prep-minutes', 15);

    orderTickets = $derived.by(() => {
        void this.#marks;

        return this.orders.map(orderTicket);
    });

    preorderTickets = $derived.by(() => {
        void this.#marks;
        const at = clock.now;

        return this.preorders.map((p) => preorderTicket(p, at));
    });

    // The live queue: walk-up orders, plus paid scheduled ones whose start-by time has come.
    cooking = $derived(
        [...this.orderTickets, ...this.preorderTickets]
            .filter((t) => (t.kind === 'order' ? t.stage === 'toMake' : this.isDue(t)))
            .sort((a, b) => queuedAt(a, this) - queuedAt(b, this)),
    );

    ready = $derived(
        [...this.orderTickets, ...this.preorderTickets]
            .filter((t) => t.stage === 'ready')
            .sort((a, b) => Date.parse(a.readyAt ?? a.createdAt) - Date.parse(b.readyAt ?? b.createdAt)),
    );

    newOrders = $derived(this.cooking.length);
    needsAnswer = $derived(this.preorderTickets.filter((t) => t.stage === 'needsAnswer').length);

    #started = false;
    #stops: (() => void)[] = [];
    #seen = new Set<string>();
    #dueSeen = new Set<string>();
    #dueSeeded = false;

    async start() {
        if (this.#started) {
            return;
        }

        this.#started = true;
        this.#stops = [
            incomingOrders.subscribe(() => void this.refresh()),
            incomingPreorders.subscribe(() => void this.refresh()),
            whenVisible(() => void this.refresh()),
            keepAwake(),
            $effect.root(() => {
                $effect(() => {
                    const due = this.cooking.filter((t) => t.kind === 'preorder').map((t) => t.id);

                    untrack(() => this.#announceDue(due));
                });
            }),
        ];

        try {
            this.restaurant = await myRestaurant.get();
        } catch (e) {
            this.error = friendly(e);
        }

        await this.refresh();
    }

    stop() {
        this.#stops.forEach((s) => s());
        this.#stops = [];
        this.#started = false;
        this.#seen.clear();
        this.#dueSeen.clear();
        this.#dueSeeded = false;
        this.restaurant = undefined;
        this.orders = [];
        this.preorders = [];
        this.loaded = false;
    }

    async refresh() {
        try {
            const [orders, preorders] = await Promise.all([incomingOrders.list(), incomingPreorders.list()]);

            this.orders = orders;
            this.preorders = preorders;
            this.error = '';
            this.#announce();
            this.loaded = true;
        } catch (e) {
            this.error = friendly(e);
            this.loaded = true;
        }
    }

    #announce() {
        const first = !this.loaded;
        let fresh = 0;
        let asks = 0;

        for (const o of this.orders) {
            const key = `order:${o.id}`;

            if (!this.#seen.has(key)) {
                this.#seen.add(key);
                if (!first && o.otp === null) fresh++;
            }
        }

        for (const p of this.preorders) {
            const key = `preorder:${p.id}`;

            if (!this.#seen.has(key)) {
                this.#seen.add(key);
                if (!first && p.status === 'unknown') asks++;
            }
        }

        if (fresh + asks === 0) {
            return;
        }

        if (this.sound.value) {
            chime();
        }

        buzz([200, 80, 200]);

        if (fresh > 0) {
            toasts.show(fresh === 1 ? 'New order!' : `${fresh} new orders!`, 'success', 4500);
        }

        if (asks > 0) {
            toasts.show(asks === 1 ? 'New scheduled order to answer.' : `${asks} scheduled orders to answer.`, 'info', 4500);
        }
    }

    #announceDue(ids: string[]) {
        if (!this.loaded) {
            return;
        }

        const fresh = ids.filter((id) => !this.#dueSeen.has(id));
        fresh.forEach((id) => this.#dueSeen.add(id));

        if (!this.#dueSeeded) {
            this.#dueSeeded = true;
            return;
        }

        if (fresh.length === 0) {
            return;
        }

        if (this.sound.value) {
            chime();
        }

        buzz([200, 80, 200]);
        toasts.show(fresh.length === 1 ? 'Time to start a scheduled order.' : `Time to start ${fresh.length} scheduled orders.`, 'info', 6000);
    }

    async setPaused(paused: boolean) {
        const r = this.restaurant;

        if (!r) {
            return;
        }

        this.restaurant = { ...r, status: paused ? 'closedManually' : 'normal' };

        try {
            this.restaurant = await myRestaurant.save({
                name: r.name,
                phone: r.phone ?? '',
                email: r.email ?? '',
                address: r.address ?? '',
                opensAt: r.opensAt,
                closesAt: r.closesAt,
                status: paused ? 'closedManually' : 'normal',
            });
            toasts.show(paused ? 'Paused. Students can’t order right now.' : 'Open again. Orders are on!', paused ? 'info' : 'success');
        } catch (e) {
            this.restaurant = r;
            toasts.show(friendly(e), 'error');
        }
    }

    async markReady(t: Ticket): Promise<string | null> {
        try {
            const code = t.kind === 'order' ? await incomingOrders.markReady(t.id) : await incomingPreorders.markReady(t.id);
            await this.refresh();
            return code;
        } catch (e) {
            toasts.show(friendly(e), 'error');
            return null;
        }
    }

    async answer(t: Ticket, accept: boolean) {
        try {
            if (accept) {
                await incomingPreorders.accept(t.id);
            } else {
                await incomingPreorders.reject(t.id);
            }

            await this.refresh();
            toasts.show(accept ? 'Accepted.' : 'Turned down.', accept ? 'success' : 'info');
        } catch (e) {
            toasts.show(friendly(e), 'error');
        }
    }

    handOver(t: { kind: 'order' | 'preorder'; id: string }) {
        handed.mark(`${t.kind}:${t.id}`);
        this.#marks++;
    }

    startEarly(t: Ticket) {
        this.#dueSeen.add(t.id);
        early.mark(t.id);
    }

    undoHandOver(t: { kind: 'order' | 'preorder'; id: string }) {
        handed.unmark(`${t.kind}:${t.id}`);
        this.#marks++;
    }

    handedAt(t: { kind: 'order' | 'preorder'; id: string }): number | null {
        return handed.at(`${t.kind}:${t.id}`);
    }

    isDue(t: Ticket): boolean {
        const start = this.startBy(t);

        if (t.kind !== 'preorder' || t.stage !== 'toMake') {
            return false;
        }

        return early.has(t.id) || (start !== null && start.getTime() <= clock.now.getTime());
    }

    startBy(t: Ticket): Date | null {
        return t.deadline ? new Date(Date.parse(t.deadline) - this.prepMinutes.value * 60_000) : null;
    }
}

export const kitchen = new Kitchen();

function queuedAt(t: Ticket, k: Kitchen): number {
    return t.kind === 'order' ? Date.parse(t.createdAt) : (k.startBy(t)?.getTime() ?? 0);
}

export function itemCount(t: Ticket): number {
    return t.lines.reduce((n, l) => n + l.quantity, 0);
}
