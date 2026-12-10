"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { MARKETS, MARKET_COOKIE, isMarketOpen, type MarketId } from "@/lib/markets";
import { TvWidget } from "@/components/concept/redesign-app/client";
import { BASE, VIEW_COOKIE, cx, paths, words } from "@/components/concept/redesign-app/lib";

type PanelId = "chart" | "wl" | "heat" | "mov" | "quotes" | "news";
type Slot = { title: string; sub?: string; node: ReactNode };

type Props = {
  market: { id: MarketId; name: string };
  pulse: ReactNode;
  // The chart's choices: the market's headline symbols TradingView will chart in an embed
  charts: { symbol: string; label: string; config: Record<string, unknown> }[];
  chartBlocked?: { body: string; href: string; cta: string };
  watchlist: { symbol: string; company: string }[];
  watchlistConfig: Record<string, unknown> | null;
  heat: Slot;
  movers: Slot;
  quotes: Slot | null;
  news: Slot;
  labels: { watchlistTitle: string; open: string };
};

const FNS: { id: PanelId; code: string }[] = [
  { id: "chart", code: "GP" },
  { id: "wl", code: "WL" },
  { id: "heat", code: "HM" },
  { id: "mov", code: "MOV" },
  { id: "quotes", code: "Q" },
  { id: "news", code: "N" },
];
const ALIASES: Record<string, PanelId> = { GP: "chart", CHART: "chart", WL: "wl", HM: "heat", HEAT: "heat", MOV: "mov", Q: "quotes", QUOTES: "quotes", N: "news", NEWS: "news" };

/**
 * The dashboard's Terminal view: the concept/terminal layout (command line, market clocks, function bar, a hairline
 * grid of panels in one black card) filled with the dashboard's real feeds. Nothing here polls: the panels are the
 * same server-rendered tiles and TradingView embeds the Simple view shows, and the clocks tick in the browser.
 */
