let next = 0;

// SVG filter and path ids are document-global, so each drawing needs its own.
export function uid(prefix: string): string {
    next += 1;
    return `${prefix}-${next}`;
}
