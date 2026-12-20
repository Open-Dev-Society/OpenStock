// The days each exchange stays closed or closes early, from its own calendar, read on 20 December 2026.
// Weekends are left out. Past `until` the exchange hasn't published its days yet, so the clock (lib/market-session.ts)
// says "Regular hours" instead of "Open". Every December: add next year's days here and move `until`.
import type { MarketId } from "@/lib/markets";

export type Calendar = {
    closed: string[]; // local dates
    early?: Record<string, number>; // local date: minutes of the day it closes at
    until: string; // the last day the calendar covers
};

const at = (h: number, m = 0) => h * 60 + m;

export const CALENDARS: Partial<Record<MarketId, Calendar>> = {
    // https://www.nyse.com/markets/hours-calendars
    us: {
        closed: ['2026-12-25', '2027-01-01', '2027-01-18', '2027-02-15', '2027-03-26', '2027-05-31', '2027-06-18', '2027-07-05', '2027-09-06', '2027-11-25', '2027-12-24'],
        early: { '2026-12-24': at(13), '2027-11-26': at(13) },
        until: '2027-12-31',
    },
    // NSE circular 172/2025 (https://nsearchives.nseindia.com/content/circulars/CMTR71775.pdf). No 2027 list found yet.
    in: { closed: ['2026-12-25'], until: '2026-12-31' },
    // https://www.cashmarket.deutsche-boerse.com/cash-en/trading/trading-calendar-and-trading-hours
    // 2026 closes early on its last day (the closing auction starts at 14:00); 30 December 2027 is still to be announced.
    de: {
        closed: ['2026-12-24', '2026-12-25', '2026-12-31', '2027-01-01', '2027-03-26', '2027-03-29', '2027-12-24', '2027-12-31'],
        early: { '2026-12-30': at(14) },
        until: '2027-12-29',
    },
    // https://www.tsx.com/trading/calendars-and-trading-hours/calendar
    ca: {
        closed: ['2026-12-25', '2026-12-28', '2027-01-01', '2027-02-15', '2027-03-26', '2027-05-24', '2027-07-01', '2027-08-02', '2027-09-06', '2027-10-11', '2027-12-27', '2027-12-28'],
        early: { '2026-12-24': at(13), '2027-12-24': at(13) },
        until: '2027-12-31',
    },
    // https://www.asx.com.au/markets/market-resources/trading-hours-calendar/cash-market-trading-hours/trading-calendar
    au: {
        closed: ['2026-12-25', '2026-12-28', '2027-01-01', '2027-01-26', '2027-03-26', '2027-03-29', '2027-06-14', '2027-12-27', '2027-12-28'],
        early: { '2026-12-24': at(14, 10), '2026-12-31': at(14, 10), '2027-12-24': at(14, 10), '2027-12-31': at(14, 10) },
        until: '2027-12-31',
    },
    // https://www.saudiexchange.sa/wps/portal/saudiexchange/about-saudi-exchange/exchange-media-centre/saudi-exchange-holiday-calendar
    // Founding Day, Eid al-Fitr, Eid al-Adha, National Day. The exchange may still move the Eid days.
    sa: {
        closed: [
            '2027-02-22',
            '2027-03-07', '2027-03-08', '2027-03-09', '2027-03-10', '2027-03-11',
            '2027-05-16', '2027-05-17', '2027-05-18', '2027-05-19', '2027-05-20',
            '2027-09-23',
        ],
        until: '2027-12-31',
    },
    // https://www.gpw.pl/pub/GPW/uchwaly/2025/753_2025.pdf (2026) and https://www.gpw.pl/pub/GPW/uchwaly/2025/754_2025.pdf (2027)
    pl: {
        closed: ['2026-12-24', '2026-12-25', '2026-12-31', '2027-01-01', '2027-01-06', '2027-03-26', '2027-03-29', '2027-05-03', '2027-05-27', '2027-11-01', '2027-11-11', '2027-12-24', '2027-12-31'],
        until: '2027-12-31',
    },
};
