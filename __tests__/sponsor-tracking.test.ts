import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { findActiveSponsor, isBot, markViewed, placementOf, utcDay } from '@/lib/sponsor-tracking';
import { ACTIVE_SPONSORS, PREVIOUS_SPONSORS, SPONSOR_PLACEMENTS } from '@/lib/sponsors';

// after() runs its callback once the response is sent; here it is collected so a test can run it or see it skipped
const deferred: (() => unknown)[] = [];
vi.mock('next/server', async (importOriginal) => ({
    ...(await importOriginal<typeof import('next/server')>()),
    after: (task: () => unknown) => { deferred.push(task); },
}));

const countSponsorEvent = vi.fn();
const countSponsorEvents = vi.fn();
vi.mock('@/lib/sponsor-stats', () => ({
    countSponsorEvent: (...args: unknown[]) => countSponsorEvent(...args),
    countSponsorEvents: (...args: unknown[]) => countSponsorEvents(...args),
}));

const updateOne = vi.fn();
vi.mock('@/database/mongoose', () => ({ withDatabase: (work: (db: object) => unknown) => work({}) }));
vi.mock('@/database/models/sponsor-stat.model', () => ({ sponsorStatModel: () => ({ updateOne: (...args: unknown[]) => updateOne(...args) }) }));

import { GET } from '@/app/go/[slug]/route';
import { POST } from '@/app/api/sponsor-view/route';

const CHROME = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const ipstar = ACTIVE_SPONSORS.find((s) => s.slug === 'ipstar')!;

describe('sponsor and placement checks', () => {
    it('finds only sponsors running now', () => {
        expect(findActiveSponsor('ipstar')?.url).toBe(ipstar.url);
        expect(findActiveSponsor(PREVIOUS_SPONSORS[0].slug)).toBeUndefined();
        for (const slug of ['', 'IPSTAR', '../ipstar', null, 42, undefined]) expect(findActiveSponsor(slug)).toBeUndefined();
    });

    it('keeps known placements and files everything else under unknown', () => {
        for (const placement of SPONSOR_PLACEMENTS) expect(placementOf(placement)).toBe(placement);
        for (const placement of ['', 'Footer', 'banner', null, undefined, ['footer']]) expect(placementOf(placement)).toBe('unknown');
    });

    it('counts browsers and skips crawlers, unfurlers and scripts', () => {
        for (const ua of [CHROME, 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:133.0) Gecko/20100101 Firefox/133.0']) {
            expect(isBot(ua), ua).toBe(false);
        }
        for (const ua of ['Googlebot/2.1 (+http://www.google.com/bot.html)', 'Slackbot-LinkExpanding 1.0', 'Discordbot/2.0', 'facebookexternalhit/1.1', 'WhatsApp/2.23.20', 'TelegramBot (like TwitterBot)', 'curl/8.4.0', 'Wget/1.21', 'python-requests/2.31', 'Mozilla/5.0 (compatible; bingbot/2.0)', 'Mozilla/5.0 HeadlessChrome/120', 'Twitterbot/1.0', '', null, undefined]) {
            expect(isBot(ua), String(ua)).toBe(true);
        }
    });

    it('buckets by UTC day', () => {
        expect(utcDay(new Date('2026-12-01T23:30:00-05:00'))).toBe('2026-12-02');
    });
});

const go = (path: string, ua: string | null = CHROME, method = 'GET') => {
    const headers: Record<string, string> = ua ? { 'user-agent': ua } : {};
    const slug = new URL(path, 'http://localhost').pathname.split('/')[2];
    return GET(new NextRequest(`http://localhost${path}`, { headers, method }), { params: Promise.resolve({ slug }) });
};

