"use client";

// Market overview. The heading is the first cell of a row of nine markets and leaves with it as the page scrolls; a
// switch calls any of them back to the left rail and opens its chart below. Each cell shows the trading day itself, open
// or closed right now, because our quotes may not be shown on public pages.

import { useRef, useState } from "react";
import { Segmented } from "@/components/site/controls";
import { SectionDivider, SectionHeading } from "@/components/site/frame";
import { Reveal } from "@/components/site/reveal";
import { hoursLine, marketNow, sessionShare } from "@/lib/market-hours";
import { MARKETS, type Market as MarketInfo, type MarketId } from "@/lib/markets";
import LiveChart from "./LiveChart";
import { useNow } from "./use-now";
import styles from "./market.module.css";

const TICKS = Array.from({ length: 13 }, (_, index) => `M${index * 10} ${index % 6 === 0 ? 0 : index % 2 === 0 ? 6 : 9}V12`).join("");
const SHORT: Partial<Record<MarketId, string>> = { us: "US" };
const nameOf = (market: MarketInfo) => SHORT[market.id] ?? market.name;
const CITY: Record<MarketId, string> = { us: "New York", in: "Mumbai", de: "Frankfurt", ca: "Toronto", au: "Sydney", sa: "Riyadh", pl: "Warsaw", crypto: "UTC", fx: "New York" };
const OPTIONS = MARKETS.map((market) => ({ value: market.id, label: nameOf(market) }));

/** What its chart shows at any hour. TradingView labels a delayed chart itself, refuses Tadawul and has Warsaw end of day only (lib/markets.ts). */
function chartNote({ id, feed }: MarketInfo) {
  if (id === "sa") return { short: "Delayed prices, no chart", long: "Prices are delayed." };
  if (id === "pl") return { short: "Charts: end of day", long: "Charts show the last close. Prices in the app are delayed." };
  if (feed === "End of day") return { short: "Charts: end of day", long: "Charts show the last close." };
  if (feed === "Delayed") return { short: "Charts: delayed", long: "Charts are delayed." };
  return { short: "Charts by TradingView", long: "A delayed chart says so on its label." };
}

/** The market's 24 hours: its session in the accent, the moment now in ink. */
function DayRuler({ market, at }: { readonly market: MarketInfo; readonly at?: number }) {
  const { from, to } = sessionShare(market);
  return (
    <div aria-hidden="true" className="relative mt-3 h-3">
      <svg viewBox="0 0 120 12" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
        <path d={TICKS} stroke="var(--line-strong)" vectorEffect="non-scaling-stroke" />
      </svg>
      <Reveal kind="draw-x" delay={240} className="absolute bottom-0 h-1 bg-[var(--accent)]" style={{ left: `${from * 100}%`, width: `${(to - from) * 100}%` }} />
      {at !== undefined && <span className="absolute -bottom-1 -top-1 w-0.5 bg-[var(--ink)]" style={{ left: `${at * 100}%` }} />}
    </div>
  );
}

function Cell({ market, now, chosen }: { readonly market: MarketInfo; readonly now?: Date; readonly chosen: boolean }) {
  const live = now && marketNow(market, now);
  return (
    <li className={`os-row-hover os-rule-l relative flex min-h-[264px] w-[300px] shrink-0 flex-col p-6 ${chosen ? "bg-[var(--tint)]" : ""}`}>
      <span aria-hidden="true" className={`absolute -left-px top-6 h-5 w-0.5 origin-top bg-[var(--accent)] transition-transform duration-[var(--dur-base)] ease-[var(--ease-out)] motion-reduce:transition-none ${chosen ? "" : "scale-y-0"}`} />
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="os-label">{nameOf(market)}</h3>
        <p className="os-mono text-[var(--muted)]">{CITY[market.id]}</p>
      </div>
      <p className="os-h3 mt-auto tabular-nums">{live?.time ?? "--:--"}</p>
      <p className={`os-mono mt-2 ${live?.open ? "text-[var(--accent)]" : "text-[var(--muted)]"}`}>
        {live === undefined ? "Local time" : `${live.status}. ${live.next}`}
      </p>
      <DayRuler market={market} at={live?.at} />
      <p className="os-mono mt-3 text-[var(--muted)]">{chartNote(market).short}</p>
    </li>
  );
}

