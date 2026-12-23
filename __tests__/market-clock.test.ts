import { describe, expect, it } from 'vitest';
import { CALENDARS } from '@/lib/market-holidays';
import { formatSpan, marketState, newYorkSession } from '@/lib/market-session';
import { getMarket, hasFinnhubCompanyData, hasFinnhubQuotes, MARKETS } from '@/lib/markets';

const ny = (iso: string) => newYorkSession(new Date(iso)).line;
const state = (id: string, iso: string) => marketState(getMarket(id), new Date(iso));
const status = (id: string, iso: string) => state(id, iso).status;

describe('New York session', () => {
    it('knows each phase of a weekday', () => {
        // Tuesday 15 December 2026, UTC-5
        expect(ny('2026-12-15T08:00:00Z')).toBe('Market closed · opens in 6h 30m');
        expect(ny('2026-12-15T14:00:00Z')).toBe('Pre-market · opens in 30m');
        expect(ny('2026-12-15T19:00:00Z')).toBe('Market open · closes in 2h 00m');
        expect(ny('2026-12-15T21:00:00Z')).toBe('After hours · ends in 4h 00m');
        expect(ny('2026-12-16T01:00:00Z')).toBe('Market closed · opens in 13h 30m');
    });

    it('waits for Monday after a weekend', () => {
        expect(ny('2026-12-19T02:00:00Z')).toBe('Market closed · opens in 2d 12h');
        expect(ny('2026-12-19T17:00:00Z')).toBe('Market closed · opens in 1d 21h');
    });

    it('closes early on 24 December and stays closed on Christmas and New Year', () => {
        expect(ny('2026-12-24T17:00:00Z')).toBe('Market open · closes in 1h 00m');
        expect(ny('2026-12-24T19:00:00Z')).toBe('After hours · ends in 3h 00m');
        expect(newYorkSession(new Date('2026-12-25T15:00:00Z'))).toEqual({ open: false, line: 'Closed for a holiday · opens in 2d 23h' });
        expect(ny('2027-01-01T13:00:00Z')).toBe('Closed for a holiday · opens in 3d 1h');
    });

    it('counts the real hours across a clock change', () => {
        // Friday 12 March 2027, 17:00 in New York; clocks go forward on Sunday. Monday 9:30 is 63.5 hours away, not 64.5
        expect(state('us', '2027-03-12T22:00:00Z').opensIn).toBe(63.5 * 60);
        // and back on 7 November
        expect(state('us', '2027-11-05T21:00:00Z').opensIn).toBe(65.5 * 60);
    });

    it('formats spans', () => {
        expect(formatSpan(45)).toBe('45m');
        expect(formatSpan(125)).toBe('2h 05m');
    });
});