describe('/go/<slug>', () => {
    beforeEach(() => {
        deferred.length = 0;
        countSponsorEvent.mockReset();
    });

    it('sends the visitor to the sponsor at once and counts the click afterwards', async () => {
        const response = await go('/go/ipstar?p=footer');
        expect(response.status).toBe(302);
        expect(response.headers.get('location')).toBe(ipstar.url);
        expect(response.headers.get('cache-control')).toBe('no-store');
        expect(countSponsorEvent).not.toHaveBeenCalled(); // nothing on the redirect path
        await Promise.all(deferred.map((task) => task()));
        expect(countSponsorEvent).toHaveBeenCalledWith('ipstar', 'footer', 'click');
    });

    it('counts a missing or made-up placement as unknown', async () => {
        await go('/go/ipstar');
        await go('/go/ipstar?p=<script>');
        await Promise.all(deferred.map((task) => task()));
        expect(countSponsorEvent.mock.calls).toEqual([['ipstar', 'unknown', 'click'], ['ipstar', 'unknown', 'click']]);
    });

    it('redirects bots and link checkers without counting them', async () => {
        expect((await go('/go/ipstar?p=footer', 'Slackbot-LinkExpanding 1.0')).status).toBe(302);
        expect((await go('/go/ipstar?p=footer', null)).status).toBe(302);
        expect((await go('/go/ipstar?p=footer', CHROME, 'HEAD')).status).toBe(302);
        expect(deferred).toHaveLength(0);
    });

    it('sends an unknown or past sponsor to the sponsor page, uncounted', async () => {
        for (const path of ['/go/nobody?p=footer', `/go/${PREVIOUS_SPONSORS[0].slug}?p=readme`]) {
            const response = await go(path);
            expect(response.status).toBe(302);
            expect(response.headers.get('location')).toBe('http://localhost/sponsor');
        }
        expect(deferred).toHaveLength(0);
    });
});

describe('/api/sponsor-view', () => {
    beforeEach(() => {
        deferred.length = 0;
        countSponsorEvents.mockReset();
    });
    const view = (body: string, ua: string = CHROME) =>
        POST(new NextRequest('http://localhost/api/sponsor-view', { method: 'POST', body, headers: { 'user-agent': ua, 'content-type': 'text/plain' } }));
    const counted = async () => {
        await Promise.all(deferred.map((task) => task()));
        return countSponsorEvents.mock.calls.flatMap(([events]) => events);
    };

    it('counts a view for every placement after answering 204', async () => {
        for (const placement of SPONSOR_PLACEMENTS) {
            const response = await view(JSON.stringify({ slug: 'ipstar', placement }));
            expect(response.status, placement).toBe(204);
            expect(response.headers.get('cache-control')).toBe('no-store');
        }
        expect(await counted()).toEqual(SPONSOR_PLACEMENTS.map((placement) => ({ sponsor: 'ipstar', placement, kind: 'view' })));
    });

    it('counts a batch of views from one beacon in one write', async () => {
        const other = ACTIVE_SPONSORS.find((s) => s.slug !== 'ipstar')!;
        const views = [{ slug: 'ipstar', placement: 'footer' }, { slug: other.slug, placement: 'footer' }, { slug: 'ipstar', placement: 'landing' }];
        expect((await view(JSON.stringify({ views }))).status).toBe(204);
        await Promise.all(deferred.map((task) => task()));
        expect(countSponsorEvents).toHaveBeenCalledTimes(1);
        expect(countSponsorEvents.mock.calls[0][0]).toEqual(views.map(({ slug, placement }) => ({ sponsor: slug, placement, kind: 'view' })));
    });

    it('refuses unknown placements and sponsors, bad bodies and oversized batches', async () => {
        const ok = { slug: 'ipstar', placement: 'footer' };
        for (const body of [
            JSON.stringify({ slug: 'ipstar', placement: 'banner' }),
            JSON.stringify({ slug: 'ipstar', placement: 'unknown' }),
            JSON.stringify({ slug: 'ipstar' }),
            JSON.stringify({ slug: 'nobody', placement: 'popup' }),
            JSON.stringify({ slug: PREVIOUS_SPONSORS[0].slug, placement: 'footer' }),
            JSON.stringify({ placement: 'popup' }),
            JSON.stringify({ views: [ok, { slug: 'ipstar', placement: 'banner' }] }),
            JSON.stringify({ views: [] }),
            JSON.stringify({ views: [null] }),
            JSON.stringify({ views: Array(ACTIVE_SPONSORS.length * SPONSOR_PLACEMENTS.length + 1).fill(ok) }),
            'null',
            'not json',
            '',
        ]) {
            expect((await view(body)).status, body.slice(0, 80)).toBe(400);
        }
        expect(deferred).toHaveLength(0);
    });

    it('does not count a bot', async () => {
        expect((await view(JSON.stringify({ slug: 'ipstar', placement: 'popup' }), 'curl/8.4.0')).status).toBe(204);
        expect(deferred).toHaveLength(0);
    });
});

