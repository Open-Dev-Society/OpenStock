// The popup shows one sponsor per showing, in turn. The stored value is the index shown last; anything that
// isn't a valid index (nothing stored, a hand-edited or stale value) starts again from the first sponsor.
export function nextSponsorIndex(stored: string | null | undefined, count: number): number {
    if (count <= 0) return 0;
    const last = Number(stored);
    if (!stored || !Number.isInteger(last) || last < 0) return 0;
    return (last + 1) % count;
}

const SETTLE_MS = 8000;
const PAUSE_MS = 1500;

// The popup waits until the page has settled, then for a pause in what the visitor is doing, so it never covers what
// they just came to see. `busy`: the tab is hidden, they are in a field, or something else is open on top.
export const popupMayShow = (now: number, opened: number, lastInput: number, busy: boolean): boolean =>
    !busy && now - opened >= SETTLE_MS && now - lastInput >= PAUSE_MS;
