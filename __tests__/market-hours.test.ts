import { describe, expect, it } from 'vitest';
import { getMarket, MARKETS } from '@/lib/markets';
import { hoursLine, marketNow, sessionShare } from '@/lib/market-hours';

const at = (id: string, iso: string) => marketNow(getMarket(id), new Date(iso));

describe('marketNow', () => {
    it('says in one word that a holiday is on', () => {
        expect(at('us', '2026-12-25T15:00:00Z')).toMatchObject({ open: false, status: 'Holiday', next: 'Opens in 2d 23h' });
    });

    it('reads each market in its own time zone', () => {
        // Monday 14 December 2026, 15:00 UTC
        expect(at('us', '2026-12-14T15:00:00Z')).toMatchObject({ open: true, time: '10:00', next: 'Closes in 6h 00m' });
        expect(at('de', '2026-12-14T15:00:00Z')).toMatchObject({ open: true, time: '16:00', next: 'Closes in 1h 30m' });
        expect(at('in', '2026-12-14T15:00:00Z')).toMatchObject({ open: false, time: '20:30', next: 'Opens in 12h 45m' });
        expect(at('crypto', '2026-12-14T15:00:00Z')).toMatchObject({ open: true, next: 'Never closes' });
    });

    it('counts to the next trading day over a weekend, and opens Riyadh on Sunday', () => {
        expect(at('us', '2026-12-18T21:00:00Z')).toMatchObject({ open: false, next: 'Opens in 2d 17h' }); // Friday, at the close
        expect(at('us', '2026-12-14T13:00:00Z')).toMatchObject({ open: false, next: 'Opens in 1h 30m' }); // Monday, before the open
        expect(at('sa', '2026-12-20T08:00:00Z')).toMatchObject({ open: true });
        expect(at('sa', '2026-12-18T08:00:00Z')).toMatchObject({ open: false, next: 'Opens in 1d 23h' }); // Friday in Riyadh
        expect(at('fx', '2026-12-19T12:00:00Z')).toMatchObject({ open: false, next: 'Opens Sunday, 17:00' });
    });

    it('has words and a bar for every market', () => {
        for (const market of MARKETS) {
            expect(hoursLine(market)).not.toBe('');
            const { from, to } = sessionShare(market);
            expect(from >= 0 && to <= 1 && from < to, market.id).toBe(true);
        }
        expect(hoursLine(getMarket('sa'))).toBe('10:00 to 15:00, Sunday to Thursday');
    });
});
