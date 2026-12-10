"use client";

import { useEffect, useRef, useState } from "react";
import { motionGate } from "@/components/concept/landing-fusion/ui/shared/motion-gate";

/* The live run: Cmd-K search types a name, the stock opens as a tab,
   its candles and indicators load, and an alert fires. Every price is illustrative. */

type Stock = { q: string; sym: string; name: string; market: string; exch: string; price: string; avg: string; seed: number };

// Prices and averages are illustrative.
const STOCKS: Stock[] = [
  { q: "nvidia", sym: "NVDA", name: "NVIDIA Corp", market: "US", exch: "NASDAQ", price: "$182.40", avg: "$176.90", seed: 3 },
  { q: "reliance", sym: "RELIANCE", name: "Reliance Industries", market: "India", exch: "NSE", price: "₹1,412.60", avg: "₹1,388.20", seed: 7 },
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
const ROW_PL = [78, 68, 58, 48, 38];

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
    <div ref={rootRef} className="mt-10">
      <div className="hero-ab">
        {/* Panel A: the input */}
        <div className="ok-slant hero-a">
          <div className="ok-slant-in">
            <div className="ok-halftone ok-halftone-bl" aria-hidden="true" />
            <DemoObject typed={st.typed} cursor={st.cursor && animated} pressed={st.pressed} showSfx={st.pressed || !animated} />
            <div className="relative mt-6">
              <p className="ok-chip">Open tabs</p>
              <div className="mt-2 w-fit max-w-full rounded-[var(--r-track)] bg-white">
              <ul className="ok-track overflow-hidden" aria-label="Open stock tabs">
                {st.tabs.map((t, idx) => {
                  const active = idx === st.tabs.length - 1;
                  return (
                    <li key={t} className={`ok-tab ${animated && active ? "ok-feed" : ""}`} data-active={active}>
                      <span aria-hidden="true" className="inline-block h-[7px] w-[7px] rounded-full" style={{ background: active ? "var(--accent)" : "var(--tint-4)" }} />
                      {t}
                    </li>
                  );
                })}
              </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Panel B: the answer */}
        <div className="ok-slant hero-b">
          <div className="ok-slant-in">
            <div className="ok-halftone ok-halftone-tr" aria-hidden="true" />
            <div className="hero-b-top relative">
              <div className="flex items-center justify-between gap-3">
                <svg width={CELLS * 14.41} height="15" viewBox={`0 0 ${CELLS * 14.41} 15`} className="max-w-[70%]" aria-hidden="true">
                  {Array.from({ length: CELLS }, (_, d) =>
                    d < st.lit ? (
                      <circle key={d} cx={7.2 + d * 14.41} cy="7.5" r="4.62" fill="#2563eb" />
                    ) : (
                      <circle key={d} cx={7.2 + d * 14.41} cy="7.5" r="3.5" fill="none" stroke="#2563eb" strokeOpacity="0.6" strokeWidth="1" />
                    ),
                  )}
                </svg>
                <span className="ok-axis whitespace-nowrap">{stock.sym} · 1D</span>
              </div>
              <CandleChart candles={candles} lit={st.lit} />
            </div>
            <ul className={`relative mt-3 flex flex-col gap-[3px] rounded-[var(--r-tab)] bg-[var(--bg)] py-2 pr-3 shadow-[0_0_0_1px_rgba(0,0,0,0.08)] ${animated && st.cycle > 1 ? "ok-xfade" : ""}`} key={`rows-${st.cycle > 1 ? st.cycle : 0}`} aria-label="What loaded">
              {rows.map((r, idx) =>
                idx < st.rows ? (
                  <li
                    key={idx}
                    className={`hero-row flex items-center justify-between gap-3 ${animated && st.cycle <= 1 ? "ok-feed" : ""}`}
                    style={{ ["--row-pl" as string]: `${ROW_PL[idx]}px` }}
                  >
                    <div className="min-w-0">
                      <p className="ok-ui truncate">{r.t}</p>
                      <p className="ok-meta truncate">{r.src}</p>
                    </div>
                    <span className="ok-pill min-w-[60px]">{idx < st.ok ? r.ok : "…"}</span>
                  </li>
                ) : (
                  <li key={idx} className="h-[40.2px]" aria-hidden="true" />
                ),
              )}
            </ul>
          </div>
        </div>
      </div>

      {/* Panel C: the proof */}
      <div className="ok-slant hero-c">
        <div className="ok-slant-in">
          <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,691fr)_minmax(0,357fr)] lg:items-center">
            <div className="relative">
              <AlertEmail stock={stock} parts={st.code} animated={animated} cycle={st.cycle} />
              {st.bubble && (
                <div className={`absolute -top-5 right-3 sm:right-6 ${animated ? "ok-pop" : ""}`} aria-hidden="true">
                  <div className="relative border-2 border-black bg-white px-3 py-1 font-[family-name:var(--font-display)] text-[22px] leading-[24px] text-black">
                    ALERT FIRED. EMAIL SENT.
                    <span className="absolute -bottom-[11px] left-4 h-0 w-0 border-l-[2px] border-r-[12px] border-t-[11px] border-l-transparent border-r-transparent border-t-black" />
                    <span className="absolute -bottom-[7px] left-[18px] h-0 w-0 border-r-[8px] border-t-[7px] border-r-transparent border-t-white" />
                  </div>
                </div>
              )}
            </div>
            <div>
              <p className="ok-chip">What it costs</p>
              <p className="ok-figure mt-3 h-[72px]" aria-label="$0 a month">
                <span className="relative inline-block">
                  <span className="opacity-20" aria-hidden="true">$0</span>
                  <span className={`absolute inset-0 ${st.figure ? (animated ? "ok-light" : "") : "invisible"}`} aria-hidden="true">$0</span>
                </span>
              </p>
              <p className="ok-body mt-3">
                a month for the search, charts, research and alerts above. A Bloomberg Terminal seat runs about $30k a year.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function DemoObject({ typed, cursor, pressed, showSfx }: { typed: string; cursor: boolean; pressed: boolean; showSfx: boolean }) {
  return (
    <div className="relative rounded-[var(--r-ring)] bg-[var(--accent-ring)] p-[5px] sm:p-[7.2px]">
      <div className="relative rounded-[var(--r-frame)] bg-[var(--accent)] px-3 py-4 sm:px-[43.2px] sm:py-9">
        <div className="ok-dotgrid-white absolute inset-0 rounded-[var(--r-frame)]" aria-hidden="true" />
        <div className="relative rounded-[var(--r-inner)] bg-[var(--tint-6)] p-[5px] sm:p-[7.2px]">
          <div className="rounded-[var(--r-card)] bg-white">
            <div className="px-3 pt-3">
              <ul className="ok-track" aria-label="Modes">
                {MODES.map((m, i) => (
                  <li key={m} className={`ok-tab ${i === 2 || i === 3 ? "hidden sm:inline-flex" : ""}`} data-active={i === 0}>
                    {m}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex items-center gap-3 py-3 pl-4 pr-3 sm:pl-[22px]">
              <span className="ok-chip hidden shrink-0 rounded-[7.2px] bg-[var(--tab-track)] px-2 py-1.5 sm:inline-block" aria-hidden="true">
                ⌘K
              </span>
              <p className="ok-typing min-w-0 flex-1 truncate">
                <span className="sr-only">Search: </span>
                {typed}
                {cursor && <span className="ok-cursor ml-[2px] inline-block h-[20px] w-[10px] translate-y-[3px] bg-black" aria-hidden="true" />}
              </p>
              <div className="relative shrink-0">
                <span
                  className="flex h-[46px] w-[64px] items-center justify-center rounded-[var(--r-track)] bg-[var(--accent)] text-white transition-[filter,transform] duration-[260ms]"
                  style={{ filter: pressed ? "brightness(0.72)" : "none", transform: pressed ? "scale(0.96)" : "none" }}
                  aria-hidden="true"
                >
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M4 10h11M11 5l5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
                  </svg>
                </span>
                {showSfx && (
                  <span className="ok-sfx ok-pop pointer-events-none absolute -right-4 -top-6" aria-hidden="true">
                    CLICK
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function CandleChart({ candles, lit }: { candles: Candle[]; lit: number }) {
  const W = 410;
  const H = 116;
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

  return (
    <div className="ok-dotgrid ok-dotgrid-fade relative mt-3 rounded-[var(--r-tab)]">
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={H} preserveAspectRatio="none" role="img" aria-label="Illustrative daily candles with SMA, EMA and Bollinger bands">
        {lit > 1 && (
          <>
            <polyline points={pts(upper)} fill="none" stroke="#92b1f5" strokeWidth="1" strokeDasharray="2 3" vectorEffect="non-scaling-stroke" />
            <polyline points={pts(lower)} fill="none" stroke="#92b1f5" strokeWidth="1" strokeDasharray="2 3" vectorEffect="non-scaling-stroke" />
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
              <line x1={x} x2={x} y1={y(c.h)} y2={y(c.l)} stroke="#2563eb" strokeWidth="1" vectorEffect="non-scaling-stroke" />
              <rect
                x={x - step * 0.3}
                y={top}
                width={step * 0.6}
                height={Math.max(1.5, bot - top)}
                fill={up ? "#2563eb" : "#ffffff"}
                stroke="#2563eb"
                strokeWidth="1"
                vectorEffect="non-scaling-stroke"
              />
            </g>
          );
        })}
        {lit > 1 && (
          <>
            <polyline points={pts(sma)} fill="none" stroke="#000000" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
            <polyline points={pts(ema)} fill="none" stroke="#5182ef" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          </>
        )}
      </svg>
      <div className="pointer-events-none absolute left-2 top-1 flex gap-3">
        <span className="ok-axis">SMA</span>
        <span className="ok-axis">EMA</span>
        <span className="ok-axis">Illustrative</span>
      </div>
    </div>
  );
}

function AlertEmail({ stock, parts, animated, cycle }: { stock: Stock; parts: number; animated: boolean; cycle: number }) {
  const show = (n: number) => (n < parts ? (animated ? "ok-reveal" : "") : "invisible");
  return (
    <div className="po-mat" aria-label={`Alert email for ${stock.sym}, illustrative values`}>
      <div className="po-card px-5 py-4 sm:px-6">
        <div key={`h-${cycle}`} className={`flex items-center justify-between gap-3 ${show(0)}`}>
          <p className="ok-meta truncate">From OpenStock Alerts · to you</p>
          <span className="ok-pill shrink-0">Triggered</span>
        </div>
        <p key={`s-${cycle}`} className={`mt-2 font-[family-name:var(--font-text)] text-[18px] font-[450] leading-[24px] text-black ${show(1)}`}>
          Price Alert: {stock.sym} crossed above its 50-day average
        </p>
        <div key={`v-${cycle}`} className={`mt-4 grid grid-cols-2 gap-2 ${show(2)}`}>
          <div className="rounded-[var(--r-tab)] bg-[var(--panel-fill)] px-3 py-2">
            <p className="ok-axis">Current price</p>
            <p className="po-num font-[family-name:var(--font-text)] text-[22px] font-[450] leading-[28px] text-black">{stock.price}</p>
          </div>
          <div className="rounded-[var(--r-tab)] bg-[var(--panel-fill)] px-3 py-2">
            <p className="ok-axis">SMA 50</p>
            <p className="po-num font-[family-name:var(--font-text)] text-[22px] font-[450] leading-[28px] text-black">{stock.avg}</p>
          </div>
        </div>
        <p key={`n-${cycle}`} className={`ok-meta mt-3 ${show(3)}`}>Checked every 5 minutes. Values illustrative.</p>
        <div key={`b-${cycle}`} className={`mt-3 ${show(4)}`}>
          <span className="inline-flex h-9 items-center rounded-[var(--r-track)] bg-[var(--accent)] px-4 font-[family-name:var(--font-text)] text-[14px] leading-[22px] text-white">
            Open {stock.sym} in OpenStock
          </span>
        </div>
      </div>
    </div>
  );
}
