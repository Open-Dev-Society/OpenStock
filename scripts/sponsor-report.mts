// Monthly sponsor report: clicks per placement, popup views and the popup click rate, one table per sponsor,
// ready to paste into an email to that sponsor.
//
//   MONGODB_URI=... npx tsx scripts/sponsor-report.mts [YYYY-MM]
//
// Defaults to the last full month (UTC). Reads only the sponsorstats counters written by /go/<slug> and
// /api/sponsor-view.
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

const fmt = (n: number) => n.toLocaleString('en-US');

async function main() {
    const uri = process.env.MONGODB_URI;
    if (!uri) throw new Error('Set MONGODB_URI');
    const { label, from, to } = monthRange(process.argv[2]);

    await mongoose.connect(uri, { bufferCommands: false });
    const db = mongoose.connection.db;
    if (!db) throw new Error('No database connection');
    const rows = await db.collection('sponsorstats').aggregate<Row>([
        { $match: { day: { $gte: from, $lt: to } } },
        { $group: { _id: { sponsor: '$sponsor', placement: '$placement', kind: '$kind' }, count: { $sum: '$count' } } },
    ]).toArray();
    await mongoose.disconnect();

    // Everyone sponsoring now, plus anyone with counts this month who has since left
    const names = new Map([...PREVIOUS_SPONSORS, ...ACTIVE_SPONSORS].map((s) => [s.slug, s.name]));
    const slugs = [...new Set([...ACTIVE_SPONSORS.map((s) => s.slug), ...rows.map((r) => r._id.sponsor)])];
    const order = [...SPONSOR_PLACEMENTS, 'unknown'];

    const lastDay = new Date(Date.parse(`${to}T00:00:00Z`) - 86_400_000).toISOString().slice(0, 10);
    const out: string[] = [`# OpenStock sponsor report, ${label}`, '', `Counted ${from} to ${lastDay} (UTC). Bots and link previews are not counted.`, ''];
    for (const slug of slugs) {
        const mine = rows.filter((r) => r._id.sponsor === slug);
        const clicks = new Map(mine.filter((r) => r._id.kind === 'click').map((r) => [r._id.placement, r.count]));
        const totalClicks = [...clicks.values()].reduce((a, b) => a + b, 0);
        const popupViews = mine.filter((r) => r._id.kind === 'view' && r._id.placement === 'popup').reduce((a, r) => a + r.count, 0);
        const popupClicks = clicks.get('popup') ?? 0;
        const rate = popupViews > 0 ? `${((popupClicks / popupViews) * 100).toFixed(1)}%` : '—';

        out.push(`## ${names.get(slug) ?? slug}`, '', '| Placement | Clicks |', '|---|---:|');
        const shown = order.filter((p) => clicks.has(p));
        if (shown.length === 0) out.push('| (no clicks this month) | 0 |');
        for (const placement of shown) out.push(`| ${PLACEMENT_LABELS[placement] ?? placement} | ${fmt(clicks.get(placement)!)} |`);
        out.push(
            `| **Total clicks** | **${fmt(totalClicks)}** |`,
            `| Popup views | ${fmt(popupViews)} |`,
            `| Popup click rate | ${rate} |`,
            '',
        );
    }
    console.log(out.join('\n'));
}

main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
});
