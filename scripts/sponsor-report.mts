// Sponsor report: views, clicks and click rate per placement, one table per sponsor, ready to paste into an
// email to that sponsor.
//
//   MONGODB_URI=... npx tsx scripts/sponsor-report.mts [YYYY-MM] [--sponsor <slug>] [--from YYYY-MM-DD --to YYYY-MM-DD]
//
// Defaults to the last full month (UTC); --from/--to pick any day range instead (both days included, --to defaults
// to today). Reads only the sponsorstats counters written by /go/<slug> (clicks) and /api/sponsor-view (views).
// The GitHub README can't count views, so its rate shows —.
import { parseArgs } from 'node:util';
import mongoose from 'mongoose';
import { ACTIVE_SPONSORS, PREVIOUS_SPONSORS, SPONSOR_PLACEMENTS } from '../lib/sponsors.ts';

type Row = { _id: { sponsor: string; placement: string; kind: 'click' | 'view' }; count: number };

const PLACEMENT_LABELS: Record<string, string> = {
    popup: 'Popup',
    sidebar: 'App sidebar',
    landing: 'Landing page',
    footer: 'Site footer',
    'sponsor-page': 'Sponsor page',
    love: 'Wall of love',
    rail: 'Side rails',
    readme: 'GitHub README',
    unknown: 'Other',
};

function monthRange(arg: string | undefined): { label: string; from: string; to: string } {
    let year: number;
    let month: number; // 1-12
    if (arg) {
        const match = /^(\d{4})-(\d{2})$/.exec(arg);
        if (!match || Number(match[2]) < 1 || Number(match[2]) > 12) throw new Error(`Expected YYYY-MM, got "${arg}"`);
        year = Number(match[1]);
        month = Number(match[2]);
    } else {
        const now = new Date();
        const lastMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1));
        year = lastMonth.getUTCFullYear();
        month = lastMonth.getUTCMonth() + 1;
    }
    const pad = (n: number) => String(n).padStart(2, '0');
    const next = month === 12 ? { y: year + 1, m: 1 } : { y: year, m: month + 1 };
    const label = new Date(Date.UTC(year, month - 1, 1)).toLocaleString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
    // `day` is 'YYYY-MM-DD', so a string range selects the month
    return { label, from: `${year}-${pad(month)}-01`, to: `${next.y}-${pad(next.m)}-01` };
}

const DAY_MS = 86_400_000;
const isoDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);

function parseDay(flag: string, value: string): number {
    const ms = Date.parse(`${value}T00:00:00Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(ms) || isoDay(ms) !== value) throw new Error(`Expected ${flag} YYYY-MM-DD, got "${value}"`);
    return ms;
}

// --from/--to as a half-open string range like monthRange's, so both feed the same $match
function dayRange(fromArg: string, toArg: string | undefined): { label: string; from: string; to: string } {
    const from = parseDay('--from', fromArg);
    const to = toArg !== undefined ? parseDay('--to', toArg) : Date.parse(`${isoDay(Date.now())}T00:00:00Z`);
    if (to < from) throw new Error('--to is before --from');
    return { label: `${isoDay(from)} to ${isoDay(to)}`, from: isoDay(from), to: isoDay(to + DAY_MS) };
}

const fmt = (n: number) => n.toLocaleString('en-US');
const rate = (clicks: number, views: number) => (views > 0 ? `${((clicks / views) * 100).toFixed(1)}%` : '—');

async function main() {
    const { values, positionals } = parseArgs({
        allowPositionals: true,
        options: { sponsor: { type: 'string' }, from: { type: 'string' }, to: { type: 'string' } },
    });
    // Compared with undefined, so an empty value (an unset shell variable) is refused instead of widening the report
    if (values.sponsor === '') throw new Error('--sponsor needs a slug');
    if (values.to !== undefined && values.from === undefined) throw new Error('--to needs --from');
    if (values.from !== undefined && positionals[0]) throw new Error('Give either YYYY-MM or --from/--to, not both');
    const { label, from, to } = values.from !== undefined ? dayRange(values.from, values.to) : monthRange(positionals[0]);

    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error('Set MONGODB_URI');
    await mongoose.connect(uri, { bufferCommands: false });
    const db = mongoose.connection.db;
    if (!db) throw new Error('No database connection');
    const match: Record<string, unknown> = { day: { $gte: from, $lt: to } };
    if (values.sponsor) match.sponsor = values.sponsor;
    const rows = await db.collection('sponsorstats').aggregate<Row>([
        { $match: match },
        { $group: { _id: { sponsor: '$sponsor', placement: '$placement', kind: '$kind' }, count: { $sum: '$count' } } },
    ]).toArray();
    await mongoose.disconnect();

    // Everyone sponsoring now, plus anyone with counts in the range who has since left
    const names = new Map([...PREVIOUS_SPONSORS, ...ACTIVE_SPONSORS].map((s) => [s.slug, s.name]));
    const slugs = values.sponsor
        ? [values.sponsor]
        : [...new Set([...ACTIVE_SPONSORS.map((s) => s.slug), ...rows.map((r) => r._id.sponsor)])];
    if (values.sponsor && !names.has(values.sponsor)) console.error(`Note: "${values.sponsor}" is not in lib/sponsors.ts`);
    // Counters can name a placement this copy of lib/sponsors.ts doesn't have: list it rather than only add it to the total
    const known: string[] = [...SPONSOR_PLACEMENTS, 'unknown'];
    const order = [...new Set([...known, ...rows.map((r) => r._id.placement)])];

    const out: string[] = [`# OpenStock sponsor report, ${label}`, '', `Counted ${from} to ${isoDay(Date.parse(`${to}T00:00:00Z`) - DAY_MS)} (UTC). A view is a sponsor link at least half on screen for a second, once per visitor a day. Bots and link previews are not counted.`, ''];
    for (const slug of slugs) {
        const mine = rows.filter((r) => r._id.sponsor === slug);
        const tally = (kind: Row['_id']['kind']) => new Map(mine.filter((r) => r._id.kind === kind).map((r) => [r._id.placement, r.count]));
        const views = tally('view');
        const clicks = tally('click');
        const sum = (map: Map<string, number>) => [...map.values()].reduce((a, b) => a + b, 0);
        // The total rate only weighs clicks from placements that count views, so README clicks don't inflate it
        const clicksWithViews = [...clicks].filter(([p]) => views.has(p)).reduce((a, [, n]) => a + n, 0);

        out.push(`## ${names.get(slug) ?? slug}`, '', '| Placement | Views | Clicks | Click rate |', '|---|---:|---:|---:|');
        const shown = order.filter((p) => views.has(p) || clicks.has(p));
        if (shown.length === 0) out.push('| (nothing counted in this range) | 0 | 0 | — |');
        for (const placement of shown) {
            const v = views.get(placement) ?? 0;
            const c = clicks.get(placement) ?? 0;
            out.push(`| ${PLACEMENT_LABELS[placement] ?? placement} | ${fmt(v)} | ${fmt(c)} | ${rate(c, v)} |`);
        }
        out.push(`| **Total** | **${fmt(sum(views))}** | **${fmt(sum(clicks))}** | **${rate(clicksWithViews, sum(views))}** |`, '');
    }
    out.push('Total click rate counts only placements with views (the GitHub README shows clicks alone).');
    console.log(out.join('\n'));
}

main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
});
