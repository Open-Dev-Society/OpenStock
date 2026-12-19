import { withDatabase } from '@/database/mongoose';
import { sponsorStatModel } from '@/database/models/sponsor-stat.model';
import { utcDay, type CountedPlacement } from '@/lib/sponsor-tracking';

const isDuplicateKey = (error: unknown) => (error as { code?: number })?.code === 11000;

export type SponsorEvent = { sponsor: string; placement: CountedPlacement; kind: 'click' | 'view' };

// Adds one to today's counter for each event, over a single connection (on Workers each withDatabase opens one).
// Called inside after(), once the response has gone, so it never slows a redirect; a failure is logged and
// dropped, because a lost count must never break a sponsor link.
export async function countSponsorEvents(events: SponsorEvent[]) {
    const day = utcDay();
    try {
        await withDatabase(async (db) => {
            const SponsorStat = sponsorStatModel(db);
            for (const event of events) {
                const increment = () => SponsorStat.updateOne({ ...event, day }, { $inc: { count: 1 } }, { upsert: true });
                try {
                    await increment();
                } catch (error) {
                    // Two first-of-the-day events can both try to insert; the loser retries as a plain $inc
                    if (!isDuplicateKey(error)) throw error;
                    await increment();
                }
            }
        });
    } catch (error) {
        console.error(`Sponsor events not counted: ${events.map((e) => `${e.sponsor} ${e.placement} ${e.kind}`).join(', ')}`, error);
    }
}

export const countSponsorEvent = (sponsor: string, placement: CountedPlacement, kind: 'click' | 'view') =>
    countSponsorEvents([{ sponsor, placement, kind }]);
