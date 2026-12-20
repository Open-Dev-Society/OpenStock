import { after, type NextRequest } from 'next/server';
import { findActiveSponsor, isBot, isPlacement } from '@/lib/sponsor-tracking';
import { countSponsorViews, visitorOf } from '@/lib/sponsor-stats';
import { ACTIVE_SPONSORS, SPONSOR_PLACEMENTS, type SponsorPlacement } from '@/lib/sponsors';
import { siteUrl } from '@/lib/seo/site';

// One beacon can't name more views than there are sponsor and placement pairs
const MAX_VIEWS = ACTIVE_SPONSORS.length * SPONSOR_PLACEMENTS.length;

// sendBeacon always sends an Origin. It must be the host that was asked, or the site's public address where a proxy
// changes the Host header. A script can forge it; this only keeps other sites and careless tools out.
function isOurs(request: NextRequest): boolean {
    const origin = request.headers.get('origin');
    if (!origin) return false;
    try {
        const { host } = new URL(origin);
        return host === request.headers.get('host') || host === new URL(siteUrl()).host;
    } catch {
        return false; // "null", or not a URL
    }
}

// Counts sponsor views, sent with navigator.sendBeacon by components/sponsors/sponsor-views.ts once a sponsor link
// has been half on screen for a second (at most once per sponsor and placement per visitor a day).
// Body: { views: [{ slug, placement }, …] } for the links that came into view together, or a single { slug, placement }.
// Anything unknown in it rejects the whole beacon; repeats count once. The count is written in after(), in one write.
export async function POST(request: NextRequest) {
    if (!isOurs(request)) return new Response(null, { status: 403 });

    let items: unknown[] = [];
    try {
        // sendBeacon posts the JSON as text/plain or a Blob, so read the text rather than trust the content type
        const body = JSON.parse(await request.text());
        items = Array.isArray(body?.views) ? body.views : [body];
    } catch { /* bad body: nothing to count */ }
    if (items.length === 0 || items.length > MAX_VIEWS) return new Response(null, { status: 400 });

    const views = new Map<string, { sponsor: string; placement: SponsorPlacement }>();
    for (const item of items) {
        const { slug, placement } = (item ?? {}) as { slug?: unknown; placement?: unknown };
        const sponsor = findActiveSponsor(slug);
        if (!sponsor || !isPlacement(placement)) return new Response(null, { status: 400 });
        views.set(`${sponsor.slug}:${placement}`, { sponsor: sponsor.slug, placement });
    }

    if (!isBot(request.headers.get('user-agent'))) {
        const visitor = visitorOf(request.headers);
        after(() => countSponsorViews([...views.values()], visitor));
    }
    return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
}
