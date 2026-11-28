function read<T>(key: string, fallback: T): T {
    try {
        const raw = localStorage.getItem(key);

        return raw === null ? fallback : (JSON.parse(raw) as T);
    } catch {
        return fallback;
    }
}

function write(key: string, value: unknown) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch {
        // Private mode or a full quota: the value still lives for this session.
    }
}

export class Persisted<T> {
    #key: string;
    #value: T = $state() as T;

    constructor(key: string, fallback: T) {
        this.#key = key;
        this.#value = read(key, fallback);
    }

    get value(): T {
        return this.#value;
    }

    set value(next: T) {
        this.#value = next;
        write(this.#key, next);
    }
}

const monthMs = 30 * 24 * 60 * 60 * 1000;

// Ids marked on this device only (collected, handed over), with when.
export class MarkedSet {
    #store: Persisted<Record<string, number>>;

    constructor(key: string) {
        this.#store = new Persisted<Record<string, number>>(key, {});

        const cutoff = Date.now() - monthMs;
        const kept = Object.fromEntries(
            Object.entries(this.#store.value).filter(([, at]) => at > cutoff),
        );

        this.#store.value = kept;
    }

    has(id: string): boolean {
        return id in this.#store.value;
    }

    at(id: string): number | null {
        return this.#store.value[id] ?? null;
    }

    mark(id: string) {
        this.#store.value = { ...this.#store.value, [id]: Date.now() };
    }

    unmark(id: string) {
        const { [id]: _, ...rest } = this.#store.value;

        this.#store.value = rest;
    }
}
