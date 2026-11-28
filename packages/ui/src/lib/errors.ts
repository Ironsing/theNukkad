// Supabase's PostgREST errors are plain objects, not Error instances.
export function message(e: unknown): string {
    if (e instanceof Error) {
        return e.message;
    }

    if (typeof e === 'object' && e !== null && 'message' in e) {
        return String((e as { message: unknown }).message);
    }

    return String(e);
}

export function sentence(text: string): string {
    const trimmed = text.trim();

    if (trimmed === '') {
        return trimmed;
    }

    const capital = trimmed[0].toUpperCase() + trimmed.slice(1);

    return /[.!?]$/.test(capital) ? capital : `${capital}.`;
}

export function friendly(e: unknown): string {
    const text = message(e);

    if (/failed to fetch|networkerror|load failed|network request failed/i.test(text)) {
        return "Can't reach theNukkad right now. Check your internet and try again.";
    }

    return sentence(text);
}
