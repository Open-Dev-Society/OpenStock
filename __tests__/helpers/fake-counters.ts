// The rate_limits collection over a Map. It evaluates the few operators countHit's update uses, so a test runs the
// real update and not a copy of its logic.
type Doc = Record<string, unknown>;
type Expr = unknown;

const value = (doc: Doc, expr: Expr): unknown => {
    if (typeof expr === 'string' && expr.startsWith('$')) return doc[expr.slice(1)];
    if (expr === null || typeof expr !== 'object' || expr instanceof Date) return expr;
    const [[op, args]] = Object.entries(expr as Record<string, Expr[]>);
    const of = (i: number) => value(doc, args[i]);
    if (op === '$cond') return of(0) ? of(1) : of(2);
    if (op === '$add') return (of(0) as number) + (of(1) as number);
    if (op === '$gt') return of(0) !== undefined && (of(0) as Date) > (of(1) as Date); // a missing field is the smallest value
    throw new Error(`fake-counters doesn't know ${op}`);
};

export const counters = new Map<string, Doc>();
export const fakeCounters = {
    createIndex: async () => 'expiresAt_1',
    findOneAndUpdate: async ({ _id }: { _id: string }, [{ $set }]: [{ $set: Record<string, Expr> }]) => {
        const before = counters.get(_id) ?? {};
        const after = { _id, ...Object.fromEntries(Object.entries($set).map(([field, expr]) => [field, value(before, expr)])) };
        counters.set(_id, after);
        return after;
    },
};
