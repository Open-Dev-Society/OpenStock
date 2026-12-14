"use client";
import { Stamp } from "@/components/concept/fusion-kit/primitives";

import { useEffect, useRef, useState } from "react";
import { motionGate } from "@/components/concept/fusion-kit/motion-gate";

/* The live run: Cmd-K search types a name, the stock opens as a tab,
   its candles and indicators load, and an alert fires. Every price is illustrative. */

type Stock = { q: string; sym: string; name: string; market: string; exch: string; price: string; avg: string; seed: number };

// Prices and averages are illustrative.
const STOCKS: Stock[] = [
  { q: "nvidia", sym: "NVDA", name: "NVIDIA Corp", market: "US", exch: "NASDAQ", price: "$182.40", avg: "$176.90", seed: 3 },
  { q: "reliance", sym: "RELIANCE", name: "Reliance Industries", market: "India", exch: "BSE", price: "₹1,412.60", avg: "₹1,388.20", seed: 7 },
  { q: "sap", sym: "SAP", name: "SAP SE", market: "Germany", exch: "XETRA", price: "€241.30", avg: "€236.80", seed: 11 },
  { q: "bitcoin", sym: "BTC/USD", name: "Bitcoin", market: "Crypto", exch: "Crypto", price: "$96,420", avg: "$94,880", seed: 5 },
];

const MODES = ["Search", "Chart", "Financials", "Sentiment", "Alerts"];
const CELLS = 24;

type Candle = { o: number; h: number; l: number; c: number };

function candlesFor(seed: number): Candle[] {
  let s = seed * 9301 + 49297;
  const rnd = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  const out: Candle[] = [];
  let p = 40 + rnd() * 10;
  for (let i = 0; i < CELLS; i++) {
    const drift = i > 14 ? 1.6 : 0.4;
    const o = p;
    const c = Math.max(8, Math.min(92, o + (rnd() - 0.42) * 9 + drift));
    const h = Math.min(98, Math.max(o, c) + rnd() * 5);
    const l = Math.max(2, Math.min(o, c) - rnd() * 5);
    out.push({ o, h, l, c });
    p = c;
  }
  return out;
}

function rowsFor(s: Stock) {
  return [
    { t: `${s.sym} · ${s.exch}`, src: `${s.name} · ${s.price} · opens in a new tab`, ok: "Opened as tab" },
    { t: "Starred to your watchlist", src: "1 of 50 stars", ok: "Starred" },
    { t: "SMA 20 · EMA 50 · Bollinger", src: "From your 8 saved indicators", ok: "Loaded" },
    { t: "Sentiment", src: "Reddit · X · news · Polymarket", ok: "Loaded" },
    { t: "Alert: crosses its 50-day average", src: "Checked every 5 minutes · by email", ok: "Triggered" },
  ];
}

// the alert email reveals in this many parts
const CODE_LINES = 5;

type State = {
  typed: string;
  cursor: boolean;
  pressed: boolean;
  stock: number;
  lit: number;
  rows: number;
  ok: number;
  tabs: string[];
  code: number;
  figure: boolean;
  bubble: boolean;
  cycle: number;
  live: number;
};

const FINISHED: State = {
  typed: STOCKS[0].q,
  cursor: false,
  pressed: false,
  stock: 0,
  lit: CELLS,
  rows: 5,
  ok: 5,
  tabs: ["AAPL", "TSLA", "NVDA"],
  code: CODE_LINES,
  figure: true,
  bubble: true,
  cycle: 0,
  live: 0,
};

