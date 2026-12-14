"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { useLiveQuotes, type LiveQuote } from "@/hooks/useLiveQuotes";
import { isRealtime } from "@/lib/market-data";
import { Change } from "@/components/concept/redesign-app/ui";
import { amount, cx, paths } from "@/components/concept/redesign-app/lib";

/** Briefly tints a number when it changes (the app's PriceFlash). */
export function useFlash(value?: number | null) {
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
  return on ? "bg-[var(--accent-soft)]" : "";
}

/** "Live · 15s" in realtime mode, otherwise when prices were last refreshed (components/DataFreshness.tsx). */
export function Freshness({ tradeTime, className }: { tradeTime?: number; className?: string }) {
  const t = useTranslations("DataFreshness");
  const locale = useLocale();
  const [asOf, setAsOf] = useState<string | null>(null);
  useEffect(() => {
    setAsOf(tradeTime ? new Date(tradeTime * 1000).toLocaleString(locale, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : null);
  }, [tradeTime, locale]);
  if (isRealtime) {
    return (
      <span className={cx("fa-card-sub inline-flex items-center gap-1.5", className)}>
        <span className="fa-live fa-dot is-open" aria-hidden="true" /> {t("live")}
      </span>
    );
  }
  return <span className={cx("fa-card-sub", className)}>{asOf ? t("asOf", { time: asOf }) : t("delayed")}</span>;
}

/** An index tile priced from our quote cache; in realtime mode it refreshes (the app's PulseTile). */
export function LivePulseTile({ symbol, label, initial }: { symbol: string; label: string; initial: LiveQuote | null }) {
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
      price={q?.c ? (crypto ? amount(q.c) : `$${amount(q.c)}`) : "—"}
      change={q?.c ? q.dp : null}
      foot={q?.c ? `${(q.d ?? 0) > 0 ? "+" : ""}${amount(q.d ?? 0)}` : t("unavailable")}
      flash={flash}
    />
  );
}

export function PulseBody({ href, label, tag, price, change, foot, flash }: { href?: string; label: string; tag: string; price: string; change?: number | null; foot: string; flash?: string }) {
  const body = (
    <>
      <span className="flex items-baseline justify-between gap-2">
        <span className="truncate text-[13px] font-medium text-[var(--body)]">{label}</span>
        <span className="ok-num shrink-0 text-[11px] text-[var(--subtle)]">{tag}</span>
      </span>
      <span className={cx("ok-num mt-1 block truncate rounded-[4px] text-[20px] font-semibold leading-[28px] text-[var(--ink)] transition-colors duration-500", flash)}>{price}</span>
      <span className="mt-1 flex items-center justify-between gap-2">
        <Change value={change} />
        <span className="ok-num truncate text-[12px] text-[var(--subtle)]">{foot}</span>
      </span>
    </>
  );
  return href ? <Link href={href} className="fa-tile">{body}</Link> : <div className="fa-tile">{body}</div>;
}