export default function Terminal({ market, pulse, charts, chartBlocked, watchlist, watchlistConfig, heat, movers, quotes, news, labels }: Props) {
  const w = words(useLocale());
  const router = useRouter();
  const [chart, setChart] = useState(0);
  const [cmd, setCmd] = useState("");
  const [sel, setSel] = useState(0);
  const [open, setOpen] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [active, setActive] = useState<PanelId | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const titles: Record<PanelId, string> = { chart: w.chart, wl: labels.watchlistTitle, heat: heat.title, mov: movers.title, quotes: quotes?.title ?? "", news: news.title };
  const fns = FNS.filter((f) => f.id !== "quotes" || quotes);

  const focusPanel = (id: PanelId) => {
    setActive(id);
    document.getElementById(`tp-${id}`)?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setActive(null), 1600);
  };

  const goMarket = (id: MarketId) => {
    document.cookie = `${MARKET_COOKIE}=${id}; path=/; max-age=31536000; samesite=lax`;
    router.push(`${paths.dashboard}?market=${id}&view=terminal`);
  };

  const q = cmd.trim().toUpperCase().replace(/\s*<?GO>?$/, "").trim();
  const suggestions = useMemo(() => {
    if (!q) return [];
    const out: { key: string; label: string; desc: string; meta: string }[] = [];
    for (const f of fns) if (f.code.startsWith(q) || titles[f.id].toUpperCase().startsWith(q)) out.push({ key: f.code, label: f.code, desc: titles[f.id], meta: w.functions });
    for (const m of MARKETS) if (m.short.toUpperCase().startsWith(q) || m.id.toUpperCase() === q) out.push({ key: `@${m.id}`, label: m.short.toUpperCase(), desc: m.name, meta: "MKT" });
    for (const s of watchlist) if (s.symbol.startsWith(q) || s.company.toUpperCase().includes(q)) out.push({ key: s.symbol, label: s.symbol, desc: s.company, meta: "WL" });
    return out.slice(0, 7);
    // titles is derived from props that don't change while typing
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, watchlist]);

  const run = (raw: string) => {
    const c = raw.trim().toUpperCase().replace(/\s*<?GO>?$/, "").trim();
    if (!c) return;
    setCmd("");
    setOpen(false);
    setErr(null);
    if (c.startsWith("@")) return goMarket(c.slice(1).toLowerCase() as MarketId);
    if (ALIASES[c] && (ALIASES[c] !== "quotes" || quotes)) return focusPanel(ALIASES[c]);
    const m = MARKETS.find((x) => x.short.toUpperCase() === c || x.id.toUpperCase() === c);
    if (m) return goMarket(m.id);
    if (/^[A-Z0-9.:\-]{1,20}$/.test(c)) return router.push(paths.stock(c));
    setErr(w.noMatch.replace("{q}", c));
    setTimeout(() => setErr(null), 2200);
  };

  // "/" focuses the command line from anywhere outside a field (⌘K stays the app-wide search)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (e.key !== "/" || tag === "INPUT" || tag === "TEXTAREA" || (e.target as HTMLElement).isContentEditable) return;
      e.preventDefault();
      input.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const current = charts[chart];

  return (
    <div className="fa-term" data-terminal>
      {/* Top bar: name, command line, clocks */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-3 pb-2 pt-2.5">
        <span className="shrink-0 rounded-[5px] border border-white/20 px-1.5 py-px font-[family-name:var(--font-mono)] text-[10px] tracking-[0.18em] text-[var(--t-muted)]">TERMINAL</span>
        <div className="relative order-last w-full xl:order-none xl:w-auto xl:min-w-[280px] xl:flex-1">
          <div className={cx("flex h-9 items-center gap-2 rounded-[9px] border bg-black px-3 transition-colors", open ? "border-[#5182ef]" : "border-white/15")}>
            <span className="font-[family-name:var(--font-mono)] text-[12px] text-[#93b4fb]" aria-hidden="true">&gt;</span>
            <input
              ref={input}
              value={cmd}
              onChange={(e) => { setCmd(e.target.value); setSel(0); setOpen(true); }}
              onFocus={() => setOpen(true)}
              onBlur={() => setTimeout(() => setOpen(false), 120)}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(s + 1, suggestions.length - 1)); }
                if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
                if (e.key === "Enter") run(suggestions[sel] && !/<?GO>?$/i.test(cmd.trim()) ? suggestions[sel].key : cmd);
                if (e.key === "Escape") { setCmd(""); input.current?.blur(); }
              }}
              placeholder={w.command}
              aria-label={w.commandLabel}
              role="combobox"
              aria-expanded={open && suggestions.length > 0}
              aria-controls="fa-cmd-list"
              aria-activedescendant={open && suggestions[sel] ? `fa-cmd-${sel}` : undefined}
              spellCheck={false}
              autoComplete="off"
              className="min-w-0 flex-1 bg-transparent font-[family-name:var(--font-mono)] text-[12.5px] uppercase tracking-wide text-white outline-none placeholder:normal-case placeholder:tracking-normal placeholder:text-[var(--t-faint)] focus-visible:!outline-none"
            />
            {err ? <span role="status" className="shrink-0 font-[family-name:var(--font-mono)] text-[10.5px] text-white">{err}</span> : <kbd className="hidden shrink-0 rounded-[4px] border border-white/15 px-1.5 font-[family-name:var(--font-mono)] text-[10px] text-[var(--t-faint)] sm:block">/</kbd>}
          </div>
          {open && suggestions.length > 0 && (
            <ul id="fa-cmd-list" role="listbox" aria-label={w.commandLabel} className="absolute inset-x-0 top-10 z-20 overflow-hidden rounded-[10px] border border-white/15 bg-[#141416] p-1 shadow-[0_18px_50px_rgba(0,0,0,0.6)]">
              {suggestions.map((s, i) => (
                <li key={s.key} id={`fa-cmd-${i}`} role="option" aria-selected={i === sel} onMouseDown={(e) => { e.preventDefault(); run(s.key); }} onMouseEnter={() => setSel(i)}
                  className={cx("flex cursor-pointer items-center gap-3 rounded-[7px] px-2.5 py-1.5", i === sel && "bg-white/[0.08]")}>
                  <span className="w-[64px] shrink-0 font-[family-name:var(--font-mono)] text-[12px] text-white">{s.label}</span>
                  <span dir="auto" className="min-w-0 flex-1 truncate font-[family-name:var(--font-text)] text-[12.5px] text-[var(--t-muted)]">{s.desc}</span>
                  <span className="font-[family-name:var(--font-mono)] text-[10px] text-[var(--t-faint)]">{s.meta}</span>
                  {i === sel && <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#93b4fb]">&lt;{w.go}&gt;</span>}
                </li>
              ))}
            </ul>
          )}
        </div>
        <Clocks label={w.clocks} words={{ open: w.open, closed: w.closed }} active={market.id} />
      </div>

      {/* Headline tiles, as the terminal's quote strip */}
      <div className="px-0.5 pb-1.5">{pulse}</div>

      {/* Function bar: every panel one press away without knowing the codes */}
      <nav aria-label={w.functions} className="flex items-center gap-1 overflow-x-auto px-1.5 pb-1.5 [scrollbar-width:none]">
        {fns.map((f) => (
          <button key={f.id} type="button" onClick={() => focusPanel(f.id)} aria-pressed={active === f.id} className="fa-tkey shrink-0">
            <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#93b4fb]">{f.code}</span>
            {titles[f.id]}
          </button>
        ))}
        <span className="ms-auto hidden shrink-0 pe-2 font-[family-name:var(--font-mono)] text-[10.5px] text-[var(--t-faint)] 2xl:block">{w.hint}</span>
      </nav>

      <div className="grid gap-1.5 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <Panel id="chart" code="GP" title={current ? `${w.chart} · ${current.label}` : w.chart} active={active === "chart"}
          right={charts.length > 1 ? (
            <div role="group" aria-label={w.chart} className="flex gap-0.5 rounded-[7px] bg-black p-0.5">
              {charts.map((c, i) => (
                <button key={c.symbol} type="button" aria-pressed={i === chart} onClick={() => setChart(i)}
                  className={cx("rounded-[5px] px-1.5 py-0.5 font-[family-name:var(--font-mono)] text-[10px] transition-colors", i === chart ? "bg-white/[0.12] text-white" : "text-[var(--t-faint)] hover:text-white")}>
                  {c.symbol.split(":").pop()}
                </button>
              ))}
            </div>
          ) : undefined}>
          {current ? (
            <TvWidget key={current.symbol} src="https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js" config={current.config} height={430} className="!rounded-none" />
          ) : chartBlocked ? (
            <div className="flex h-[430px] flex-col items-start justify-center gap-3 p-6">
              <p className="max-w-[420px] font-[family-name:var(--font-text)] text-[14px] text-[var(--t-muted)]">{chartBlocked.body}</p>
              <a href={chartBlocked.href} target="_blank" rel="noopener noreferrer" className="fa-tkey !bg-white/[0.08] !text-white">{chartBlocked.cta} ↗</a>
            </div>
          ) : null}
        </Panel>

        <Panel id="wl" code="WL" title={labels.watchlistTitle} active={active === "wl"}
          right={<Link href={paths.watchlist} className="font-[family-name:var(--font-mono)] text-[10.5px] text-[#93b4fb] hover:underline">{labels.open} →</Link>}>
          {watchlistConfig ? (
            <>
              <ul className="flex flex-wrap gap-1 px-2.5 pt-2.5">
                {watchlist.map((s) => (
                  <li key={s.symbol}>
                    <Link href={paths.stock(s.symbol)} title={s.company} className="block rounded-[5px] bg-white/[0.06] px-1.5 py-0.5 font-[family-name:var(--font-mono)] text-[11px] text-[var(--t-text)] hover:bg-[#2563eb]">{s.symbol}</Link>
                  </li>
                ))}
              </ul>
              <TvWidget src="https://s3.tradingview.com/external-embedding/embed-widget-market-quotes.js" config={watchlistConfig} height={392} className="!rounded-none" />
            </>
          ) : (
            <p className="p-4 font-[family-name:var(--font-text)] text-[13px] text-[var(--t-muted)]">{w.watchlistEmpty}</p>
          )}
        </Panel>

        <Panel id="heat" code="HM" title={heat.title} sub={heat.sub} active={active === "heat"}>{heat.node}</Panel>
        <Panel id="news" code="N" title={news.title} sub={news.sub} active={active === "news"}>{news.node}</Panel>
        <Panel id="mov" code="MOV" title={movers.title} sub={movers.sub} active={active === "mov"}>{movers.node}</Panel>
        {quotes && <Panel id="quotes" code="Q" title={quotes.title} sub={quotes.sub} active={active === "quotes"}>{quotes.node}</Panel>}
      </div>

      <p className="flex flex-wrap items-center gap-x-4 gap-y-1 px-3 pb-1.5 pt-2.5 font-[family-name:var(--font-mono)] text-[10.5px] text-[var(--t-faint)]">
        <span>{w.terminalNote}</span>
        <span className="md:hidden">{w.hint}</span>
        <Link href={`${BASE}/dashboard?market=${market.id}&view=simple`} onClick={() => { document.cookie = `${VIEW_COOKIE}=simple; path=/; max-age=31536000; samesite=lax`; }} className="ms-auto text-[#93b4fb] hover:underline">{w.simple} →</Link>
      </p>
    </div>
  );
}

