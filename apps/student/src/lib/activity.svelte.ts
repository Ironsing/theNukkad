import {
    myOrders,
    myPreorders,
    orderTotal,
    preorderTotal,
    type Order,
    type OrderLine,
    type Preorder,
} from '@thenukkad/core';
import { MarkedSet, buzz, chime, clock, friendly, isPaid, toasts, whenVisible } from '@thenukkad/ui';

export type Stage =
    | 'requested'
    | 'awaitingPayment'
    | 'preparing'
    | 'ready'
    | 'collected'
    | 'turnedDown'
    | 'missed';

export type Ticket = {
    kind: 'order' | 'preorder';
    id: string;
    restaurantId: string;
    restaurantName: string;
    lines: OrderLine[];
    notes: string;
    createdAt: string;
    deadline: string | null;
    readyAt: string | null;
    otp: string | null;
    total: number;
    stage: Stage;
};

export const activeStages: Stage[] = ['ready', 'awaitingPayment', 'preparing', 'requested'];

export const stageLabels: Record<Stage, string> = {
    requested: 'Waiting for an answer',
    awaitingPayment: 'Accepted · pay to confirm',
    preparing: 'Being prepared',
    ready: 'Ready to collect',
    collected: 'Collected',
    turnedDown: 'Turned down',
    missed: 'Not made',
};

const collected = new MarkedSet('nukkad:collected');

function past(deadline: string, at: Date) {
    return Date.parse(deadline) < at.getTime();
}

function fromOrder(order: Order): Ticket {
    return {
        kind: 'order',
        id: order.id,
        restaurantId: order.restaurantId,
        restaurantName: order.restaurantName,
        lines: order.lines,
        notes: order.notes,
        createdAt: order.createdAt,
        deadline: null,
        readyAt: order.readyAt,
        otp: order.otp,
        total: orderTotal(order),
        stage: order.otp === null ? 'preparing' : collected.has(`order:${order.id}`) ? 'collected' : 'ready',
    };
}

function preorderStage(p: Preorder, at: Date): Stage {
    switch (p.status) {
        case 'unknown':
            return past(p.deadline, at) ? 'missed' : 'requested';
        case 'rejected':
            return 'turnedDown';
        case 'accepted':
            if (!isPaid(p)) {
                return past(p.deadline, at) ? 'missed' : 'awaitingPayment';
            }

            return 'preparing';
        case 'ready':
            return collected.has(`preorder:${p.id}`) ? 'collected' : 'ready';
    }
}

function fromPreorder(p: Preorder, at: Date): Ticket {
    return {
        kind: 'preorder',
        id: p.id,
        restaurantId: p.restaurantId,
        restaurantName: p.restaurantName,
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

class Activity {
    orders = $state<Order[]>([]);
    preorders = $state<Preorder[]>([]);
    loaded = $state(false);
    error = $state('');
    // Bumped when the user marks something collected, so stages recompute.
    #marks = $state(0);

    tickets = $derived.by(() => {
        void this.#marks;
        const at = clock.now;

        return [...this.orders.map(fromOrder), ...this.preorders.map((p) => fromPreorder(p, at))].sort(
            (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
        );
    });

    active = $derived(
        this.tickets
            .filter((t) => activeStages.includes(t.stage))
            .sort((a, b) => activeStages.indexOf(a.stage) - activeStages.indexOf(b.stage)),
    );

    past = $derived(this.tickets.filter((t) => !activeStages.includes(t.stage)));

    attention = $derived(this.active.filter((t) => t.stage === 'ready' || t.stage === 'awaitingPayment').length);

    #started = false;
    #stops: (() => void)[] = [];
    #known = new Map<string, string>();

    start() {
        if (this.#started) {
            return;
        }

        this.#started = true;
        void this.refresh();
        this.#stops = [
            myOrders.subscribe(() => void this.refresh()),
            myPreorders.subscribe(() => void this.refresh()),
            whenVisible(() => void this.refresh()),
        ];
    }

    stop() {
        this.#stops.forEach((s) => s());
        this.#stops = [];
        this.#started = false;
        this.#known.clear();
        this.orders = [];
        this.preorders = [];
        this.loaded = false;
    }

    async refresh() {
        try {
            const [orders, preorders] = await Promise.all([myOrders.list(), myPreorders.list()]);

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
        const first = this.#known.size === 0 && !this.loaded;

        for (const t of this.tickets) {
            const key = `${t.kind}:${t.id}`;
            const before = this.#known.get(key);

            if (!first && before !== undefined && before !== t.stage) {
                if (t.stage === 'ready') {
                    chime();
                    buzz();
                    toasts.show(`${t.restaurantName}: your food is ready!`, 'success', 5000);
                } else if (t.stage === 'awaitingPayment' || (t.kind === 'preorder' && t.stage === 'preparing' && before === 'requested')) {
                    buzz(80);
                    toasts.show(`${t.restaurantName} accepted your preorder.`, 'success');
                } else if (t.stage === 'turnedDown') {
                    buzz(80);
                    toasts.show(`${t.restaurantName} couldn't take your preorder.`, 'error');
                }
            }

            this.#known.set(key, t.stage);
        }
    }

    find(kind: string, id: string): Ticket | null {
        return this.tickets.find((t) => t.kind === kind && t.id === id) ?? null;
    }

    markCollected(t: Ticket) {
        collected.mark(`${t.kind}:${t.id}`);
        this.#marks++;
    }

    undoCollected(t: Ticket) {
        collected.unmark(`${t.kind}:${t.id}`);
        this.#marks++;
    }

    collectedAt(t: Ticket): number | null {
        return collected.at(`${t.kind}:${t.id}`);
    }

    // Most-ordered dishes across everything this student has ordered.
    favourites = $derived.by(() => {
        const counts = new Map<string, { restaurantId: string; restaurantName: string; itemId: string; name: string; price: number; times: number }>();

        for (const t of this.tickets) {
            if (t.stage === 'turnedDown' || t.stage === 'missed') {
                continue;
            }

            for (const line of t.lines) {
                if (line.menuItemId === null) {
                    continue;
                }

                const key = `${t.restaurantId}:${line.menuItemId}`;
                const seen = counts.get(key);

                if (seen) {
                    seen.times += line.quantity;
                } else {
                    counts.set(key, {
                        restaurantId: t.restaurantId,
                        restaurantName: t.restaurantName,
                        itemId: line.menuItemId,
                        name: line.name,
                        price: line.price,
                        times: line.quantity,
                    });
                }
            }
        }

        return [...counts.values()].sort((a, b) => b.times - a.times).slice(0, 8);
    });
}

export const activity = new Activity();
