import { after, type NextRequest } from 'next/server';
import { findActiveSponsor, isBot, isPlacement } from '@/lib/sponsor-tracking';
import { countSponsorEvents, type SponsorEvent } from '@/lib/sponsor-stats';
import { ACTIVE_SPONSORS, SPONSOR_PLACEMENTS } from '@/lib/sponsors';

// One beacon can't name more views than there are sponsor and placement pairs
const MAX_VIEWS = ACTIVE_SPONSORS.length * SPONSOR_PLACEMENTS.length;

// Counts sponsor views, sent with navigator.sendBeacon by components/sponsors/sponsor-views.ts once a sponsor link
// has been half on screen for a second (at most once per sponsor and placement per visitor a day).
// Body: { views: [{ slug, placement }, …] } for the links that came into view together, or a single { slug, placement }.
// Anything unknown in it rejects the whole beacon. No database read: the count is written in after().
export async function POST(request: NextRequest) {
    let items: unknown[] = [];
    try {
        // sendBeacon posts the JSON as text/plain or a Blob, so read the text rather than trust the content type
        const body = JSON.parse(await request.text());
        items = Array.isArray(body?.views) ? body.views : [body];
    } catch { /* bad body: nothing to count */ }

    const events: SponsorEvent[] = [];
    for (const item of items.slice(0, MAX_VIEWS + 1)) {
        const { slug, placement } = (item ?? {}) as { slug?: unknown; placement?: unknown };
        const sponsor = findActiveSponsor(slug);
        if (!sponsor || !isPlacement(placement)) return new Response(null, { status: 400 });
        events.push({ sponsor: sponsor.slug, placement, kind: 'view' });
    }
    if (events.length === 0 || events.length > MAX_VIEWS) return new Response(null, { status: 400 });

    if (!isBot(request.headers.get('user-agent'))) after(() => countSponsorEvents(events));
    return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
}