describe('once a day per sponsor and placement', () => {
    const DAY = '2026-12-18';

    it('counts the first view of the day and remembers it', () => {
        const stored = markViewed(null, 'ipstar', 'footer', DAY);
        expect(stored).not.toBeNull();
        expect(markViewed(stored, 'ipstar', 'footer', DAY)).toBeNull();
    });

    it('keeps sponsors and placements apart', () => {
        let stored = markViewed(null, 'ipstar', 'footer', DAY)!;
        stored = markViewed(stored, 'ipstar', 'landing', DAY)!;
        expect(stored).not.toBeNull();
        stored = markViewed(stored, 'orbit', 'footer', DAY)!;
        expect(stored).not.toBeNull();
        for (const [slug, placement] of [['ipstar', 'footer'], ['ipstar', 'landing'], ['orbit', 'footer']] as const) {
            expect(markViewed(stored, slug, placement, DAY), `${slug} ${placement}`).toBeNull();
        }
    });

    it('counts again on the next UTC day and drops the old list', () => {
        const today = markViewed(null, 'ipstar', 'footer', DAY)!;
        const tomorrow = markViewed(today, 'ipstar', 'footer', '2026-12-19');
        expect(tomorrow).not.toBeNull();
        expect(JSON.parse(tomorrow!)).toEqual({ day: '2026-12-19', seen: ['ipstar:footer'] });
    });

    it('starts afresh from unreadable storage', () => {
        for (const junk of ['not json', '42', '{"day":"2026-12-18","seen":"ipstar:footer"}', '[]']) {
            expect(markViewed(junk, 'ipstar', 'footer', DAY), junk).not.toBeNull();
        }
    });
});

describe('countSponsorEvent', () => {
    beforeEach(() => {
        updateOne.mockClear();
        updateOne.mockImplementation(async () => ({}));
    });

    const load = async () => (await vi.importActual<typeof import('@/lib/sponsor-stats')>('@/lib/sponsor-stats')).countSponsorEvent;

    it('adds one to the day’s counter with an upsert', async () => {
        const count = await load();
        await count('ipstar', 'footer', 'click');
        expect(updateOne).toHaveBeenCalledWith(
            { sponsor: 'ipstar', day: utcDay(), placement: 'footer', kind: 'click' },
            { $inc: { count: 1 } },
            { upsert: true },
        );
    });

    it('retries once when two first-of-the-day upserts collide', async () => {
        const count = await load();
        updateOne.mockImplementationOnce(async () => { throw Object.assign(new Error('dup'), { code: 11000 }); });
        await count('ipstar', 'footer', 'click');
        expect(updateOne).toHaveBeenCalledTimes(2);
    });

    it('writes a batch of views one counter each', async () => {
        const { countSponsorEvents: countMany } = await vi.importActual<typeof import('@/lib/sponsor-stats')>('@/lib/sponsor-stats');
        await countMany([{ sponsor: 'ipstar', placement: 'footer', kind: 'view' }, { sponsor: 'orbit', placement: 'landing', kind: 'view' }]);
        expect(updateOne.mock.calls.map(([key]) => key)).toEqual([
            { sponsor: 'ipstar', day: utcDay(), placement: 'footer', kind: 'view' },
            { sponsor: 'orbit', day: utcDay(), placement: 'landing', kind: 'view' },
        ]);
    });

    it('never throws: a lost count must not break anything', async () => {
        const count = await load();
        vi.spyOn(console, 'error').mockImplementation(() => {});
        updateOne.mockImplementation(async () => { throw new Error('db down'); });
        await expect(count('ipstar', 'footer', 'click')).resolves.toBeUndefined();
    });
});
