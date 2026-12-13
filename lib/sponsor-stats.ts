import { withDatabase } from '@/database/mongoose';
import { sponsorStatModel } from '@/database/models/sponsor-stat.model';
import { utcDay, type CountedPlacement } from '@/lib/sponsor-tracking';

const isDuplicateKey = (error: unknown) => (error as { code?: number })?.code === 11000;

// Adds one to today's counter. Called inside after(), once the response has gone, so it never slows a redirect;
// a failure is logged and dropped, because a lost count must never break a sponsor link.
export async function countSponsorEvent(sponsor: string, placement: CountedPlacement, kind: 'click' | 'view') {
    const key = { sponsor, day: utcDay(), placement, kind };
    try {
        await withDatabase(async (db) => {
            const SponsorStat = sponsorStatModel(db);
            const increment = () => SponsorStat.updateOne(key, { $inc: { count: 1 } }, { upsert: true });
            try {
                await increment();
            } catch (error) {
                // Two first-of-the-day events can both try to insert; the loser retries as a plain $inc
                if (!isDuplicateKey(error)) throw error;
                await increment();
            }
        });
    } catch (error) {
        console.error(`Sponsor ${kind} not counted for ${sponsor}`, error);
    }
}