describe('exchange holidays', () => {
    it('closes New York, Frankfurt and Warsaw on 25 December 2026, not crypto', () => {
        for (const id of ['us', 'de', 'pl', 'ca', 'in', 'au']) expect(status(id, { au: '2026-12-25T01:00:00Z', in: '2026-12-25T06:00:00Z' }[id] ?? '2026-12-25T15:00:00Z'), id).toBe('holiday');
        expect(status('crypto', '2026-12-25T15:00:00Z')).toBe('open');
        expect(status('sa', '2026-12-24T08:00:00Z')).toBe('open'); // Thursday in Riyadh
    });

    it('knows 24 December: closed in Frankfurt and Warsaw, short in New York, Toronto and Sydney', () => {
        expect(status('de', '2026-12-24T10:00:00Z')).toBe('holiday');
        expect(status('pl', '2026-12-24T10:00:00Z')).toBe('holiday');
        expect(state('ca', '2026-12-24T17:30:00Z')).toMatchObject({ status: 'open', closesIn: 30 });
        expect(status('ca', '2026-12-24T18:00:00Z')).toBe('closed');
        expect(state('au', '2026-12-24T03:00:00Z')).toMatchObject({ status: 'open', closesIn: 10 });
        expect(state('de', '2026-12-30T12:30:00Z')).toMatchObject({ status: 'open', closesIn: 30 });
    });

    it('knows a holiday of each market in 2027', () => {
        expect(status('us', '2027-03-26T15:00:00Z')).toBe('holiday'); // Good Friday
        expect(status('de', '2027-03-29T10:00:00Z')).toBe('holiday'); // Easter Monday
        expect(status('ca', '2027-07-01T15:00:00Z')).toBe('holiday'); // Canada Day
        expect(status('au', '2027-01-26T01:00:00Z')).toBe('holiday'); // Australia Day
        expect(status('pl', '2027-11-11T10:00:00Z')).toBe('holiday'); // Independence Day
        expect(status('sa', '2027-03-08T08:00:00Z')).toBe('holiday'); // Eid al-Fitr
        expect(status('de', '2027-05-27T10:00:00Z')).toBe('open'); // Corpus Christi: Frankfurt trades, Warsaw doesn't
        expect(status('pl', '2027-05-27T10:00:00Z')).toBe('holiday');
        // Riyadh after the last session before Eid: Thursday 4 March to Sunday 14 March
        expect(state('sa', '2027-03-04T12:00:00Z').opensIn).toBe((9 * 24 + 19) * 60);
    });

    it('promises nothing past the last published calendar', () => {
        // India has no 2027 list yet: Monday 4 January, 10:00 in Mumbai
        expect(status('in', '2027-01-04T04:30:00Z')).toBe('regular');
        expect(state('in', '2026-12-31T11:00:00Z')).toEqual({ status: 'closed', minutes: 16 * 60 + 30, opensIn: undefined });
        expect(status('us', '2028-01-03T15:00:00Z')).toBe('regular');
    });

    it('lists only trading days, once each and in order', () => {
        for (const market of MARKETS) {
            const calendar = CALENDARS[market.id];
            if (!calendar) continue;
            const days = market.tradingDays ?? [1, 2, 3, 4, 5];
            for (const day of [...calendar.closed, ...Object.keys(calendar.early ?? {})]) expect(days, `${market.id} ${day}`).toContain(new Date(`${day}T00:00:00Z`).getUTCDay());
            expect(calendar.closed).toEqual([...new Set(calendar.closed)].sort());
            expect(calendar.closed.filter((day) => calendar.early?.[day])).toEqual([]);
        }
    });
});

describe('markets', () => {
    it('knows which symbols Finnhub free can price', () => {
        for (const symbol of ['AAPL', 'BRK.B', 'BINANCE:BTCUSDT', 'BINANCE:XNOUSDT']) expect(hasFinnhubQuotes(symbol), symbol).toBe(true);
        for (const symbol of ['RELIANCE.NS', 'BARC.L', '7203.T', '2222.SR', 'PKN.WA', 'FX:EURUSD']) expect(hasFinnhubQuotes(symbol), symbol).toBe(false);
    });

    it('asks Finnhub for company data only where it has some', () => {
        expect(hasFinnhubCompanyData('AAPL')).toBe(true);
        for (const symbol of ['BINANCE:BTCUSDT', '2222.SR', 'PKN.WA']) expect(hasFinnhubCompanyData(symbol), symbol).toBe(false);
    });

    it('opens each market in its own time zone', () => {
        // Wed 2026-09-23 10:00 in Mumbai = 04:30 UTC
        expect(status('in', '2026-09-23T04:30:00Z')).toBe('open');
        expect(status('us', '2026-09-23T04:30:00Z')).toBe('closed');
        // Saturday: stocks and FX closed, crypto open
        expect(status('de', '2026-09-26T10:00:00Z')).toBe('closed');
        expect(status('fx', '2026-09-26T10:00:00Z')).toBe('closed');
        expect(status('crypto', '2026-09-26T10:00:00Z')).toBe('open');
        // FX reopens Sunday 17:00 New York (21:00 UTC in September)
        expect(status('fx', '2026-09-27T21:30:00Z')).toBe('open');
        // Tadawul trades Sunday to Thursday, 10:00-15:00 Riyadh (07:00-12:00 UTC)
        expect(status('sa', '2026-09-27T08:00:00Z')).toBe('open');
        expect(status('sa', '2026-09-25T08:00:00Z')).toBe('closed');
        expect(status('sa', '2026-09-27T12:30:00Z')).toBe('closed');
        // GPW trades Monday to Friday, 09:00-17:00 Warsaw (07:00-15:00 UTC in September)
        expect(status('pl', '2026-09-23T08:00:00Z')).toBe('open');
        expect(status('pl', '2026-09-23T15:30:00Z')).toBe('closed');
        expect(status('pl', '2026-09-26T10:00:00Z')).toBe('closed');
    });
});
