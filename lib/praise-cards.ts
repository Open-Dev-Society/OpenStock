// Turns lib/praise.ts into what a card shows, with the words of each X post fetched from X, and deals cards into
// the drifting columns and rows.
import type { Praise } from '@/lib/praise';
import lastGood from '@/lib/praise-posts.json';

export const praiseKey = (praise: Praise) => (praise.kind === 'post' ? praise.id : praise.url);

export type PraiseGroup = 'post' | 'article' | 'video';
export type PraiseCardData = {
    key: string;
    group: PraiseGroup;
    href: string;
    onX?: boolean;
    lang?: string;
    title?: string;
    text?: string;
    translation?: string;
    name: string;
    meta: string[]; // handle, source, date: the small line under the name
    avatar?: string;
    thumbnail?: string;
};

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', mdash: '—', ndash: '–', hellip: '…' };
// One pass, so "&amp;lt;" comes out as the "&lt;" its author typed
const decode = (html: string) =>
    html.replace(/&(?:#(\d+)|#x([\da-f]+)|([a-z]+));/gi, (whole, dec, hex, name) =>
        dec ? String.fromCodePoint(Number(dec)) : hex ? String.fromCodePoint(parseInt(hex, 16)) : (ENTITIES[name.toLowerCase()] ?? whole));

// X's oEmbed answer holds the post as a <blockquote>: its words in a <p>, then the author and the date. React prints
// the result as text, so nothing here reaches the page as markup. The links X leaves at the end (the picture, the
// shared page) are dropped: the card itself links to the post.
export type XPost = { url: string; name: string; handle: string; text: string; date?: string };
export function parseXPost(oembed: { html?: unknown; url?: unknown; author_name?: unknown }): XPost | null {
    const { html, url, author_name: name } = oembed;
    if (typeof html !== 'string' || typeof url !== 'string' || typeof name !== 'string') return null;
    const match = /^https:\/\/(?:x|twitter)\.com\/(\w+)\/status\/\d+$/.exec(url);
    const body = /<p[^>]*>([\s\S]*?)<\/p>/.exec(html)?.[1];
    if (!match || body === undefined) return null;
    const text = decode(body.replace(/(?:\s|<br\s*\/?>)*(?:<a\b[^>]*>(?:https?:\/\/t\.co|pic\.(?:twitter|x)\.com)[^<]*<\/a>\s*)+$/i, '').replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '')).trim();
    const date = />([A-Z][a-z]+ \d{1,2}, \d{4})<\/a>\s*<\/blockquote>/.exec(html)?.[1];
    return text ? { url, name, handle: match[1], text, date } : null;
}

// X's public oEmbed endpoint, read once a day. (The older endpoint embeds use has answered 403 since December 2026.)
// A deleted post is a 404 and drops off the wall. When X fails in any other way the last good copy stands in: after
// adding a post, refresh lib/praise-posts.json with `npx tsx scripts/praise-posts.mts`.
export async function fetchXPost(id: string): Promise<XPost | null> {
    try {
        const response = await fetch(`https://publish.x.com/oembed?url=https://x.com/i/status/${id}&omit_script=true&dnt=true`, {
            headers: { 'user-agent': 'OpenStock' }, // Workers' fetch sends none
            signal: AbortSignal.timeout(8000),
            next: { revalidate: 86400 },
        });
        if (response.status === 404) return null;
        const post = response.ok ? parseXPost(await response.json()) : null;
        if (!post) throw new Error(`X answered ${response.status}`);
        return post;
    } catch (error) {
        console.warn(`Praise: the saved copy of post ${id} is shown:`, error instanceof Error ? error.message : error);
        return (lastGood as Record<string, XPost>)[id] ?? null;
    }
}

// Where people talk rather than write articles: their quotes are filed with the posts
const SOCIAL = new Set(['GitHub', 'Threads', 'Reddit', 'Hacker News', 'Mastodon', 'Bluesky', 'LinkedIn']);

const all = (...parts: (string | false | undefined)[]) => parts.filter((part) => typeof part === 'string');

async function toCard(praise: Praise): Promise<PraiseCardData | null> {
    const { lang, translation } = praise;
    const common = { key: praiseKey(praise), lang, translation };
    switch (praise.kind) {
        case 'post': {
            const post = await fetchXPost(praise.id);
            return post && { ...common, group: 'post', onX: true, href: post.url, text: post.text, name: post.name, meta: all(`@${post.handle}`, post.date?.replace(/^([A-Z][a-z]{2})[a-z]*/, '$1')) };
        }
        case 'quote':
            return {
                ...common, group: SOCIAL.has(praise.source) ? 'post' : 'article', href: praise.url, text: praise.quote, avatar: praise.avatar,
                name: praise.author ?? praise.handle ?? praise.source,
                // Never the same word twice: a handle only when it isn't the name already
                meta: all(!!praise.author && !!praise.handle && praise.handle !== praise.author && `@${praise.handle}`, praise.author || praise.handle ? praise.source : 'Article'),
            };
        case 'article':
            return { ...common, group: 'article', href: praise.url, title: praise.title, name: praise.author ?? praise.source, meta: all(praise.author && praise.source, 'Article') };
        case 'video':
            return { ...common, group: 'video', href: praise.url, title: praise.title, thumbnail: praise.thumbnail, name: praise.channel, meta: [new URL(praise.url).hostname.endsWith('bilibili.com') ? 'bilibili' : 'YouTube', 'Video'] };
    }
}

export const praiseCards = async (items: Praise[]) => (await Promise.all(items.map(toCard))).filter((card) => card !== null);

export type Dealt = { card: PraiseCardData; /** already in another track: only there to fill this one */ extra: boolean };

// Deals cards into tracks like a hand of cards, then tops each up to `min` from the others, so one loop is always
// longer than what's on screen and no card meets itself. Tops up from the track furthest away first.
export function dealTracks(cards: PraiseCardData[], tracks: number, min: number): Dealt[][] {
    const hands = Array.from({ length: tracks }, (_, track) => cards.filter((_, i) => i % tracks === track));
    const order = [...Array(tracks).keys()].slice(1).sort((a, b) => Math.abs(a - tracks / 2) - Math.abs(b - tracks / 2));
    return hands.map((hand, track) => {
        const spare = order.flatMap((step) => hands[(track + step) % tracks]);
        return [
            ...hand.map((card) => ({ card, extra: false })),
            ...spare.slice(0, Math.max(0, min - hand.length)).map((card) => ({ card, extra: true })),
        ];
    });
}