export default function HeroRun() {
  const [st, setSt] = useState<State>(FINISHED);
  const [animated, setAnimated] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(true);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = rootRef.current;
    if (!el) return;
    let alive = true;
    const motion = motionGate();
    let stop: (() => void) | undefined;
    let started = false;

    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        let left = ms;
        let last = performance.now();
        const tick = () => {
          if (!alive) return;
          const now = performance.now();
          if (activeRef.current) left -= now - last;
          last = now;
          if (left <= 0) resolve();
          else setTimeout(tick, activeRef.current ? Math.min(left, 100) : 250);
        };
        setTimeout(tick, Math.min(ms, 100));
      });
    const set = (p: Partial<State> | ((s: State) => Partial<State>)) => {
      if (!alive) return;
      setSt((s) => ({ ...s, ...(typeof p === "function" ? p(s) : p) }));
    };

    const run = async () => {
      setAnimated(true);
      set({ ...FINISHED, typed: "", cursor: true, lit: 0, rows: 0, ok: 0, tabs: ["AAPL", "TSLA"], code: 0, figure: false, bubble: false });
      await wait(500);
      let i = 0;
      let first = true;
      while (alive) {
        const s = STOCKS[i % STOCKS.length];
        for (let c = 1; c <= s.q.length; c++) {
          set({ typed: s.q.slice(0, c) });
          await wait(100);
        }
        await wait(300);
        set({ pressed: true });
        await wait(160);
        set((p) => ({
          tabs: [...p.tabs.filter((t) => t !== s.sym), s.sym].slice(-4),
          stock: i % STOCKS.length,
          cycle: p.cycle + 1,
          lit: 0,
          ok: 0,
          code: 0,
          bubble: false,
          rows: first ? 0 : 5,
        }));
        await wait(240);
        for (let d = 1; d <= CELLS; d++) {
          set({ lit: d });
          await wait(30);
        }
        await wait(400);
        set({ pressed: false });
        if (first) {
          for (let r = 1; r <= 5; r++) {
            set({ rows: r });
            await wait(120);
          }
        }
        for (let r = 1; r <= 5; r++) {
          set({ ok: r });
          await wait(120);
        }
        for (let l = 1; l <= CODE_LINES; l++) {
          set({ code: l });
          await wait(120);
        }
        set({ bubble: true, figure: true });
        first = false;
        for (let h = 0; h < 3; h++) {
          await wait(700);
          set((p) => ({ live: p.live + 1 }));
        }
        for (let c = s.q.length - 1; c >= 0; c--) {
          set({ typed: s.q.slice(0, c) });
          await wait(50);
        }
        await wait(200);
        i++;
      }
    };

    const begin = () => {
      if (started) return;
      started = true;
      run();
    };

    if (motion?.watch) {
      stop = motion.watch(el, ({ active }: { active: boolean }) => {
        activeRef.current = active;
        if (active) begin();
      });
    } else {
      begin();
    }
    return () => {
      alive = false;
      stop?.();
    };
  }, []);

  const stock = STOCKS[st.stock];
  const candles = candlesFor(stock.seed);
  const rows = rowsFor(stock);

  // live-feeling last candle
  const last = candles[CELLS - 1];
  const wiggle = [0, 1.8, -1.2, 2.4][st.live % 4];
  candles[CELLS - 1] = { ...last, c: last.c + wiggle, h: Math.max(last.h, last.c + wiggle) };

  return (
    <div ref={rootRef} className="mt-6 md:mt-8">
      <div className="po-card overflow-hidden">
        {/* the window's bar: the open tabs, as the terminal view shows them */}
        <div className="flex items-center justify-between gap-3 border-b border-[var(--line)] bg-[var(--surface-2)] px-3 py-2 md:px-4">
          <ul className="flex min-w-0 gap-1 overflow-hidden" aria-label="Open stock tabs">
            {st.tabs.map((t, idx) => {
              const active = idx === st.tabs.length - 1;
              return (
                <li
                  key={t}
                  className={`ok-tab !h-8 shrink-0 ${animated && active ? "ok-feed" : ""} ${idx < st.tabs.length - 3 ? "hidden sm:inline-flex" : ""}`}
                  data-active={active}
                >
                  <span aria-hidden="true" className={`inline-block h-[6px] w-[6px] rounded-full ${active ? "bg-[var(--accent)]" : "bg-[var(--tint-4)]"}`} />
                  {t}
                </li>
              );
            })}
          </ul>
          <span className="ok-axis hidden shrink-0 sm:inline">Terminal view · illustrative</span>
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          {/* left: search, and what opening the stock loaded */}
          <div className="border-b border-[var(--line)] p-4 md:p-6 lg:border-b-0 lg:border-r">
            <DemoObject typed={st.typed} cursor={st.cursor && animated} pressed={st.pressed} />
            <p className="ok-axis mt-6">Loaded with it</p>
            <ul
              className={`mt-2 flex flex-col ${animated && st.cycle > 1 ? "ok-xfade" : ""}`}
              key={`rows-${st.cycle > 1 ? st.cycle : 0}`}
              aria-label="What loaded"
            >
              {rows.map((r, idx) =>
                idx < st.rows ? (
                  <li key={idx} className={`po-row flex h-[52px] items-center justify-between gap-3 ${animated && st.cycle <= 1 ? "ok-feed" : ""}`}>
                    <div className="min-w-0">
                      <p className="ok-ui truncate">{r.t}</p>
                      <p className="ok-meta truncate">{r.src}</p>
                    </div>
                    <span className={`ok-pill min-w-[64px] ${idx === 1 && idx < st.ok ? "ok-pill-rose" : ""}`}>{idx < st.ok ? r.ok : "…"}</span>
                  </li>
                ) : (
                  <li key={idx} className="h-[52px]" aria-hidden="true" />
                ),
              )}
            </ul>
          </div>

          {/* right: the chart, then the alert it sent */}
          <div className="p-4 md:p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <p className="ok-ui">
                <span className="font-semibold">{stock.sym}</span> <span className="text-[var(--muted)]">{stock.name} · {stock.exch}</span>
              </p>
              <p className="ok-num text-[15px] text-[var(--ink)]">
                {stock.price} <span className="ok-up text-[13px]">▲ 1.4%</span>
              </p>
            </div>
            {/* candles loading, one segment each */}
            <div className="mt-3 flex gap-[2px]" aria-hidden="true">
              {Array.from({ length: CELLS }, (_, d) => (
                <span key={d} className={`h-[3px] flex-1 transition-colors duration-150 ${d < st.lit ? "bg-[var(--accent)]" : "bg-[var(--surface-2)]"}`} />
              ))}
            </div>
            <CandleChart candles={candles} lit={st.lit} />
            <div className="relative mt-5">
              <AlertEmail stock={stock} parts={st.code} animated={animated} cycle={st.cycle} />
              {st.bubble && (
                <Stamp className={`-top-4 right-4 sm:right-8 ${animated ? "ok-pop" : ""}`} note="to your inbox">
                  Sent
                </Stamp>
              )}
            </div>
          </div>
        </div>
      </div>
      <p className="ok-meta mt-3">The app, running: search, open, chart, alert. Every price on this page is illustrative.</p>
    </div>
  );
}

