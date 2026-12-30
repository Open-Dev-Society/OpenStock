import { beforeEach, describe, expect, it, vi } from 'vitest';
import { counters, fakeCounters } from './helpers/fake-counters';
import { NextRequest } from 'next/server';
import { findActiveSponsor, isBot, markViewed, placementOf, utcDay } from '@/lib/sponsor-tracking';
import { ACTIVE_SPONSORS, PREVIOUS_SPONSORS, SPONSOR_PLACEMENTS } from '@/lib/sponsors';

// after() runs its callback once the response is sent; here it is collected so a test can run it or see it skipped
const deferred: (() => unknown)[] = [];
vi.mock('next/server', async (importOriginal) => ({
    ...(await importOriginal<typeof import('next/server')>()),
    after: (task: () => unknown) => { deferred.push(task); },
}));

const countSponsorClick = vi.fn();
const countSponsorViews = vi.fn();
vi.mock('@/lib/sponsor-stats', async (importOriginal) => ({
    ...(await importOriginal<typeof import('@/lib/sponsor-stats')>()),
    countSponsorClick: (...args: unknown[]) => countSponsorClick(...args),
    countSponsorViews: (...args: unknown[]) => countSponsorViews(...args),
}));

const bulkWrite = vi.fn();
const withDatabase = vi.fn(async (work: (db: object) => unknown) => work({ connection: { db: { collection: () => fakeCounters } } }));
vi.mock('@/database/mongoose', () => ({ withDatabase: (work: (db: object) => unknown) => withDatabase(work), isWorkersRuntime: () => false }));
vi.mock('@/database/models/sponsor-stat.model', () => ({ sponsorStatModel: () => ({ bulkWrite: (...args: unknown[]) => bulkWrite(...args) }) }));

import { GET } from '@/app/go/[slug]/route';
import { POST } from '@/app/api/sponsor-view/route';

const CHROME = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const byteful = ACTIVE_SPONSORS.find((s) => s.slug === 'byteful')!;

