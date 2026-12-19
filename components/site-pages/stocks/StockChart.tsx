"use client";

// The big area of a stock page: TradingView's chart, with a range switch and the app's indicator picks (the same browser
// key as the app's stock page, so they carry over). Exchanges TradingView refuses in embeds never get here.

import { useEffect, useRef, useState, type FocusEvent, type KeyboardEvent } from "react";
import TradingViewWidget from "@/components/TradingViewWidget";
import { Segmented, TextLink } from "@/components/site/controls";
import { CANDLE_CHART_WIDGET_CONFIG, COMPANY_FINANCIALS_WIDGET_CONFIG } from "@/lib/constants";

// Each range with the bar size TradingView uses for it anyway
const FRAMES = [
  { value: "1D", label: "1D", interval: "5", range: "1D" },
  { value: "5D", label: "5D", interval: "30", range: "5D" },
  { value: "1M", label: "1M", interval: "60", range: "1M" },
  { value: "3M", label: "3M", interval: "60", range: "3M" },
  { value: "1Y", label: "1Y", interval: "D", range: "12M" },
  { value: "5Y", label: "5Y", interval: "W", range: "60M" },
] as const;
type Frame = (typeof FRAMES)[number];
// TradingView serves these end of day only in embeds: shorter ranges show "Only D, W, M intervals"
const END_OF_DAY = new Set(["GPW"]);
const framesFor = (tvSymbol: string): ReadonlyArray<Frame> => (END_OF_DAY.has(tvSymbol.split(":")[0]) ? FRAMES.slice(4) : FRAMES);

const INDICATORS = [
  ["STD;SMA", "SMA"], ["STD;EMA", "EMA"], ["STD;Bollinger_Bands", "Bollinger"], ["STD;VWAP", "VWAP"],
  ["STD;RSI", "RSI"], ["STD;MACD", "MACD"], ["STD;Stochastic", "Stochastic"], ["STD;Average_True_Range", "ATR"],
] as const;
const STUDIES_KEY = "openstock:chart-indicators";
const FRAME_KEY = "openstock:trader-frame";

const read = (key: string): unknown => {
  try {
    return JSON.parse(window.localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
};
const write = (key: string, value: unknown) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Kept for this visit only.
  }
};

type Choice = { readonly frame: Frame["value"]; readonly studies: ReadonlyArray<string>; readonly narrow?: boolean };
const usual = (frames: ReadonlyArray<Frame>): Choice => ({ frame: (frames.find((each) => each.value === "3M") ?? frames[0]).value, studies: [] });
function saved(frames: ReadonlyArray<Frame>): Choice {
  const frame = read(FRAME_KEY);
  const studies = read(STUDIES_KEY);
  return {
    frame: frames.find((each) => each.value === frame)?.value ?? usual(frames).frame,
    studies: Array.isArray(studies) ? INDICATORS.map(([id]) => id as string).filter((id) => studies.includes(id)) : [],
    narrow: window.innerWidth < 640, // phones: no drawing toolbar, the candles get the width
  };
}

function Indicators({ chosen, onToggle }: { readonly chosen: ReadonlyArray<string>; readonly onToggle: (id: string) => void }) {
  const menu = useRef<HTMLDetailsElement>(null);
  const close = () => {
    if (menu.current) menu.current.open = false;
  };
  const leave = (event: FocusEvent) => {
    if (!event.currentTarget.contains(event.relatedTarget)) close();
  };
  const escape = (event: KeyboardEvent) => {
    if (event.key !== "Escape") return;
    close();
    menu.current?.querySelector("summary")?.focus();
  };
  return (
    <details ref={menu} onBlur={leave} onKeyDown={escape} className="relative">
      <summary className="os-btn os-btn--secondary list-none [&::-webkit-details-marker]:hidden">
        Indicators{chosen.length > 0 && <span className="os-mono text-[var(--accent)]">{chosen.length}</span>}
      </summary>
      {/* tabIndex: a press inside keeps the focus in, so it doesn't close the menu */}
      <div tabIndex={-1} className="absolute right-0 top-[calc(100%+8px)] z-20 w-56 rounded-[var(--radius-control)] border border-[var(--line-strong)] bg-[var(--surface)] p-1 outline-none">
        {INDICATORS.map(([id, label]) => (
          <label key={id} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-[var(--radius-control)] px-3 text-[16px] hover:bg-[var(--control)] has-[:focus-visible]:bg-[var(--control)]">
            <input type="checkbox" checked={chosen.includes(id)} onChange={() => onToggle(id)} className="size-4 accent-[var(--accent)]" />
            {label}
          </label>
        ))}
      </div>
    </details>
  );
}

export default function StockChart({ tvSymbol, tvHref }: { readonly tvSymbol: string; readonly tvHref: string }) {
  // The embed must mount once, at hydration, with the saved settings: mounting it again before TradingView's script has
  // loaded makes that script run against a removed node. It renders the same DOM whatever the settings, so they are read
  // at hydration; the buttons, which do render them, catch up in an effect so the server HTML still matches.
  const frames = framesFor(tvSymbol);
  const [initial] = useState<Choice | null>(() => (typeof window === "undefined" ? null : saved(frames)));
  const [shown, setShown] = useState<Choice>(() => usual(frames));
  const [touched, setTouched] = useState(false);
  useEffect(() => {
    if (initial) setShown(initial);
  }, [initial]);

  const now = touched ? shown : (initial ?? shown);
  const choose = (change: Partial<Choice>) => {
    const next = { ...now, ...change };
    setShown(next);
    setTouched(true);
    write(FRAME_KEY, next.frame);
    write(STUDIES_KEY, next.studies);
  };
  const frame = frames.find((each) => each.value === now.frame) ?? frames[0];

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] p-2 min-[768px]:px-3">
        <Segmented label="Chart range" options={frames} value={shown.frame} onChange={(value) => choose({ frame: value })} className="sk-ranges" />
        <div className="flex items-center gap-4 max-[639px]:w-full max-[639px]:justify-between">
          <TextLink href={tvHref} className="os-label max-[639px]:ml-2">Open on TradingView</TextLink>
          <Indicators chosen={shown.studies} onToggle={(id) => choose({ studies: now.studies.includes(id) ? now.studies.filter((each) => each !== id) : [...now.studies, id] })} />
        </div>
      </div>
      <div className="sk-chart">
        <TradingViewWidget
          scriptUrl="https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js"
          config={{
            ...CANDLE_CHART_WIDGET_CONFIG(tvSymbol),
            interval: frame.interval,
            range: frame.range,
            studies: now.studies,
            ...(now.narrow ? { hide_side_toolbar: true } : {}),
            details: false, // the figures around the chart already have these
            hide_top_toolbar: true, // the switch and the menu above replace it
          }}
          allowExpand
        />
      </div>
    </>
  );
}

/** The financials widget: every figure at once, or cards to swipe on a phone, where its two columns cut their labels. */
export function Financials({ tvSymbol }: { readonly tvSymbol: string }) {
  const [phone] = useState(() => typeof window !== "undefined" && window.innerWidth < 640); // same DOM either way
  return (
    <TradingViewWidget
      scriptUrl="https://s3.tradingview.com/external-embedding/embed-widget-financials.js"
      config={{ ...COMPANY_FINANCIALS_WIDGET_CONFIG(tvSymbol), displayMode: phone ? "compact" : "regular" }}
      height={464}
    />
  );
}
