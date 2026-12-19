"use client";

import { newYorkNow, sessionOf } from "@/lib/market-session";
import { useNow } from "./use-now";

/** New York's session in words: "Market open · closes in 2h 10m". A stable line until the browser knows the time. */
export function MarketStatus() {
  const now = useNow();
  if (now === undefined) return <p className="shrink-0">New York time</p>;
  const { weekday, minutes } = newYorkNow(now);
  const { phase, line } = sessionOf(weekday, minutes);
  return (
    <p className="flex shrink-0 items-center gap-2">
      <span aria-hidden="true" className={`size-1.5 rounded-[var(--radius-pill)] ${phase === "open" ? "bg-[var(--accent)]" : "bg-[var(--muted)]"}`} />
      {line}
    </p>
  );
}
