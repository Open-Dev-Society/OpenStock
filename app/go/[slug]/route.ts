import { after, NextResponse, type NextRequest } from 'next/server';
import { findActiveSponsor, isBot, placementOf } from '@/lib/sponsor-tracking';
import { countSponsorClick, visitorOf } from '@/lib/sponsor-stats';

// Every outbound sponsor link lands here, counts the click and sends the visitor on. No database read on the way:
// the sponsor list is in code, and the count is written in after(), once the redirect has gone out.
const redirect = (location: string | URL) => {
    const response = NextResponse.redirect(location, 302);
    response.headers.set('Cache-Control', 'no-store');
    return response;
};

export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
    const sponsor = findActiveSponsor((await params).slug);
    if (!sponsor) return redirect(new URL('/sponsor', request.url));

    // HEAD is what link checkers send; crawlers and unfurlers are filtered by user agent
    if (request.method === 'GET' && !isBot(request.headers.get('user-agent'))) {
        // Whatever goes wrong in counting, the visitor gets to the sponsor
        try {
            const placement = placementOf(request.nextUrl.searchParams.get('p'));
            const visitor = visitorOf(request.headers);
            after(() => countSponsorClick(sponsor.slug, placement, visitor));
        } catch (error) {
            console.error(`Sponsor click not counted for ${sponsor.slug}`, error);
        }
    }
    return redirect(sponsor.url);
}
