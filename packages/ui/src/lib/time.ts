// The database runs on Asia/Kolkata, which has no daylight saving, so a fixed
// offset is exact. Phone time zones are deliberately ignored.
const offsetMinutes = 330;
const minuteMs = 60_000;

let skewMs = 0;

export async function syncClock(): Promise<void> {
    const base = import.meta.env.VITE_SUPABASE_URL;
    const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

    try {
        const sent = Date.now();
        const response = await fetch(`${base}/auth/v1/health`, {
            headers: { apikey: key },
            cache: 'no-store',
        });
        const date = response.headers.get('date');

        if (date !== null) {
            const received = Date.now();
            skewMs = Date.parse(date) - (sent + received) / 2;
        }
    } catch {
        skewMs = 0;
    }
}

export function now(): Date {
    return new Date(Date.now() + skewMs);
}

export type Wall = {
    year: number;
    month: number;
    day: number;
    minutes: number;
    dayKey: string;
};

export function wall(at: Date | string): Wall {
    const instant = typeof at === 'string' ? new Date(at) : at;
    const shifted = new Date(instant.getTime() + offsetMinutes * minuteMs);
    const year = shifted.getUTCFullYear();
    const month = shifted.getUTCMonth();
    const day = shifted.getUTCDate();

    return {
        year,
        month,
        day,
        minutes: shifted.getUTCHours() * 60 + shifted.getUTCMinutes(),
        dayKey: `${year}-${month}-${day}`,
    };
}

export function fromWall(year: number, month: number, day: number, minutes: number): Date {
    return new Date(Date.UTC(year, month, day, 0, minutes) - offsetMinutes * minuteMs);
}

export function minutesOf(clock: string): number {
    const [h, m] = clock.split(':').map(Number);

    return h * 60 + m;
}

export function clockLabel(minutes: number): string {
    const normal = ((minutes % 1440) + 1440) % 1440;
    const h = Math.floor(normal / 60);
    const m = normal % 60;

    return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}

export function hoursLabel(opensAt: string | null, closesAt: string | null): string {
    if (opensAt === null || closesAt === null) {
        return 'Hours not set';
    }

    if (opensAt === closesAt) {
        return 'Open all day';
    }

    return `${clockLabel(minutesOf(opensAt))} – ${clockLabel(minutesOf(closesAt))}`;
}

export type Hours = {
    opensAt: string | null;
    closesAt: string | null;
    status: 'normal' | 'closedManually';
};

export type OpenState =
    | { kind: 'open'; closes: number | null }
    | { kind: 'closed'; opens: number; tomorrow: boolean }
    | { kind: 'paused' }
    | { kind: 'unknown' };

function inside(minutes: number, opens: number, closes: number): boolean {
    if (opens === closes) {
        return true;
    }

    return closes > opens
        ? minutes >= opens && minutes < closes
        : minutes >= opens || minutes < closes;
}

export function withinHours(hours: Hours, at: Date): boolean {
    if (hours.opensAt === null || hours.closesAt === null) {
        return true;
    }

    return inside(wall(at).minutes, minutesOf(hours.opensAt), minutesOf(hours.closesAt));
}

export function openState(hours: Hours, at: Date = now()): OpenState {
    if (hours.status === 'closedManually') {
        return { kind: 'paused' };
    }

    if (hours.opensAt === null || hours.closesAt === null) {
        return { kind: 'unknown' };
    }

    const opens = minutesOf(hours.opensAt);
    const closes = minutesOf(hours.closesAt);
    const t = wall(at).minutes;

    if (inside(t, opens, closes)) {
        return { kind: 'open', closes: opens === closes ? null : closes };
    }

    return { kind: 'closed', opens, tomorrow: t >= opens };
}

export function canOrderNow(hours: Hours, at: Date = now()): boolean {
    const state = openState(hours, at);

    return state.kind === 'open' || state.kind === 'unknown';
}

export function openLabel(state: OpenState): string {
    switch (state.kind) {
        case 'open':
            return state.closes === null ? 'Open now' : `Open · closes ${clockLabel(state.closes)}`;
        case 'closed':
            return `Opens ${state.tomorrow ? 'tomorrow ' : ''}${clockLabel(state.opens)}`;
        case 'paused':
            return 'Paused for now';
        case 'unknown':
            return 'Hours not set';
    }
}

const slotMinutes = 15;
const leadMinutes = 20;

export function scheduleSlots(hours: Hours, from: Date = now()): Date[] {
    const step = slotMinutes * minuteMs;
    const first = Math.ceil((from.getTime() + leadMinutes * minuteMs) / step) * step;
    const last = from.getTime() + 24 * 60 * minuteMs - 5 * minuteMs;
    const slots: Date[] = [];

    for (let t = first; t <= last; t += step) {
        const at = new Date(t);

        if (withinHours(hours, at)) {
            slots.push(at);
        }
    }

    return slots;
}

export function dayLabel(at: Date | string, ref: Date = now()): string {
    const target = wall(at);
    const today = wall(ref);

    if (target.dayKey === today.dayKey) {
        return 'Today';
    }

    const tomorrow = wall(new Date(ref.getTime() + 1440 * minuteMs));

    if (target.dayKey === tomorrow.dayKey) {
        return 'Tomorrow';
    }

    const yesterday = wall(new Date(ref.getTime() - 1440 * minuteMs));

    if (target.dayKey === yesterday.dayKey) {
        return 'Yesterday';
    }

    return new Date(Date.UTC(target.year, target.month, target.day)).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        timeZone: 'UTC',
    });
}

export function timeLabel(at: Date | string): string {
    return clockLabel(wall(at).minutes);
}

export function whenLabel(at: Date | string, ref: Date = now()): string {
    return `${dayLabel(at, ref)}, ${timeLabel(at)}`;
}

// "today at 11:00 AM", "tomorrow at 9:15 AM", "21 Nov at 1:00 PM": for sentences.
export function atPhrase(at: Date | string, ref: Date = now()): string {
    const day = dayLabel(at, ref);
    const lead = day === 'Today' || day === 'Tomorrow' || day === 'Yesterday' ? day.toLowerCase() : day;

    return `${lead} at ${timeLabel(at)}`;
}

export function minutesBetween(from: Date | string, to: Date | string): number {
    const a = typeof from === 'string' ? Date.parse(from) : from.getTime();
    const b = typeof to === 'string' ? Date.parse(to) : to.getTime();

    return Math.round((b - a) / minuteMs);
}

export function agoLabel(at: Date | string, ref: Date = now()): string {
    const minutes = minutesBetween(at, ref);

    if (minutes < 1) {
        return 'just now';
    }

    if (minutes < 60) {
        return `${minutes} min ago`;
    }

    const hours = Math.floor(minutes / 60);

    return hours < 24 ? `${hours} h ago` : dayLabel(at, ref);
}

export function inLabel(at: Date | string, ref: Date = now()): string {
    const minutes = minutesBetween(ref, at);

    if (minutes <= 0) {
        return minutes > -1 ? 'now' : `${-minutes} min late`;
    }

    if (minutes < 60) {
        return `in ${minutes} min`;
    }

    const h = Math.floor(minutes / 60);
    const m = minutes % 60;

    return m === 0 ? `in ${h} h` : `in ${h} h ${m} min`;
}
