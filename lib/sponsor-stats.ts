import { createHmac, randomBytes } from 'node:crypto';
import type { Connection } from 'mongoose';
import { withDatabase } from '@/database/mongoose';
import { sponsorStatModel } from '@/database/models/sponsor-stat.model';
import { countHit, ipOf } from '@/lib/rate-limit';
import { utcDay, type CountedPlacement } from '@/lib/sponsor-tracking';

export type SponsorEvent = { sponsor: string; placement: CountedPlacement; kind: 'click' | 'view' };

const HOUR = 60 * 60;
const DAY = 24 * HOUR;

// A sponsor gets about 10 to 20 real clicks a day. Past these a script is clicking (over 1,000 in two days in December
// 2026, from 33 countries): the visitor still gets there, the click isn't counted. The day's limit is for a script
// slow enough to stay under the hour's.
export const CLICKS_PER_HOUR = 30;
export const CLICKS_PER_DAY = 100;
// One browser sends each sponsor and placement once a day, about 40 views if it opens every page. This leaves room for
// people who share an address and a browser version.
export const VIEWS_PER_HOUR = 200;

const salt = process.env.BETTER_AUTH_SECRET || process.env.AUTH_SECRET || randomBytes(32).toString('hex');

/**
 * Who a request is from, as a salted hash of its address and browser: enough to tell a repeat, not to tell who. It
 * changes every day, and is kept only as the key of an hour's counter, which the database deletes when the hour is
 * over. Null when the request names no address, where a hash would lump everyone together.
 */
export function visitorOf(headers: Headers): string | null {
    const ip = ipOf(headers);
    return ip && createHmac('sha256', salt).update(`${utcDay()}|${ip}|${headers.get('user-agent')}`).digest('base64url');
}

// Adds one to today's counter for each event, in one write.
async function add(connection: Connection, events: SponsorEvent[]) {
    const day = utcDay();
    const SponsorStat = sponsorStatModel({ connection });
    const write = (batch: SponsorEvent[]) =>
        SponsorStat.bulkWrite(
            batch.map((event) => ({ updateOne: { filter: { ...event, day }, update: { $inc: { count: 1 } }, upsert: true } })),
            { ordered: false },
        );
    try {
        await write(events);
    } catch (error) {
        // Two first-of-the-day events can both try to insert; the loser goes again as a plain $inc. The rest were written.
        const failed = [(error as { writeErrors?: unknown }).writeErrors ?? []].flat() as { index: number; code: number }[];
        if (failed.length === 0 || failed.some(({ code }) => code !== 11000)) throw error;
        await write(failed.map(({ index }) => events[index]));
    }
}

// Both run inside after(), once the response has gone, so they never slow a redirect; a failure is logged and dropped,
// because a lost count must never break a sponsor link.
const quietly = async (what: string, work: (connection: Connection) => Promise<void>) => {
    try {
        await withDatabase(({ connection }) => work(connection));
    } catch (error) {
        console.error(`Sponsor ${what} not counted`, error);
    }
};

export const countSponsorViews = (views: { sponsor: string; placement: CountedPlacement }[], visitor: string | null) =>
    quietly('views', async (connection) => {
        if (visitor && (await countHit(`sponsor-views:${visitor}`, HOUR, views.length, connection)) > VIEWS_PER_HOUR) return;
        await add(connection, views.map((view) => ({ ...view, kind: 'view' })));
    });

/** One click per visitor, sponsor and placement an hour, and no more than a sponsor can plausibly get. */
export const countSponsorClick = (sponsor: string, placement: CountedPlacement, visitor: string | null) =>
    quietly(`click for ${sponsor}`, async (connection) => {
        if (visitor && (await countHit(`sponsor-click:${sponsor}:${placement}:${visitor}`, HOUR, 1, connection)) > 1) return;
        for (const [window, seconds, max] of [['hour', HOUR, CLICKS_PER_HOUR], ['day', DAY, CLICKS_PER_DAY]] as const) {
            const clicks = await countHit(`sponsor-clicks:${sponsor}:${window}`, seconds, 1, connection);
            if (clicks === max + 1) console.warn(`Sponsor ${sponsor}: over ${max} clicks in a${window === 'hour' ? 'n' : ''} ${window}. Not counting more until it is over.`);
            if (clicks > max) return;
        }
        await add(connection, [{ sponsor, placement, kind: 'click' }]);
    });