function Panel({ id, code, title, sub, right, active, children }: { id: PanelId; code: string; title: string; sub?: string; right?: ReactNode; active: boolean; children: ReactNode }) {
  return (
    <section id={`tp-${id}`} aria-label={title} className={cx("fa-tp scroll-mt-24 transition-shadow duration-300", active && "shadow-[0_0_0_2px_#5182ef]")}>
      <header className="fa-tp-head">
        <span className="fa-code">{code}</span>
        <h3 className="min-w-0 truncate font-[family-name:var(--font-text)] text-[12.5px] font-medium text-white">{title}</h3>
        {sub && <span className="hidden truncate font-[family-name:var(--font-text)] text-[11.5px] text-[var(--t-faint)] sm:inline">{sub}</span>}
        <div className="ms-auto flex shrink-0 items-center gap-1">{right}</div>
      </header>
      <div className="min-h-0 flex-1">{children}</div>
    </section>
  );
}

// Local time and open/closed for each market, ticking in the browser once a minute (no requests).
function Clocks({ label, words: wd, active }: { label: string; words: { open: string; closed: string }; active: MarketId }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(id);
  }, []);
  return (
    <ul aria-label={label} className="flex flex-wrap items-center gap-x-3 gap-y-1 font-[family-name:var(--font-mono)] text-[10.5px] tabular-nums">
      {MARKETS.map((m) => {
        const isOpen = now ? isMarketOpen(m, now) : false;
        const time = now ? new Intl.DateTimeFormat("en-GB", { timeZone: m.timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(now) : "--:--";
        return (
          <li key={m.id} className="flex shrink-0 items-center gap-1.5" title={`${m.name} ${isOpen ? wd.open : wd.closed}`}>
            <span className={cx("size-1.5 rounded-full", isOpen ? "bg-[#5182ef]" : "bg-white/20")} aria-hidden="true" />
            <span className={m.id === active ? "text-white" : "text-[var(--t-muted)]"}>{m.short.toUpperCase()}</span>
            <span className="text-[var(--t-faint)]">{time}</span>
            <span className="sr-only">{isOpen ? wd.open : wd.closed}</span>
          </li>
        );
      })}
    </ul>
  );
}