export default function Market() {
  const scroller = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const controls = useRef<HTMLDivElement>(null);
  const now = useNow();
  const [chosen, setChosen] = useState<MarketId>("us");
  const index = MARKETS.findIndex(({ id }) => id === chosen);
  const market = MARKETS[index];
  // TradingView doesn't allow Tadawul in embeds (lib/markets.ts)
  const chart = market.id === "sa" ? undefined : market.pulse[0];

  const choose = (id: MarketId) => {
    setChosen(id);
    const cell = list.current?.children[MARKETS.findIndex((each) => each.id === id)];
    if (!(cell instanceof HTMLElement) || scroller.current === null || track.current === null || controls.current === null) return;
    const left = cell.offsetLeft - controls.current.getBoundingClientRect().left;
    if (getComputedStyle(scroller.current).overflowX === "auto") {
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      scroller.current.scrollTo({ left, behavior: still ? "auto" : "smooth" });
      return;
    }
    // Take the row over from the scroll exactly where it stands, then let it travel to the market.
    const row = track.current;
    const end = Math.max(0, row.offsetWidth - scroller.current.clientWidth);
    row.style.transform = getComputedStyle(row).transform;
    row.dataset.held = "";
    row.getBoundingClientRect();
    row.style.transform = `translateX(${-Math.min(left, end)}px)`;
  };

  return (
    <section id="market" aria-label="Markets" className="os-section">
      <SectionDivider index={1} total={8} label="Market" />
      <div data-wide className={`os-rule-b bg-[var(--paper)] ${styles.band}`}>
        <Reveal kind="from-right">
          <div ref={scroller} className={`${styles.scroller} ${styles.markets}`}>
            <div ref={track} className={styles.track}>
              <div className="flex w-[calc(var(--edge)+308px)] shrink-0 flex-col justify-between gap-6 py-6 pl-[calc(var(--edge)+var(--cell))] pr-6 min-[996px]:w-[calc(var(--edge)+560px)]">
                <SectionHeading accent="doing" className="pb-2">
                  See what the market is
                </SectionHeading>
                <p className="os-read">
                  <b>Nine markets on one switch.</b> Shares in seven countries, plus crypto and currencies.
                </p>
              </div>
              <ul ref={list} className="flex">
                {MARKETS.map((each) => (
                  <Cell key={each.id} market={each} now={now} chosen={each.id === chosen} />
                ))}
              </ul>
            </div>
          </div>
        </Reveal>
      </div>

      <div ref={controls} className="os-container os-rule-b">
        <div className="os-cell !py-4">
          <Segmented label="Switch market" options={OPTIONS} value={chosen} onChange={choose} />
        </div>
        <div className="os-rule-t grid min-[996px]:grid-cols-12">
          <div aria-live="polite" className="os-cell flex flex-col justify-between gap-6 min-[996px]:col-span-4">
            <div>
              <h3 className="os-h4">{market.name}</h3>
              <p className="os-desc mt-2">
                <b>{hoursLine(market)}.</b> {market.hours === "24/7" ? "" : `${CITY[market.id]} time. `}
                {chartNote(market).long}
              </p>
            </div>
            <div>
              <p className="os-label text-[var(--muted)]">On its dashboard</p>
              <p className="os-desc mt-1 !text-[var(--ink)]">{market.pulse.map(({ label }) => label).join(", ")}</p>
            </div>
          </div>
          <div className="os-view border-[var(--line)] max-[995px]:border-t min-[996px]:col-span-8 min-[996px]:border-l">
            {chart ? (
              <LiveChart symbol={chart.symbol} name={chart.label} range="12M" className="h-72 min-[996px]:h-80" />
            ) : (
              <div className="flex h-72 flex-col justify-end p-[var(--cell)] min-[996px]:h-80">
                <p className="os-desc max-w-[420px]">
                  <b>TradingView doesn&apos;t allow Saudi charts on other sites.</b> In the app you get prices for TASI, Aramco and the rest, delayed.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
