// What any of the nine markets is doing at a given moment, in its own time zone. Like lib/markets.ts (isMarketOpen),
// exchange holidays aren't modelled.
import { isMarketOpen, type Market } from "@/lib/markets";
import { formatSpan } from "@/lib/market-session";

const DAY = 24 * 60;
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

export function marketNow(market: Market, date: Date): { open: boolean; time: string; at: number; next: string } {
    const parts = Object.fromEntries(
        new Intl.DateTimeFormat("en-US", { timeZone: market.timeZone, weekday: "short", hour: "numeric", minute: "numeric", hourCycle: "h23" })
            .formatToParts(date).map((p) => [p.type, p.value]),
    );
    const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(parts.weekday);
    const minutes = Number(parts.hour) * 60 + Number(parts.minute);
    const open = isMarketOpen(market, date);
    const now = { open, time: clock(minutes), at: minutes / DAY };
    if (market.hours === "24/7") return { ...now, next: "Never closes" };
    if (market.hours === "24/5") return { ...now, next: open ? "Open until Friday, 17:00" : "Opens Sunday, 17:00" };
    if (open) return { ...now, next: `Closes in ${formatSpan(market.hours.close - minutes)}` };
    const days = weekdaysOf(market);
    let ahead = days.includes(day) && minutes < market.hours.open ? 0 : 1;
    while (!days.includes((day + ahead) % 7)) ahead++;
    return { ...now, next: `Opens in ${formatSpan(ahead * DAY + market.hours.open - minutes)}` };
}