describe('sponsor and placement checks', () => {
    it('finds only sponsors running now', () => {
        expect(findActiveSponsor('byteful')?.url).toBe(byteful.url);
        expect(findActiveSponsor(PREVIOUS_SPONSORS[0].slug)).toBeUndefined();
        for (const slug of ['', 'BYTEFUL', '../byteful', null, 42, undefined]) expect(findActiveSponsor(slug)).toBeUndefined();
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

const IP = '203.0.113.10';
const go = (path: string, ua: string | null = CHROME, method = 'GET', ip = IP) => {
    const headers: Record<string, string> = { 'x-forwarded-for': ip, ...(ua && { 'user-agent': ua }) };
    const slug = new URL(path, 'http://localhost').pathname.split('/')[2];
    return GET(new NextRequest(`http://localhost${path}`, { headers, method }), { params: Promise.resolve({ slug }) });
};

describe('/go/<slug>', () => {
    beforeEach(() => {
        deferred.length = 0;
        countSponsorClick.mockReset();
    });

    it('sends the visitor to the sponsor at once and counts the click afterwards', async () => {
        const response = await go('/go/byteful?p=footer');
        expect(response.status).toBe(302);
        expect(response.headers.get('location')).toBe(byteful.url);
        expect(response.headers.get('cache-control')).toBe('no-store');
        expect(countSponsorClick).not.toHaveBeenCalled(); // nothing on the redirect path
        await Promise.all(deferred.map((task) => task()));
        expect(countSponsorClick).toHaveBeenCalledWith('byteful', 'footer', expect.any(String));
    });

    it('counts a missing or made-up placement as unknown', async () => {
        await go('/go/byteful');
        await go('/go/byteful?p=<script>');
        await Promise.all(deferred.map((task) => task()));
        expect(countSponsorClick.mock.calls.map(([, placement]) => placement)).toEqual(['unknown', 'unknown']);
    });

    it('never hands on the address itself', async () => {
        await go('/go/byteful?p=footer');
        await go('/go/byteful?p=footer', CHROME, 'GET', '203.0.113.11');
        await go('/go/byteful?p=footer', CHROME, 'GET', 'junk');
        await Promise.all(deferred.map((task) => task()));
        const [first, second, unknown] = countSponsorClick.mock.calls.map(([, , visitor]) => visitor);
        expect(first).not.toContain(IP);
        expect(first).not.toBe(second);
        expect(unknown).toBeNull();
    });

    it('redirects even when counting breaks', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
        const push = vi.spyOn(deferred, 'push').mockImplementation(() => { throw new Error('after() failed'); });
        const response = await go('/go/byteful?p=footer');
        push.mockRestore();
        expect(response.status).toBe(302);
        expect(response.headers.get('location')).toBe(byteful.url);
    });

    it('redirects bots and link checkers without counting them', async () => {
        expect((await go('/go/byteful?p=footer', 'Slackbot-LinkExpanding 1.0')).status).toBe(302);
        expect((await go('/go/byteful?p=footer', null)).status).toBe(302);
        expect((await go('/go/byteful?p=footer', CHROME, 'HEAD')).status).toBe(302);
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
        countSponsorViews.mockReset();
    });
    const view = (body: string, ua: string = CHROME, origin: string | null = 'http://localhost') =>
        POST(new NextRequest('http://localhost/api/sponsor-view', {
            method: 'POST', body,
            headers: { host: 'localhost', 'x-forwarded-for': IP, 'user-agent': ua, 'content-type': 'text/plain', ...(origin && { origin }) },
        }));
    const one = JSON.stringify({ slug: 'byteful', placement: 'footer' });
    const counted = async () => {
        await Promise.all(deferred.map((task) => task()));
        return countSponsorViews.mock.calls.flatMap(([views]) => views);
    };

    it('counts a view for every placement after answering 204', async () => {
        for (const placement of SPONSOR_PLACEMENTS) {
            const response = await view(JSON.stringify({ slug: 'byteful', placement }));
            expect(response.status, placement).toBe(204);
            expect(response.headers.get('cache-control')).toBe('no-store');
        }
        expect(await counted()).toEqual(SPONSOR_PLACEMENTS.map((placement) => ({ sponsor: 'byteful', placement })));
    });

    it('counts a batch from one beacon together, each sponsor and placement once', async () => {
        const other = ACTIVE_SPONSORS.find((s) => s.slug !== 'byteful')!;
        const views = [{ slug: 'byteful', placement: 'footer' }, { slug: other.slug, placement: 'footer' }, { slug: 'byteful', placement: 'landing' }];
        expect((await view(JSON.stringify({ views: [...views, ...views, views[0]] }))).status).toBe(204);
        expect(await counted()).toEqual(views.map(({ slug, placement }) => ({ sponsor: slug, placement })));
        expect(countSponsorViews).toHaveBeenCalledTimes(1);
    });

    it('makes one view of the largest batch of the same one', async () => {
        const most = ACTIVE_SPONSORS.length * SPONSOR_PLACEMENTS.length;
        expect((await view(JSON.stringify({ views: Array(most).fill({ slug: 'byteful', placement: 'footer' }) }))).status).toBe(204);
        expect(await counted()).toHaveLength(1);
    });

    it('refuses unknown placements and sponsors, bad bodies and oversized batches', async () => {
        const ok = { slug: 'byteful', placement: 'footer' };
        for (const body of [
            JSON.stringify({ slug: 'byteful', placement: 'banner' }),
            JSON.stringify({ slug: 'byteful', placement: 'unknown' }),
            JSON.stringify({ slug: 'byteful' }),
            JSON.stringify({ slug: 'nobody', placement: 'popup' }),
            JSON.stringify({ slug: PREVIOUS_SPONSORS[0].slug, placement: 'footer' }),
            JSON.stringify({ placement: 'popup' }),
            JSON.stringify({ views: [ok, { slug: 'byteful', placement: 'banner' }] }),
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

    it('answers only our own pages', async () => {
        for (const origin of [null, 'null', 'https://example.com', 'http://localhost.example.com', 'http://localhost:81', 'nonsense']) {
            expect((await view(one, CHROME, origin)).status, String(origin)).toBe(403);
        }
        expect(deferred).toHaveLength(0);
        // Behind a proxy that changes Host, the site's public address counts too
        vi.stubEnv('BETTER_AUTH_URL', 'https://openstock.example/');
        expect((await view(one, CHROME, 'https://openstock.example')).status).toBe(204);
        vi.unstubAllEnvs();
    });

    it('does not count a bot', async () => {
        expect((await view(one, 'curl/8.4.0')).status).toBe(204);
        expect(deferred).toHaveLength(0);
    });
});

describe('once a day per sponsor and placement', () => {
    const DAY = '2026-12-18';

    it('counts the first view of the day and remembers it', () => {
        const stored = markViewed(null, 'byteful', 'footer', DAY);
        expect(stored).not.toBeNull();
        expect(markViewed(stored, 'byteful', 'footer', DAY)).toBeNull();
    });

    it('keeps sponsors and placements apart', () => {
        let stored = markViewed(null, 'byteful', 'footer', DAY)!;
        stored = markViewed(stored, 'byteful', 'landing', DAY)!;
        expect(stored).not.toBeNull();
        stored = markViewed(stored, 'orbit', 'footer', DAY)!;
        expect(stored).not.toBeNull();
        for (const [slug, placement] of [['byteful', 'footer'], ['byteful', 'landing'], ['orbit', 'footer']] as const) {
            expect(markViewed(stored, slug, placement, DAY), `${slug} ${placement}`).toBeNull();
        }
    });

    it('counts again on the next UTC day and drops the old list', () => {
        const today = markViewed(null, 'byteful', 'footer', DAY)!;
        const tomorrow = markViewed(today, 'byteful', 'footer', '2026-12-19');
        expect(tomorrow).not.toBeNull();
        expect(JSON.parse(tomorrow!)).toEqual({ day: '2026-12-19', seen: ['byteful:footer'] });
    });

    it('starts afresh from unreadable storage', () => {
        for (const junk of ['not json', '42', '{"day":"2026-12-18","seen":"byteful:footer"}', '[]']) {
            expect(markViewed(junk, 'byteful', 'footer', DAY), junk).not.toBeNull();
        }
    });
});

describe('what is written', () => {
    const load = () => vi.importActual<typeof import('@/lib/sponsor-stats')>('@/lib/sponsor-stats');
    const written = () => bulkWrite.mock.calls.flatMap(([ops]) => ops.map((op: { updateOne: { filter: object } }) => op.updateOne.filter));
    beforeEach(() => {
        counters.clear();
        bulkWrite.mockReset();
        bulkWrite.mockImplementation(async () => ({}));
        withDatabase.mockClear();
    });

    it('adds one per view to the day’s counters, in one write on one connection', async () => {
        const { countSponsorViews: count } = await load();
        await count([{ sponsor: 'byteful', placement: 'footer' }, { sponsor: 'orbit', placement: 'landing' }], 'visitor');
        expect(withDatabase).toHaveBeenCalledTimes(1);
        expect(bulkWrite.mock.calls).toEqual([[[
            { updateOne: { filter: { sponsor: 'byteful', day: utcDay(), placement: 'footer', kind: 'view' }, update: { $inc: { count: 1 } }, upsert: true } },
            { updateOne: { filter: { sponsor: 'orbit', day: utcDay(), placement: 'landing', kind: 'view' }, update: { $inc: { count: 1 } }, upsert: true } },
        ], { ordered: false }]]);
    });

    it('goes again with only what collided with another first of the day', async () => {
        const { countSponsorViews: count } = await load();
        bulkWrite.mockImplementationOnce(async () => { throw Object.assign(new Error('dup'), { code: 11000, writeErrors: [{ index: 1, code: 11000 }] }); });
        await count([{ sponsor: 'byteful', placement: 'footer' }, { sponsor: 'orbit', placement: 'footer' }], null);
        expect(bulkWrite).toHaveBeenCalledTimes(2);
        expect(bulkWrite.mock.calls[1][0]).toHaveLength(1);
        expect(bulkWrite.mock.calls[1][0][0].updateOne.filter.sponsor).toBe('orbit');
    });

    it('stops counting a client that sends views without end', async () => {
        const { countSponsorViews: count, VIEWS_PER_HOUR } = await load();
        const batch = Array.from({ length: 40 }, () => ({ sponsor: 'byteful', placement: 'footer' as const }));
        for (let i = 0; i < 20; i++) await count(batch, 'script');
        expect(written()).toHaveLength(VIEWS_PER_HOUR);
        await count([batch[0]], 'someone else');
        expect(written()).toHaveLength(VIEWS_PER_HOUR + 1);
    });

    it('counts a visitor’s clicks once an hour for each sponsor and placement', async () => {
        vi.useFakeTimers({ now: new Date('2026-12-20T10:00:00Z') });
        const { countSponsorClick: count } = await load();
        await Promise.all(Array.from({ length: 50 }, () => count('byteful', 'footer', 'a'))); // all at once, too
        expect(written()).toHaveLength(1);
        await count('byteful', 'landing', 'a');
        await count('orbit', 'footer', 'a');
        await count('byteful', 'footer', 'b');
        expect(written()).toHaveLength(4);
        vi.advanceTimersByTime(60 * 60 * 1000);
        await count('byteful', 'footer', 'a');
        expect(written()).toHaveLength(5);
        vi.useRealTimers();
    });

    it('stops counting a burst on one sponsor, says so once, and leaves the others alone', async () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
        const { countSponsorClick: count, CLICKS_PER_HOUR } = await load();
        for (let i = 0; i < 200; i++) await count('byteful', 'footer', `address ${i}`);
        expect(written()).toHaveLength(CLICKS_PER_HOUR);
        expect(warn).toHaveBeenCalledTimes(1);
        await count('orbit', 'footer', 'address 1');
        expect(written()).toHaveLength(CLICKS_PER_HOUR + 1);
        warn.mockRestore();
    });

    it('stops a slow script at the day’s limit', async () => {
        vi.useFakeTimers({ now: new Date('2026-12-20T00:00:00Z') });
        vi.spyOn(console, 'warn').mockImplementation(() => {});
        const { countSponsorClick: count, CLICKS_PER_DAY } = await load();
        for (let i = 0; i < 23 * 20; i++) { // 20 an hour
            await count('byteful', 'footer', `address ${i}`);
            vi.advanceTimersByTime(3 * 60 * 1000);
        }
        expect(written()).toHaveLength(CLICKS_PER_DAY);
        vi.useRealTimers();
    });

    it('never throws: a lost count must not break anything', async () => {
        const { countSponsorClick: click, countSponsorViews: views } = await load();
        vi.spyOn(console, 'error').mockImplementation(() => {});
        bulkWrite.mockImplementation(async () => { throw new Error('db down'); });
        await expect(click('byteful', 'footer', null)).resolves.toBeUndefined();
        await expect(views([{ sponsor: 'byteful', placement: 'footer' }], null)).resolves.toBeUndefined();
        withDatabase.mockImplementationOnce(async () => { throw new Error('no connection'); });
        await expect(click('byteful', 'footer', null)).resolves.toBeUndefined();
    });
});
