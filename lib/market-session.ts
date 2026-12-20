// What a market is doing at a given moment: its hours (lib/markets.ts), its holidays (lib/market-holidays.ts) and its
// own time zone, clock changes included.
import { CALENDARS } from "@/lib/market-holidays";
import { getMarket, type Market } from "@/lib/markets";

export const DAY = 24 * 60;

/** `regular`: inside its usual hours on a day its exchange has published no calendar for, so it may be a holiday. */
export type MarketStatus = 'open' | 'closed' | 'holiday' | 'regular';

export type MarketState = {
    status: MarketStatus;
    minutes: number; // of its local day
    closesIn?: number; // minutes, while open
    opensIn?: number; // minutes, while closed; unset when a day without a published calendar comes first
};

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function localNow(timeZone: string, date: Date) {
    const parts = Object.fromEntries(
        new Intl.DateTimeFormat('en-US', { timeZone, weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
            .formatToParts(date).map((p) => [p.type, p.value]),
    );
    return { day: `${parts.year}-${parts.month}-${parts.day}`, weekday: WEEKDAYS.indexOf(parts.weekday), minutes: Number(parts.hour) * 60 + Number(parts.minute) };
}

const addDays = (day: string, days: number) => new Date(Date.parse(`${day}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);

/** The moment a clock in that zone shows this day and minute. */
function instantOf(timeZone: string, day: string, minutes: number) {
    const wall = Date.parse(`${day}T00:00:00Z`) + minutes * 60_000;
    const shown = localNow(timeZone, new Date(wall));
    const offset = Date.parse(`${shown.day}T00:00:00Z`) + shown.minutes * 60_000 - wall;
    return wall - offset;
}

export function marketState(market: Market, date = new Date()): MarketState {
    const { day, weekday, minutes } = localNow(market.timeZone, date);
    if (market.hours === '24/7') return { status: 'open', minutes };
    if (market.hours === '24/5') {
        // Currencies: Sunday 17:00 to Friday 17:00, New York time
        const closed = weekday === 6 || (weekday === 0 && minutes < 17 * 60) || (weekday === 5 && minutes >= 17 * 60);
        return { status: closed ? 'closed' : 'open', minutes };
    }
    const { open, close } = market.hours;
    const { closed = [], early = {}, until = '' } = CALENDARS[market.id] ?? {};
    const tradingDays = market.tradingDays ?? [1, 2, 3, 4, 5];
    const now = Math.floor(date.getTime() / 60_000) * 60_000;
    const closes = early[day] ?? close;

    if (tradingDays.includes(weekday) && !closed.includes(day) && minutes >= open && minutes < closes) {
        return { status: day > until ? 'regular' : 'open', minutes, closesIn: closes - minutes };
    }
    const status = tradingDays.includes(weekday) && closed.includes(day) ? 'holiday' : 'closed';
    for (let ahead = 0; ahead < 14; ahead++) {
        const next = addDays(day, ahead);
        if (!tradingDays.includes((weekday + ahead) % 7) || closed.includes(next)) continue;
        const opensIn = Math.round((instantOf(market.timeZone, next, open) - now) / 60_000);
        if (opensIn > 0) return { status, minutes, opensIn: next > until ? undefined : opensIn };
    }
    return { status, minutes };
}

const PRE = 4 * 60, AFTER_HOURS = 4 * 60;

/** New York's session in words, with the hours before and after it. */
export function newYorkSession(date: Date): { open: boolean; line: string } {
    const us = getMarket('us');
    const { status, minutes, closesIn, opensIn } = marketState(us, date);
    if (closesIn !== undefined) return { open: status === 'open', line: `${status === 'open' ? 'Market open' : 'Regular hours'} · closes in ${formatSpan(closesIn)}` };

    const opens = opensIn === undefined ? '' : ` · opens in ${formatSpan(opensIn)}`;
    if (status === 'holiday') return { open: false, line: `Closed for a holiday${opens}` };
    if (typeof us.hours === 'object') {
        const today = opensIn !== undefined && minutes >= PRE && minutes + opensIn === us.hours.open;
        if (today) return { open: false, line: `Pre-market${opens}` };
        const { day, weekday } = localNow(us.timeZone, date);
        const ended = CALENDARS.us?.early?.[day] ?? us.hours.close; // an early close moves after hours with it
        if (weekday >= 1 && weekday <= 5 && minutes >= ended && minutes < ended + AFTER_HOURS) {
            return { open: false, line: `After hours · ends in ${formatSpan(ended + AFTER_HOURS - minutes)}` };
        }
    }
    return { open: false, line: `Market closed${opens}` };
}

export function formatSpan(totalMinutes: number) {
    const d = Math.floor(totalMinutes / DAY);
    const h = Math.floor((totalMinutes % DAY) / 60);
    const m = totalMinutes % 60;
    if (d > 0) return `${d}d ${h}h`;
    return h > 0 ? `${h}h ${String(m).padStart(2, '0')}m` : `${m}m`;
}
