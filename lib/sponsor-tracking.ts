// Pure checks for sponsor click and view counting: no database here, so they're cheap and tested on their own.
// The write lives in lib/sponsor-stats.ts.
import { ACTIVE_SPONSORS, SPONSOR_PLACEMENTS, type Sponsor, type SponsorPlacement } from '@/lib/sponsors';

export type CountedPlacement = SponsorPlacement | 'unknown';

// Only sponsors running now get a /go link; anything else (a typo, an old link) has nothing to count
export const findActiveSponsor = (slug: unknown): Sponsor | undefined =>
    typeof slug === 'string' ? ACTIVE_SPONSORS.find((sponsor) => sponsor.slug === slug) : undefined;

export const isPlacement = (value: unknown): value is SponsorPlacement => SPONSOR_PLACEMENTS.includes(value as SponsorPlacement);

// A placement we don't know is still a real click, filed under 'unknown' rather than dropped
export const placementOf = (value: unknown): CountedPlacement => (isPlacement(value) ? value : 'unknown');

// Crawlers, link unfurlers (Slack, Discord, WhatsApp, Telegram…), uptime checks and scripts. A missing user agent
// counts as a bot too: every browser sends one. ponytail: a name list, so a disguised bot still counts.
const BOT_PATTERN = /bot|crawl|spider|slurp|preview|curl|wget|python|httpie|http-client|httpclient|okhttp|axios|node-fetch|undici|go-http|java\/|libwww|headless|lighthouse|pingdom|uptime|monitor|facebookexternalhit|embedly|whatsapp|skypeuripreview|vkshare|bitlybot|qwantify/i;

export const isBot = (userAgent: string | null | undefined): boolean => !userAgent?.trim() || BOT_PATTERN.test(userAgent);

// The counters are bucketed by UTC day, so a monthly report lines up the same wherever it's run
export const utcDay = (date: Date = new Date()): string => date.toISOString().slice(0, 10);

// A view counts at most once per sponsor and placement per visitor per UTC day. The browser keeps today's
// seen list under one localStorage key; markViewed returns the value to store when this view is new today,
// or null when it was already counted (a list from an earlier day is thrown away).
export const VIEWS_STORAGE_KEY = 'openstock-sponsor-views';

export function markViewed(stored: string | null, slug: string, placement: SponsorPlacement, day: string = utcDay()): string | null {
    let seen: string[] = [];
    try {
        const parsed = JSON.parse(stored ?? 'null');
        if (parsed?.day === day && Array.isArray(parsed.seen)) seen = parsed.seen;
    } catch { /* unreadable: start today's list afresh */ }
    const id = `${slug}:${placement}`;
    if (seen.includes(id)) return null;
    return JSON.stringify({ day, seen: [...seen, id] });
}
