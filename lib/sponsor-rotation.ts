// The popup shows one sponsor per showing, in turn. The stored value is the index shown last; anything that
// isn't a valid index (nothing stored, a hand-edited or stale value) starts again from the first sponsor.
export function nextSponsorIndex(stored: string | null | undefined, count: number): number {
    if (count <= 0) return 0;
    const last = Number(stored);
    if (!stored || !Number.isInteger(last) || last < 0) return 0;
    return (last + 1) % count;
}
