import { after, type NextRequest } from 'next/server';
import { findActiveSponsor, isBot } from '@/lib/sponsor-tracking';
import { countSponsorEvent } from '@/lib/sponsor-stats';

// Counts one showing of the sponsor popup, sent with navigator.sendBeacon (at most once per visitor a day).
// Only the popup has views; every other placement is counted by its clicks alone.
export async function POST(request: NextRequest) {
    let body: { slug?: unknown; placement?: unknown } | null = null;
    try {
        // sendBeacon posts the JSON as text/plain or a Blob, so read the text rather than trust the content type
        body = JSON.parse(await request.text());
    } catch {
        body = null;
    }
    const sponsor = findActiveSponsor(body?.slug);
    if (!sponsor || body?.placement !== 'popup') return new Response(null, { status: 400 });

    if (!isBot(request.headers.get('user-agent'))) {
        after(() => countSponsorEvent(sponsor.slug, 'popup', 'view'));
    }
    return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } });
}
