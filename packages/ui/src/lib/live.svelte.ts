import { now } from './time';
import { Persisted } from './storage.svelte';

class Clock {
    now = $state(now());

    constructor() {
        setInterval(() => (this.now = now()), 30_000);
    }

    tick() {
        this.now = now();
    }
}

export const clock = new Clock();

class Connection {
    online = $state(typeof navigator === 'undefined' ? true : navigator.onLine);

    constructor() {
        addEventListener('online', () => (this.online = true));
        addEventListener('offline', () => (this.online = false));
    }
}

export const connection = new Connection();

export type ThemeChoice = 'system' | 'light' | 'dark';

class Theme {
    #choice = new Persisted<ThemeChoice>('nukkad:theme', 'system');
    #media = matchMedia('(prefers-color-scheme: dark)');
    dark = $state(false);

    constructor() {
        this.#media.addEventListener('change', () => this.apply());
        this.apply();
    }

    get choice(): ThemeChoice {
        return this.#choice.value;
    }

    set choice(next: ThemeChoice) {
        this.#choice.value = next;
        this.apply();
    }

    apply() {
        const choice = this.#choice.value;
        this.dark = choice === 'dark' || (choice === 'system' && this.#media.matches);
        document.documentElement.classList.toggle('dark', this.dark);

        const meta = document.querySelector('meta[name="theme-color"]');
        const paper = getComputedStyle(document.documentElement).getPropertyValue('--paper').trim();

        if (meta && paper) {
            meta.setAttribute('content', paper);
        }
    }
}

export const theme = new Theme();

export type ToastTone = 'info' | 'success' | 'error';

export type Toast = { id: number; text: string; tone: ToastTone };

class Toasts {
    items = $state<Toast[]>([]);
    #next = 0;

    show(text: string, tone: ToastTone = 'info', ms = 3200) {
        const id = this.#next++;
        this.items = [...this.items, { id, text, tone }];
        setTimeout(() => this.dismiss(id), ms);
    }

    dismiss(id: number) {
        this.items = this.items.filter((t) => t.id !== id);
    }
}

export const toasts = new Toasts();
