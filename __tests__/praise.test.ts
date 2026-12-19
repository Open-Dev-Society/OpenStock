import { afterEach, describe, expect, it, vi } from 'vitest';
import { FEATURED, PRAISE } from '@/lib/praise';
import { dealTracks, fetchXPost, parseXPost, praiseKey, type PraiseCardData } from '@/lib/praise-cards';
import lastGood from '@/lib/praise-posts.json';

describe('lib/praise.ts', () => {
    it('lists each thing once, with https links and real dates', () => {
        const keys = PRAISE.map(praiseKey);
        expect(new Set(keys).size).toBe(keys.length);
        for (const praise of PRAISE) {
            if (praise.kind === 'post') expect(praise.id).toMatch(/^\d{15,20}$/);
            else expect(praise.url).toMatch(/^https:\/\//);
            if (praise.checked) expect(new Date(praise.checked).toISOString().slice(0, 10)).toBe(praise.checked);
        }
    });

    it('quotes at most 25 words of English', () => {
        for (const praise of PRAISE) {
            if (praise.kind === 'quote' && praise.lang === 'en') expect(praise.quote.split(/\s+/).length, praise.url).toBeLessThanOrEqual(25);
        }
    });

    it('translates everything that is not in English', () => {
        for (const praise of PRAISE) if (praise.lang !== 'en') expect(praise.translation, praiseKey(praise)).toBeTruthy();
    });

    it('features only what is on the wall, enough for two rows', () => {
        for (const praise of FEATURED) expect(PRAISE).toContain(praise);
        expect(FEATURED.length).toBeGreaterThanOrEqual(6);
    });

    it('keeps a saved copy of every post', () => {
        expect(Object.keys(lastGood).sort()).toEqual(PRAISE.flatMap((praise) => (praise.kind === 'post' ? [praise.id] : [])).sort());
    });
});

describe('a post from X', () => {
    const url = 'https://x.com/someone/status/123';
    const oembed = (words: string) => ({
        url, author_name: 'Some One',
        html: `<blockquote class="twitter-tweet"><p lang="en" dir="ltr">${words}</p>&mdash; Some One (@someone) <a href="${url}?ref_src=x">April 23, 2026</a></blockquote>\n\n`,
    });

    it('keeps the words, line breaks and author as X returns them', () => {
        expect(parseXPost(oembed('It&#39;s free.<br><br>&amp;lt; A &amp; B by <a href="https://x.com/ods">@ods</a>… <a href="https://t.co/a">https://t.co/a</a> <a href="https://t.co/b">pic.twitter.com/b</a>')))
            .toEqual({ url, name: 'Some One', handle: 'someone', date: 'April 23, 2026', text: "It's free.\n\n&lt; A & B by @ods…" });
    });

    it('keeps a link in the middle of the words', () => {
        expect(parseXPost(oembed('See <a href="https://t.co/a">https://t.co/a</a> for more'))?.text).toBe('See https://t.co/a for more');
    });

    it('refuses anything else', () => {
        expect(parseXPost({})).toBeNull();
        expect(parseXPost({ ...oembed('hi'), url: 'javascript:alert(1)' })).toBeNull();
        expect(parseXPost(oembed('<a href="https://t.co/b">pic.twitter.com/b</a>'))).toBeNull();
    });
});

describe('when X does not answer', () => {
    afterEach(() => vi.restoreAllMocks());
    const id = Object.keys(lastGood)[0];
    const answer = (response: () => Promise<Response>) => vi.spyOn(globalThis, 'fetch').mockImplementation(response);

    it('shows the saved copy', async () => {
        vi.spyOn(console, 'warn').mockImplementation(() => {});
        for (const response of [async () => new Response('', { status: 403 }), async () => new Response('<html>'), async () => { throw new Error('timeout'); }]) {
            answer(response);
            expect(await fetchXPost(id)).toEqual((lastGood as Record<string, unknown>)[id]);
        }
    });

    it('drops a deleted post', async () => {
        answer(async () => new Response('', { status: 404 }));
        expect(await fetchXPost(id)).toBeNull();
    });
});

describe('dealTracks', () => {
    const cards = (n: number) => Array.from({ length: n }, (_, i) => ({ key: String(i) }) as PraiseCardData);

    it('shows every card once, fills short tracks, and never repeats a card in a track', () => {
        for (let n = 16; n <= 100; n++) {
            const tracks = dealTracks(cards(n), 4, 8);
            const own = tracks.flat().filter((each) => !each.extra).map((each) => each.card.key);
            expect(own.sort()).toEqual(cards(n).map((card) => card.key).sort());
            for (const track of tracks) {
                expect(track.length).toBeGreaterThanOrEqual(8);
                expect(new Set(track.map((each) => each.card.key)).size).toBe(track.length);
            }
        }
    });

    it('tops up with what it has when there is too little', () => {
        expect(dealTracks(cards(5), 2, 8).map((track) => track.length)).toEqual([5, 5]);
        expect(dealTracks([], 4, 8)).toEqual([[], [], [], []]);
    });
});