/** The search field: modes over a ⌘K box that types a name and opens it. ClosingDemo reuses it. */
export function DemoObject({ typed, cursor, pressed }: { typed: string; cursor: boolean; pressed: boolean; showSfx?: boolean }) {
  return (
    <div>
      <ul className="ok-track w-fit max-w-full overflow-hidden" aria-label="Modes">
        {MODES.map((m, i) => (
          <li key={m} className={`ok-tab !h-8 ${i === 2 || i === 3 ? "hidden sm:inline-flex" : ""}`} data-active={i === 0}>
            {m}
          </li>
        ))}
      </ul>
      <div className="mt-3 flex items-center gap-3 rounded-[var(--r-track)] bg-[var(--surface)] py-2 pl-3 pr-2 shadow-[0_0_0_1px_var(--line-strong),0_0_0_4px_var(--accent-ring)]">
        <span className="ok-chip hidden shrink-0 rounded-[6px] bg-[var(--surface-2)] px-1.5 py-1 !text-[var(--muted)] sm:inline-block" aria-hidden="true">
          ⌘K
        </span>
        <p className="ok-typing min-w-0 flex-1 truncate">
          <span className="sr-only">Search: </span>
          {typed}
          {cursor && <span className="ok-cursor ml-[2px] inline-block h-[18px] w-[2px] translate-y-[3px] bg-[var(--accent)]" aria-hidden="true" />}
          {!typed && !cursor && <span className="text-[var(--subtle)]">Search nine markets</span>}
        </p>
        <span
          className="flex h-10 w-12 shrink-0 items-center justify-center rounded-[8px] bg-[var(--accent)] text-[var(--accent-ink)] transition-[background-color,transform] duration-200"
          style={{ background: pressed ? "var(--accent-hover)" : undefined, transform: pressed ? "scale(0.94)" : "none" }}
          aria-hidden="true"
        >
          <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
            <path d="M4 10h11M11 5l5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
    </div>
  );
}

