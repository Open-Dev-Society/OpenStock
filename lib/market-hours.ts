// The landing page's words for what any of the nine markets is doing right now. The clock itself, holidays included, is
// lib/market-session.ts.
import type { Market } from "@/lib/markets";
import { DAY, formatSpan, marketState, type MarketStatus } from "@/lib/market-session";

const clock = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
const weekdaysOf = (market: Market) => market.tradingDays ?? [1, 2, 3, 4, 5];

/** When it trades, in words: "09:30 to 16:00, Monday to Friday". */
export function hoursLine({ hours, ...market }: Market): string {
    if (hours === "24/7") return "Every hour of every day";
    if (hours === "24/5") return "Day and night, Monday to Friday";
    return `${clock(hours.open)} to ${clock(hours.close)}, ${weekdaysOf({ hours, ...market }).includes(0) ? "Sunday to Thursday" : "Monday to Friday"}`;
}

/** The part of its day it trades, as shares of 24 hours. */
export const sessionShare = ({ hours }: Market): { from: number; to: number } =>
    typeof hours === "string" ? { from: 0, to: 1 } : { from: hours.open / DAY, to: hours.close / DAY };

// Short enough for one line of the landing's market strip, whose clocks line up
const WORDS: Record<MarketStatus, string> = { open: "Open", closed: "Closed", holiday: "Holiday", regular: "Regular hours" };

export function marketNow(market: Market, date: Date): { open: boolean; time: string; at: number; status: string; next: string } {
    const { status, minutes, closesIn, opensIn } = marketState(market, date);
    const open = status === "open";
    const now = { open, time: clock(minutes), at: minutes / DAY, status: WORDS[status] };
    if (market.hours === "24/7") return { ...now, next: "Never closes" };
    if (market.hours === "24/5") return { ...now, next: open ? "Open until Friday, 17:00" : "Opens Sunday, 17:00" };
    if (closesIn !== undefined) return { ...now, next: `Closes in ${formatSpan(closesIn)}` };
    // No countdown to a day that may turn out to be a holiday
    return { ...now, next: opensIn === undefined ? `Usually opens at ${clock(market.hours.open)}` : `Opens in ${formatSpan(opensIn)}` };
}
