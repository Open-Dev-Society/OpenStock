// One piece of work for everyone who asks at the same moment. On Cloudflare Workers a promise belongs to the request
// that started it: if that visitor leaves, it never settles, and anyone waiting on it would hang for good. So wait for
// someone else's work only briefly, then do it yourself.

export type SharedWork = Map<string, { work: Promise<unknown>; since: number }>;

const PATIENCE_MS = 2_500;
// Older than any fetch here may take, so whoever started it is gone
const ABANDONED_MS = 12_000;

export function shareWork<T>(shared: SharedWork, key: string, run: () => Promise<T>): Promise<T> {
    const other = shared.get(key);
    if (!other || Date.now() - other.since > ABANDONED_MS) {
        const work: Promise<T> = run().finally(() => {
            if (shared.get(key)?.work === work) shared.delete(key);
        });
        shared.set(key, { work, since: Date.now() });
        return work;
    }
    return new Promise<T>((resolve, reject) => {
        const giveUp = setTimeout(() => {
            if (shared.get(key) === other) shared.delete(key);
            shareWork(shared, key, run).then(resolve, reject);
        }, PATIENCE_MS);
        (other.work as Promise<T>).then(resolve, reject).finally(() => clearTimeout(giveUp));
    });
}
