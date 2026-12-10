"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { useLiveQuotes, type LiveQuote } from "@/hooks/useLiveQuotes";
import { isRealtime } from "@/lib/market-data";
import { formatPrice } from "@/lib/utils";
import { Change } from "@/components/concept/redesign-app/ui";
import { cx, paths } from "@/components/concept/redesign-app/lib";

const amount = (v: number) => v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: v < 1 ? 4 : 2 });

/** Briefly underlines a number in cobalt when it changes (the app's PriceFlash, one hue). */
function useFlash(value?: number | null) {
  const prev = useRef(value);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const before = prev.current;
    prev.current = value;
    if (value == null || before == null || value === before) return;
    setOn(true);
    const t = setTimeout(() => setOn(false), 900);
    return () => clearTimeout(t);
  }, [value]);
  return on ? "bg-[var(--tint-1)]" : "";
}

/** "Live · 15s" in realtime mode, otherwise the time of the last trade (components/DataFreshness.tsx). */
export function Freshness({ tradeTime, className }: { tradeTime?: number; className?: string }) {
  const t = useTranslations("DataFreshness");
  const locale = useLocale();
  const [asOf, setAsOf] = useState<string | null>(null);
  useEffect(() => {
    setAsOf(tradeTime ? new Date(tradeTime * 1000).toLocaleString(locale, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : null);
  }, [tradeTime, locale]);
  if (isRealtime) {
    return (
      <span className={cx("ok-meta inline-flex items-center gap-1.5 !text-[12px]", className)}>
        <span className="fa-live size-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" /> {t("live")}
      </span>
    );
  }
  return <span className={cx("ok-meta !text-[12px]", className)}>{asOf ? t("asOf", { time: asOf }) : t("delayed")}</span>;
}

/** A pulse tile priced from our quote cache; in realtime mode it refreshes (the app's PulseTile). */
export function LivePulseTile({ symbol, label, initial, dark }: { symbol: string; label: string; initial: LiveQuote | null; dark?: boolean }) {
  const t = useTranslations("PulseTile");
  const live = useLiveQuotes([symbol]);
  const q = live[symbol] ?? initial;
  const crypto = symbol.startsWith("BINANCE:");
  const flash = useFlash(q?.c);
  return (
    <PulseBody
      href={paths.stock(symbol)}
      label={label}
      tag={symbol.replace("BINANCE:", "")}
      price={q?.c ? (crypto ? `${amount(q.c)} USDT` : `$${amount(q.c)}`) : "—"}
      change={q?.c ? q.dp : null}
      foot={q?.c ? t("vsPrevClose", { change: `${(q.d ?? 0) > 0 ? "+" : ""}${amount(q.d ?? 0)}` }) : t("unavailable")}
      flash={flash}
      dark={dark}
    />
  );
}

export function PulseBody({ href, label, tag, price, change, foot, flash, dark }: { href?: string; label: string; tag: string; price: string; change?: number | null; foot: string; flash?: string; dark?: boolean }) {
  const body = (
    <>
      <span className="flex items-center justify-between gap-2">
        <span className={cx("truncate font-[family-name:var(--font-text)] text-[13px]", dark ? "text-[var(--t-muted)]" : "text-[var(--muted)]")}>{label}</span>
        <span className={cx("shrink-0 font-[family-name:var(--font-mono)] text-[11px]", dark ? "text-[var(--t-faint)]" : "text-[var(--muted)]")}>{tag}</span>
      </span>
      <span className={cx("mt-2 block truncate rounded-[6px] font-[family-name:var(--font-data)] text-[26px] font-black leading-[32px] tracking-[-1px] transition-colors duration-500", dark ? "text-white" : "text-black", flash)}>{price}</span>
      <span className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
        <Change value={change} />
        <span className={cx("truncate font-[family-name:var(--font-text)] text-[12px] tabular-nums", dark ? "text-[var(--t-faint)]" : "text-[var(--muted)]")}>{foot}</span>
      </span>
    </>
  );
  const cls = cx("block min-w-0 rounded-[14px] p-3.5 transition-colors", dark ? "bg-[var(--t-panel)] hover:bg-[#17171a]" : "bg-white hover:bg-[#f8faff]");
  return href ? <Link href={href} className={cls}>{body}</Link> : <div className={cls}>{body}</div>;
}

/** The stock page's big price: Doto figure, change and freshness, refreshed in realtime mode (StockLivePrice). */
export function LivePrice({ symbol, initial, currency }: { symbol: string; initial: LiveQuote | null; currency: string }) {
  const live = useLiveQuotes([symbol]);
  const q = live[symbol] ?? initial;
  const flash = useFlash(q?.c);
  return (
    <div className="min-w-0">
      <p className={cx("ok-figure rounded-[8px] !text-[48px] !leading-[52px] transition-colors duration-500 md:!text-[60px] md:!leading-[64px]", flash)}>{q?.c ? formatPrice(q.c, currency) : "—"}</p>
      <p className="mt-2 flex flex-wrap items-center gap-2">
        <Change value={q?.dp} />
        {q?.d != null && <span className="ok-meta po-num">{`${q.d > 0 ? "+" : ""}${q.d.toFixed(2)}`}</span>}
        <Freshness tradeTime={q?.t} />
      </p>
    </div>
  );
}
