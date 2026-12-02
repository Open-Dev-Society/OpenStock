// Pure checks for sponsor click and view counting: no database here, so they're cheap and tested on their own.
// The write lives in lib/sponsor-stats.ts.
import { ACTIVE_SPONSORS, SPONSOR_PLACEMENTS, type Sponsor, type SponsorPlacement } from '@/lib/sponsors';

export type CountedPlacement = SponsorPlacement | 'unknown';

// Only sponsors running now get a /go link; anything else (a typo, an old link) has nothing to count
export const findActiveSponsor = (slug: unknown): Sponsor | undefined =>
    typeof slug === 'string' ? ACTIVE_SPONSORS.find((sponsor) => sponsor.slug === slug) : undefined;

// A placement we don't know is still a real click, filed under 'unknown' rather than dropped
export const placementOf = (value: unknown): CountedPlacement =>
    SPONSOR_PLACEMENTS.includes(value as SponsorPlacement) ? (value as SponsorPlacement) : 'unknown';

// Crawlers, link unfurlers (Slack, Discord, WhatsApp, Telegram…), uptime checks and scripts. A missing user agent
// counts as a bot too: every browser sends one. ponytail: a name list, so a disguised bot still counts.
const BOT_PATTERN = /bot|crawl|spider|slurp|preview|curl|wget|python|httpie|http-client|httpclient|okhttp|axios|node-fetch|undici|go-http|java\/|libwww|headless|lighthouse|pingdom|uptime|monitor|facebookexternalhit|embedly|whatsapp|skypeuripreview|vkshare|bitlybot|qwantify/i;

export const isBot = (userAgent: string | null | undefined): boolean => !userAgent?.trim() || BOT_PATTERN.test(userAgent);

// The counters are bucketed by UTC day, so a monthly report lines up the same wherever it's run
export const utcDay = (date: Date = new Date()): string => date.toISOString().slice(0, 10);