function CandleChart({ candles, lit }: { candles: Candle[]; lit: number }) {
  const W = 520;
  const H = 168;
  const step = W / CELLS;
  const lo = Math.min(...candles.map((c) => c.l)) - 2;
  const hi = Math.max(...candles.map((c) => c.h)) + 2;
  const y = (v: number) => H - 6 - ((v - lo) / (hi - lo)) * (H - 22);
  const sma = candles.map((_, i) => {
    const from = Math.max(0, i - 4);
    const win = candles.slice(from, i + 1);
    return win.reduce((a, c) => a + c.c, 0) / win.length;
  });
  const ema: number[] = [];
  candles.forEach((c, i) => ema.push(i === 0 ? c.c : ema[i - 1] + (2 / 10) * (c.c - ema[i - 1])));
  const shown = Math.max(1, lit);
  const pts = (arr: number[]) =>
    arr
      .slice(0, shown)
      .map((v, i) => `${(i * step + step / 2).toFixed(1)},${y(v).toFixed(1)}`)
      .join(" ");
  const spread = (hi - lo) * 0.12;
  const upper = sma.map((v) => v + spread);
  const lower = sma.map((v) => v - spread);
  const band = `${pts(upper)} ${lower
    .slice(0, shown)
    .map((v, i) => `${(i * step + step / 2).toFixed(1)},${y(v).toFixed(1)}`)
    .reverse()
    .join(" ")}`;

  return (
    <div className="relative mt-3">
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} preserveAspectRatio="none" role="img" aria-label="Illustrative daily candles with SMA, EMA and Bollinger bands">
        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} x1="0" x2={W} y1={H * f} y2={H * f} style={{ stroke: "var(--line)" }} vectorEffect="non-scaling-stroke" />
        ))}
        {lit > 1 && (
          <>
            <polygon points={band} style={{ fill: "var(--accent)" }} fillOpacity="0.06" />
            <polyline points={pts(upper)} fill="none" style={{ stroke: "var(--tint-4)" }} strokeWidth="1" strokeDasharray="2 3" vectorEffect="non-scaling-stroke" />
            <polyline points={pts(lower)} fill="none" style={{ stroke: "var(--tint-4)" }} strokeWidth="1" strokeDasharray="2 3" vectorEffect="non-scaling-stroke" />
          </>
        )}
        {candles.map((c, i) => {
          if (i >= lit) return null;
          const x = i * step + step / 2;
          const up = c.c >= c.o;
          const top = y(Math.max(c.o, c.c));
          const bot = y(Math.min(c.o, c.c));
          return (
            <g key={i}>
              <line x1={x} x2={x} y1={y(c.h)} y2={y(c.l)} style={{ stroke: "var(--accent)" }} strokeWidth="1" vectorEffect="non-scaling-stroke" />
              <rect
                x={x - step * 0.3}
                y={top}
                width={step * 0.6}
                height={Math.max(1.5, bot - top)}
                style={{ fill: up ? "var(--accent)" : "var(--surface)", stroke: "var(--accent)" }}
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
            </g>
          );
        })}
        {lit > 1 && (
          <>
            <polyline points={pts(sma)} fill="none" style={{ stroke: "var(--ink)" }} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
            <polyline points={pts(ema)} fill="none" style={{ stroke: "var(--tint-5)" }} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          </>
        )}
      </svg>
      <div className="pointer-events-none absolute left-0 top-0 flex gap-3">
        <span className="ok-axis flex items-center gap-1.5">
          <span className="h-[2px] w-3 bg-[var(--ink)]" aria-hidden="true" />
          SMA
        </span>
        <span className="ok-axis flex items-center gap-1.5">
          <span className="h-[2px] w-3 bg-[var(--tint-5)]" aria-hidden="true" />
          EMA
        </span>
        <span className="ok-axis flex items-center gap-1.5">
          <span className="h-0 w-3 border-t border-dashed border-[var(--tint-4)]" aria-hidden="true" />
          Bollinger
        </span>
      </div>
    </div>
  );
}

function AlertEmail({ stock, parts, animated, cycle }: { stock: Stock; parts: number; animated: boolean; cycle: number }) {
  const show = (n: number) => (n < parts ? (animated ? "ok-reveal" : "") : "invisible");
  return (
    <div className="rounded-[var(--r-track)] bg-[var(--surface)] px-4 py-4 shadow-[0_0_0_1px_var(--line-strong)] sm:px-5" aria-label={`Your alert email for ${stock.sym}, illustrative values`}>
      <div key={`h-${cycle}`} className={`flex items-center justify-between gap-3 ${show(0)}`}>
        <p className="ok-meta truncate">OpenStock Alerts → you</p>
        <span className="ok-pill ok-pill-rose shrink-0">Your alert</span>
      </div>
      <p key={`s-${cycle}`} className={`mt-2 font-[family-name:var(--font-text)] text-[16px] font-semibold leading-[22px] text-[var(--ink)] ${show(1)}`}>
        {stock.sym} crossed above its 50-day average
      </p>
      <dl key={`v-${cycle}`} className={`mt-3 grid grid-cols-2 gap-2 ${show(2)}`}>
        <div className="rounded-[var(--r-tab)] bg-[var(--surface-2)] px-3 py-2">
          <dt className="ok-axis">Price</dt>
          <dd className="ok-num text-[18px] leading-[26px] text-[var(--ink)]">{stock.price}</dd>
        </div>
        <div className="rounded-[var(--r-tab)] bg-[var(--surface-2)] px-3 py-2">
          <dt className="ok-axis">SMA 50</dt>
          <dd className="ok-num text-[18px] leading-[26px] text-[var(--ink)]">{stock.avg}</dd>
        </div>
      </dl>
      <div key={`n-${cycle}`} className={`mt-3 flex flex-wrap items-center justify-between gap-3 ${show(3)}`}>
        <p className="ok-meta">Checked every 5 minutes.</p>
        <span className={`inline-flex h-8 items-center rounded-[8px] bg-[var(--accent)] px-3 font-[family-name:var(--font-text)] text-[13px] font-medium text-[var(--accent-ink)] ${parts > 4 ? "" : "invisible"}`}>
          Open {stock.sym} →
        </span>
      </div>
    </div>
  );
}
