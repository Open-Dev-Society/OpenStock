'use client';

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import type { Alert, Lang, WorkspaceApi } from './store';
import MainChart, { IND_COLOR } from './MainChart';
import { pctOf, type Feed } from './feed';
import { Chg, Flash, Spark, ViewToggle } from './ui';
import { ALL, CLOCKS, CRYPTO_HEAT, HEADLINES, MARKETS, SECTORS, TAPE, UNIVERSE, YAHOO_MARKETS, dpFor, fmt, hash, isUS, pct, rng, type MarketId, type Tf } from './data';
import { INDICATORS, type IndicatorId } from './indicators';
import { DICT, type T } from './terminal-i18n';
import { AiNewsList, AlertToast, Alerts, Des, Filings, Sent, Tabs, Watchlist, type DesTab } from './terminal-panels';

type PanelId = 'wl' | 'chart' | 'des' | 'mkt' | 'feed' | 'mv';
type FeedTab = 'n' | 'wire' | 'sent' | 'cf' | 'alrt';

// ---------- small pieces ----------

function Panel({ id, code, title, right, active, className, children }: { id: PanelId; code: string; title: ReactNode; right?: ReactNode; active: boolean; className?: string; children: ReactNode }) {
    return (
        <section id={`panel-${id}`} data-active={active} aria-label={typeof title === 'string' ? title : code} className={cn('term-panel relative flex min-h-0 flex-col bg-[var(--page)]', className)}>
            <header className="flex h-8 shrink-0 items-center gap-2 border-b border-[color-mix(in_oklch,var(--line)_70%,transparent)] px-3">
                <span className="rounded-[4px] bg-[var(--brand-soft)] px-1.5 py-px font-mono text-[10px] font-semibold tracking-wider text-[var(--brand-ink)]">{code}</span>
                <h2 className="min-w-0 truncate text-[12px] font-semibold text-[var(--text)]">{title}</h2>
                <div className="ms-auto flex min-w-0 items-center gap-1">{right}</div>
            </header>
            <div className="relative min-h-0 flex-1">{children}</div>
        </section>
    );
}

const Seg = <V extends string>({ value, options, onChange, label }: { value: V; options: readonly V[]; onChange: (v: V) => void; label: string }) => (
    <div role="radiogroup" aria-label={label} className="flex shrink-0 rounded-[6px] bg-[var(--card)] p-0.5">
        {options.map((o) => (
            <button key={o} type="button" role="radio" aria-checked={o === value} onClick={() => onChange(o)}
                className={cn('rounded-[4px] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase transition-colors', o === value ? 'bg-[var(--hover)] text-[var(--text)]' : 'text-[var(--faint)] hover:text-[var(--muted)]')}>
                {o}
            </button>
        ))}
    </div>
);

// ---------- squarified treemap ----------

type Rect = { x: number; y: number; w: number; h: number };
function squarify<I extends { weight: number }>(items: I[], box: Rect): (I & Rect)[] {
    const total = items.reduce((s, i) => s + i.weight, 0);
    if (!total || box.w <= 0 || box.h <= 0) return [];
    const scale = (box.w * box.h) / total;
    const rest = [...items].sort((a, b) => b.weight - a.weight).map((i) => ({ item: i, a: i.weight * scale }));
    const out: (I & Rect)[] = [];
    const r = { ...box };
    const worst = (row: { a: number }[], side: number) => {
        const s = row.reduce((x, i) => x + i.a, 0);
        const max = Math.max(...row.map((i) => i.a)), min = Math.min(...row.map((i) => i.a));
        return Math.max((side * side * max) / (s * s), (s * s) / (side * side * min));
    };
    const lay = (row: { item: I; a: number }[]) => {
        const s = row.reduce((x, i) => x + i.a, 0);
        if (r.w >= r.h) {
            const cw = s / r.h;
            let y = r.y;
            for (const i of row) { const h = i.a / cw; out.push({ ...i.item, x: r.x, y, w: cw, h }); y += h; }
            r.x += cw; r.w -= cw;
        } else {
            const rh = s / r.w;
            let x = r.x;
            for (const i of row) { const w = i.a / rh; out.push({ ...i.item, x, y: r.y, w, h: rh }); x += w; }
            r.y += rh; r.h -= rh;
        }
    };
    let row: typeof rest = [];
    while (rest.length) {
        const side = Math.min(r.w, r.h);
        if (!row.length || worst([...row, rest[0]], side) <= worst(row, side)) row.push(rest.shift()!);
        else { lay(row); row = []; }
    }
    if (row.length) lay(row);
    return out;
}

type Group = { name: string; stocks: [string, number][] };
function Heatmap({ groups, values, onPick }: { groups: Group[]; values: (sym: string) => number; onPick: (sym: string) => void }) {
    const el = useRef<HTMLDivElement>(null);
    const [size, setSize] = useState({ w: 0, h: 0 });
    useLayoutEffect(() => {
        if (!el.current) return;
        const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
        ro.observe(el.current);
        return () => ro.disconnect();
    }, []);
    const sectors = useMemo(
        () => squarify(groups.map((s) => ({ ...s, weight: s.stocks.reduce((a, [, w]) => a + w, 0) })), { x: 0, y: 0, ...size }),
        [size, groups],
    );
    return (
        <div ref={el} dir="ltr" className="absolute inset-1.5">
            {sectors.map((s) => {
                const head = s.h > 40 ? 15 : 0;
                const cells = squarify(s.stocks.map(([sym, weight]) => ({ sym, weight })), { x: 0, y: head, w: s.w, h: s.h - head });
                return (
                    <div key={s.name} className="absolute overflow-hidden" style={{ left: s.x, top: s.y, width: s.w, height: s.h }}>
                        {head > 0 && <p className="truncate px-1 text-[9px] font-semibold uppercase leading-[15px] tracking-[0.1em] text-[var(--faint)]">{s.name}</p>}
                        {cells.map((c) => {
                            const v = values(c.sym);
                            const k = Math.min(Math.abs(v) / 3.5, 1);
                            const bg = `color-mix(in oklch, var(${v >= 0 ? '--up' : '--down'}) ${Math.round(10 + k * 70)}%, oklch(0.2 0.006 95))`;
                            return (
                                <button key={c.sym} type="button" onClick={() => onPick(c.sym)} title={`${c.sym} ${pct(v)}`}
                                    className="heat-cell absolute flex flex-col items-center justify-center overflow-hidden border border-[var(--page)] text-center"
                                    style={{ left: c.x, top: c.y, width: c.w, height: c.h, background: bg }}>
                                    {c.w > 34 && c.h > 20 && <span className={cn('font-semibold leading-tight text-[var(--text)]', c.w > 90 && c.h > 50 ? 'text-[15px]' : 'text-[11px]')}>{c.sym}</span>}
                                    {c.w > 40 && c.h > 34 && <span className="font-mono text-[10px] leading-tight text-[color-mix(in_oklch,var(--text)_80%,transparent)] tabular-nums">{pct(v)}</span>}
                                </button>
                            );
                        })}
                    </div>
                );
            })}
        </div>
    );
}

// Quotes table for markets without a heatmap; the Yahoo-priced ones sort as today's movers
function QuotesTable({ market, feed, onPick }: { market: (typeof MARKETS)[number]; feed: Feed; onPick: (s: string) => void }) {
    const yahoo = YAHOO_MARKETS.includes(market.id);
    const rows = market.leaders.map((s) => ALL.find((i) => i.sym === s)!).filter(Boolean);
    if (yahoo) rows.sort((a, b) => pctOf(feed.quotes[b.sym]) - pctOf(feed.quotes[a.sym]));
    const th = 'py-1 font-semibold text-[10px] uppercase tracking-[0.1em] text-[var(--faint)]';
    return (
        <div className="absolute inset-0 overflow-y-auto [scrollbar-width:thin]">
            <ul className="grid grid-cols-2 gap-px bg-[var(--line)] sm:grid-cols-3">
                {market.indices.map((x) => {
                    const v = feed.tape[x.sym] ?? (feed.quotes[x.sym] && { price: feed.quotes[x.sym].price, chg: pctOf(feed.quotes[x.sym]), seq: feed.quotes[x.sym].seq, dir: feed.quotes[x.sym].dir });
                    return v ? (
                        <li key={x.sym} className="bg-[var(--page)] px-3 py-1.5 font-mono tabular-nums">
                            <p className="truncate text-[10px] text-[var(--faint)]">{x.name}</p>
                            <p className="flex items-baseline justify-between gap-2 text-[12px]"><Flash seq={v.seq} dir={v.dir}>{fmt(v.price, dpFor(v.price) + (v.price < 10 ? 2 : 0))}</Flash><Chg v={v.chg} className="text-[10px]" /></p>
                        </li>
                    ) : null;
                })}
            </ul>
            <p className="flex items-center justify-between px-3 pb-0.5 pt-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--faint)]">
                <span>{yahoo ? "Today's movers" : 'Market leaders'}</span>
                <span className="font-mono normal-case tracking-normal">{yahoo ? 'Yahoo Finance, delayed' : 'Finnhub'}</span>
            </p>
            <table className="w-full font-mono text-[11px] tabular-nums">
                <thead><tr className="text-start"><th className={cn(th, 'ps-3 text-start')}>Symbol</th><th className={cn(th, 'text-start max-sm:hidden')}>Name</th><th className={cn(th, 'text-end')}>Last</th><th className={cn(th, 'text-end')}>Chg</th><th className={cn(th, 'text-end')}>%</th><th className={cn(th, 'text-end max-sm:hidden')}>Vol</th><th className={cn(th, 'pe-3 text-end')}><span className="sr-only">Trend</span></th></tr></thead>
                <tbody>
                    {rows.map((i) => {
                        const q = feed.quotes[i.sym];
                        const dp = dpFor(q.price) + (q.price < 10 ? 2 : 0);
                        return (
                            <tr key={i.sym} onClick={() => onPick(i.sym)} className="cursor-pointer border-t border-[color-mix(in_oklch,var(--line)_60%,transparent)] hover:bg-[var(--side)]">
                                <td className="py-1 ps-3"><button type="button" onClick={() => onPick(i.sym)} className="font-semibold">{i.sym}</button></td>
                                <td className="max-w-[160px] truncate font-sans text-[11px] text-[var(--muted)] max-sm:hidden">{i.name}</td>
                                <td className="text-end"><Flash seq={q.seq} dir={q.dir}>{fmt(q.price, dp)}</Flash></td>
                                <td className={cn('text-end', q.price >= q.prev ? 'text-[var(--up)]' : 'text-[var(--down)]')}>{q.price >= q.prev ? '+' : '−'}{fmt(Math.abs(q.price - q.prev), dp)}</td>
                                <td className="text-end"><Chg v={pctOf(q)} /></td>
                                <td className="text-end text-[var(--muted)] max-sm:hidden">{(q.vol / 1e6).toFixed(1)}M</td>
                                <td className="pe-3 ps-2"><span className="flex justify-end"><Spark data={q.hist} up={pctOf(q) >= 0} w={48} h={16} /></span></td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}

// ---------- order book ----------

function Depth({ price, seq, sym }: { price: number; seq: number; sym: string }) {
    const levels = useMemo(() => {
        const r = rng(hash(sym) + seq);
        const tick = price >= 1000 ? price * 0.0002 : price * 0.0004;
        const mk = (side: 1 | -1) => Array.from({ length: 6 }, (_, i) => ({ p: price + side * tick * (i + 0.5), s: Math.round((0.3 + r() * 1.7) * (1 + i * 0.35) * 100) * 10 }));
        return { asks: mk(1).reverse(), bids: mk(-1), tick };
    }, [price, seq, sym]);
    const max = Math.max(...levels.asks.map((l) => l.s), ...levels.bids.map((l) => l.s));
    const dp = dpFor(price);
    const Row = ({ l, side }: { l: { p: number; s: number }; side: 'a' | 'b' }) => (
        <div className="relative flex h-[19px] items-center justify-between px-3 font-mono text-[11px] tabular-nums">
            <i className={cn('absolute inset-y-0.5 end-0', side === 'a' ? 'bg-[var(--down-soft)]' : 'bg-[var(--up-soft)]')} style={{ width: `${(l.s / max) * 100}%`, transition: 'width 400ms var(--ui-ease)' }} />
            <span className={cn('relative', side === 'a' ? 'text-[var(--down)]' : 'text-[var(--up)]')}>{fmt(l.p, dp)}</span>
            <span className="relative text-[var(--muted)]">{l.s.toLocaleString('en-US')}</span>
        </div>
    );
    return (
        <div className="py-1.5">
            {levels.asks.map((l) => <Row key={`a${l.p}`} l={l} side="a" />)}
            <div className="my-0.5 flex h-6 items-center justify-between border-y border-[color-mix(in_oklch,var(--line)_70%,transparent)] px-3 font-mono text-[10px] uppercase tracking-wider text-[var(--faint)]">
                <span>Spread</span><span className="tabular-nums text-[var(--muted)]">{fmt(levels.tick, dp + 1)}</span>
            </div>
            {levels.bids.map((l) => <Row key={`b${l.p}`} l={l} side="b" />)}
        </div>
    );
}

// ---------- functions ----------

const TFS = ['1D', '1W', '1M', '1Y'] as const;
const LANGS = ['en', 'pl', 'ar'] as const;
type Fn = { code: string; label: (t: T) => string; desc: string };
const FNS: Fn[] = [
    { code: 'GP', label: (t) => t.chart, desc: 'Price chart' },
    { code: 'DES', label: (t) => t.quote, desc: 'Description: overview, technicals, financials' },
    { code: 'WL', label: (t) => t.watchlist, desc: 'Watchlists: starred and named lists' },
    { code: 'MKT', label: (t) => t.market, desc: 'Market switcher: MKT US, MKT PL, MKT CRYPTO' },
    { code: 'MOV', label: (t) => t.movers, desc: 'Top gainers and losers' },
    { code: 'N', label: (t) => t.news, desc: 'AI-rated news for the active symbol' },
    { code: 'SENT', label: (t) => t.sentiment, desc: 'Reddit, X, news and Polymarket sentiment' },
    { code: 'CF', label: (t) => t.filings, desc: 'SEC filings (US-listed)' },
    { code: 'ALRT', label: (t) => t.alerts, desc: 'Price and moving-average alerts' },
    { code: 'FS', label: (t) => t.fullscreen, desc: 'Fullscreen chart' },
    { code: 'LANG', label: (t) => t.language, desc: 'Language: LANG EN, LANG PL, LANG AR' },
];
const EXTRA_CMDS = [
    { code: 'TA', desc: 'Technicals gauge' }, { code: 'FA', desc: 'Financials (simulated)' }, { code: 'OB', desc: 'Order book' },
    { code: 'WIRE', desc: 'General market wire' }, { code: 'IND', desc: 'Indicator menu' }, { code: 'HM', desc: 'Heatmap or quotes for the market' },
    ...TFS.map((x) => ({ code: x, desc: `Chart timeframe ${x}` })),
    ...INDICATORS.map((x) => ({ code: x.id, desc: `Toggle ${x.name}` })),
    ...MARKETS.map((m) => ({ code: `MKT ${m.code}`, desc: m.name })),
    ...LANGS.map((l) => ({ code: `LANG ${l.toUpperCase()}`, desc: { en: 'English', pl: 'Polski', ar: 'العربية (RTL)' }[l] })),
];
const ALL_CMDS = [...FNS.map((f) => ({ code: f.code, desc: f.desc })), ...EXTRA_CMDS];
const MARKET_BY_CODE: Record<string, MarketId> = Object.fromEntries(MARKETS.flatMap((m) => [[m.code, m.id], [m.id.toUpperCase(), m.id]]));

type Props = { feed: Feed; now: Date | null; w: WorkspaceApi; sym: string; setSym: (s: string | ((p: string) => string)) => void; onSimple: () => void };

export default function Terminal({ feed, now, w, sym, setSym, onSimple }: Props) {
    const { quotes, tape, heat } = feed;
    const { ws } = w;
    const t = DICT[ws.lang];
    const market = MARKETS.find((m) => m.id === ws.market) ?? MARKETS[0];
    const [tf, setTf] = useState<Tf>('1D');
    const [active, setActive] = useState<PanelId | null>(null);
    const [movers, setMovers] = useState<'gainers' | 'losers'>('gainers');
    const [desTab, setDesTab] = useState<DesTab>('ov');
    const [feedTab, setFeedTab] = useState<FeedTab>('n');
    const [wlTab, setWlTab] = useState('starred');
    const [fs, setFs] = useState(false);
    const [indOpen, setIndOpen] = useState(false);
    const [toast, setToast] = useState<{ a: Alert; price: number } | null>(null);
    const [cmd, setCmd] = useState('');
    const [sel, setSel] = useState(0);
    const [open, setOpen] = useState(false);
    const [err, setErr] = useState<string | null>(null);
    const [news, setNews] = useState<{ id: number; t: Date; h: string; sym?: string }[]>([]);
    const input = useRef<HTMLInputElement>(null);
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
    const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

    const inst = ALL.find((i) => i.sym === sym)!;
    const q = quotes[sym];

    const focusPanel = useCallback((id: PanelId) => {
        setActive(id);
        document.getElementById(`panel-${id}`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setActive(null), 1600);
    }, []);

    // Picking a symbol anywhere opens it as a tab
    const { openTab } = w;
    useEffect(() => { openTab(sym); }, [sym]); // eslint-disable-line react-hooks/exhaustive-deps -- openTab is recreated every render
    const pick = useCallback((s: string) => { setSym(s); focusPanel('chart'); }, [focusPanel, setSym]);

    const closeTab = (s: string) => {
        const i = ws.tabs.indexOf(s);
        const rest = ws.tabs.filter((x) => x !== s);
        if (s === sym && rest.length) setSym(rest[Math.min(i, rest.length - 1)]);
        w.closeTab(s);
    };

    const showToast = (a: Alert) => {
        const live = quotes[a.sym]?.price ?? 0;
        setToast({ a, price: a.value != null ? a.value * (a.kind === 'above' ? 1.0012 : 0.9988) : live });
        clearTimeout(toastTimer.current);
        toastTimer.current = setTimeout(() => setToast(null), 9000);
    };

    // News wire: a backlog on mount, then a new line every few seconds
    useEffect(() => {
        const r = rng(5);
        const t0 = Date.now();
        const tagged = () => (r() > 0.55 ? UNIVERSE[Math.floor(r() * 10)].sym : undefined);
        setNews(Array.from({ length: 10 }, (_, i) => ({ id: i, t: new Date(t0 - (i + 1) * 97_000 * (1 + r())), h: HEADLINES[i % HEADLINES.length], sym: tagged() })));
        let n = 10;
        const id = setInterval(() => {
            n += 1;
            setNews((prev) => [{ id: n, t: new Date(), h: HEADLINES[n % HEADLINES.length], sym: tagged() }, ...prev].slice(0, 24));
        }, 7000);
        return () => clearInterval(id);
    }, []);

    // Watchlist tabs: the market's leaders, starred, then each named list
    const marketSyms = market.leaders;
    const wlSyms = wlTab === 'mkt' ? marketSyms : wlTab === 'starred' ? ws.starred : ws.lists.find((l) => l.id === wlTab)?.syms ?? ws.starred;

    // Command line
    const query = cmd.trim().toUpperCase().replace(/\s*<?GO>?$/, '').trim();
    const suggestions = useMemo(() => {
        if (!query) return [];
        const cmds = ALL_CMDS.filter((c) => c.code.startsWith(query)).slice(0, 4).map((c) => ({ key: c.code, label: c.code, desc: c.desc, meta: 'FUNC' }));
        const syms = ALL.filter((i) => i.sym.startsWith(query) || i.name.toUpperCase().includes(query)).slice(0, 5)
            .map((i) => ({ key: i.sym, label: i.sym, desc: i.name, meta: i.exch }));
        return [...cmds, ...syms].slice(0, 8);
    }, [query]);

    const showFeed = (tab: FeedTab) => { setFeedTab(tab); focusPanel('feed'); };
    const showDes = (tab: DesTab) => { setDesTab(tab); focusPanel('des'); };
    const run = (raw: string) => {
        const c = raw.trim().toUpperCase().replace(/\s*<?GO>?$/, '').trim();
        if (!c) return;
        setCmd(''); setOpen(false); setErr(null);
        const [head, arg] = c.split(/\s+/);
        if ((TFS as readonly string[]).includes(c)) { setTf(c as Tf); focusPanel('chart'); return; }
        if (INDICATORS.some((x) => x.id === c)) { w.toggleIndicator(c as IndicatorId); focusPanel('chart'); return; }
        if (head === 'MKT' && arg && MARKET_BY_CODE[arg]) { w.setMarket(MARKET_BY_CODE[arg]); focusPanel('mkt'); return; }
        if (head === 'LANG' && arg && (LANGS as readonly string[]).includes(arg.toLowerCase())) { w.setLang(arg.toLowerCase() as Lang); return; }
        const fn: Record<string, () => void> = {
            GP: () => focusPanel('chart'), DES: () => showDes('ov'), TA: () => showDes('ta'), FA: () => showDes('fa'), OB: () => showDes('ob'),
            WL: () => focusPanel('wl'), MKT: () => focusPanel('mkt'), HM: () => focusPanel('mkt'), MOV: () => focusPanel('mv'),
            N: () => showFeed('n'), NEWS: () => showFeed('n'), WIRE: () => showFeed('wire'), SENT: () => showFeed('sent'), CF: () => showFeed('cf'), ALRT: () => showFeed('alrt'),
            FS: () => setFs((v) => !v), IND: () => { setIndOpen(true); focusPanel('chart'); },
            LANG: () => w.setLang(LANGS[(LANGS.indexOf(ws.lang) + 1) % LANGS.length]),
        };
        if (fn[c]) { fn[c](); return; }
        const hit = ALL.find((i) => i.sym === c) ?? ALL.find((i) => i.name.toUpperCase().startsWith(c));
        if (hit) { pick(hit.sym); return; }
        setErr(`No match for “${c}”`);
        setTimeout(() => setErr(null), 2200);
    };

    // ⌘K or "/" focuses the command line; ↑ ↓ walk the open watchlist; esc leaves fullscreen
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            const typing = document.activeElement === input.current;
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); input.current?.focus(); return; }
            if (typing) return;
            const tag = (e.target as HTMLElement).tagName;
            if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
            if (e.key === 'Escape') { setFs(false); setIndOpen(false); }
            if (e.key === '/') { e.preventDefault(); input.current?.focus(); }
            if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && wlSyms.length) {
                e.preventDefault();
                setSym((s) => {
                    const i = wlSyms.indexOf(s);
                    return wlSyms[(i + (e.key === 'ArrowDown' ? 1 : -1) + wlSyms.length) % wlSyms.length];
                });
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [setSym, wlSyms]);

    const pool = market.id === 'us' ? ALL.filter((i) => isUS(i.exch)) : market.leaders.map((s) => ALL.find((i) => i.sym === s)!);
    const ranked = [...pool].sort((a, b) => pctOf(quotes[b.sym]) - pctOf(quotes[a.sym]));
    const moverList = (movers === 'gainers' ? ranked : [...ranked].reverse()).slice(0, 8);
    const breadth = marketSyms.filter((s) => pctOf(quotes[s]) >= 0).length;
    const tz = (d: Date, timeZone: string) => new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).format(d);
    const hot = new Set(market.indices.map((x) => x.sym));
    const named = ws.lists.find((l) => l.id === wlTab);
    const wlCount = wlTab === 'starred' ? `${ws.starred.length} / 50` : named ? `${named.syms.length} / 50` : null;
    const cryptoHeat = useMemo(() => [{ name: 'Crypto · by market cap ($B)', stocks: CRYPTO_HEAT }], []);
    const activeAlerts = ws.alerts.filter((a) => a.status === 'active').length;

    return (
        <div dir={ws.lang === 'ar' ? 'rtl' : 'ltr'} lang={ws.lang} className="terminal flex min-h-dvh flex-col rtl:[&_.tabular-nums]:[direction:ltr] rtl:[&_.tabular-nums]:[unicode-bidi:isolate] bg-[var(--page)] text-[var(--text)] lg:h-dvh lg:min-h-0 lg:overflow-hidden">
            {/* Top bar */}
            <header className="relative z-20 flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 border-b border-[var(--line)] bg-[var(--side)] px-3 py-2 lg:h-12 lg:flex-nowrap lg:py-0">
                <div className="flex items-center gap-2.5">
                    <Image src="/assets/images/logo.png" alt="OpenStock" width={118} height={30} priority className="h-[22px] w-auto" />
                    <span className="rounded-[4px] border border-[var(--line-strong)] px-1.5 py-px font-mono text-[9px] font-semibold tracking-[0.18em] text-[var(--muted)] max-sm:hidden">TERMINAL</span>
                    <ViewToggle view="terminal" onChange={onSimple} />
                </div>

                <div className="relative order-last w-full lg:order-none lg:w-auto lg:max-w-[520px] lg:flex-1">
                    <div className={cn('cmd flex h-8 items-center gap-2 rounded-[8px] border bg-[var(--page)] px-2.5 transition-colors', open ? 'border-[var(--brand)]' : 'border-[var(--line-strong)]')}>
                        <span className="font-mono text-[12px] font-semibold text-[var(--brand-ink)]">&gt;</span>
                        <input
                            ref={input}
                            value={cmd}
                            onChange={(e) => { setCmd(e.target.value); setSel(0); setOpen(true); }}
                            onFocus={() => setOpen(true)}
                            onBlur={() => setTimeout(() => setOpen(false), 120)}
                            onKeyDown={(e) => {
                                if (e.key === '/' && !cmd) e.preventDefault(); // already focused
                                if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(s + 1, suggestions.length - 1)); }
                                if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
                                if (e.key === 'Tab' && suggestions[sel]) { e.preventDefault(); setCmd(suggestions[sel].key + (suggestions[sel].key === 'MKT' || suggestions[sel].key === 'LANG' ? ' ' : '')); }
                                if (e.key === 'Enter') run(suggestions[sel] && suggestions[sel].key.startsWith(query) && !/<?GO>?$/i.test(cmd.trim()) && !ALL_CMDS.some((x) => x.code === query) ? suggestions[sel].key : cmd);
                                if (e.key === 'Escape') { setCmd(''); input.current?.blur(); }
                            }}
                            placeholder="NVDA <GO> · MKT PL · RSI · ALRT · FS"
                            aria-label="Command line"
                            role="combobox"
                            aria-expanded={open && suggestions.length > 0}
                            aria-controls="cmd-list"
                            aria-activedescendant={open && suggestions[sel] ? `cmd-${suggestions[sel].key.replace(' ', '-')}` : undefined}
                            spellCheck={false}
                            autoComplete="off"
                            dir="ltr"
                            className="min-w-0 flex-1 bg-transparent font-mono text-[12px] uppercase tracking-wide text-[var(--text)] outline-none placeholder:normal-case placeholder:tracking-normal placeholder:text-[var(--faint)]"
                        />
                        {err ? <span role="status" className="shrink-0 font-mono text-[10px] text-[var(--down)]">{err}</span> : (
                            <kbd className="hidden shrink-0 rounded-[4px] border border-[var(--line-strong)] px-1.5 font-mono text-[10px] text-[var(--faint)] sm:block">⌘K</kbd>
                        )}
                    </div>
                    {open && suggestions.length > 0 && (
                        <ul id="cmd-list" role="listbox" className="cmd-pop absolute inset-x-0 top-9 z-30 overflow-hidden rounded-[10px] border border-[var(--line-strong)] bg-[var(--card)] p-1 shadow-[0_18px_50px_rgba(0,0,0,0.6)]">
                            {suggestions.map((s, i) => (
                                <li key={s.key} id={`cmd-${s.key.replace(' ', '-')}`} role="option" aria-selected={i === sel}
                                    onMouseDown={(e) => { e.preventDefault(); run(s.key); }} onMouseEnter={() => setSel(i)}
                                    className={cn('flex cursor-pointer items-center gap-3 rounded-[7px] px-2.5 py-1.5', i === sel && 'bg-[var(--hover)]')}>
                                    <span className="w-[84px] font-mono text-[12px] font-semibold">{s.label}</span>
                                    <span className="min-w-0 flex-1 truncate text-[12px] text-[var(--muted)]">{s.desc}</span>
                                    <span className="font-mono text-[10px] text-[var(--faint)]">{s.meta}</span>
                                    {i === sel && <span className="font-mono text-[10px] font-semibold text-[var(--brand-ink)]">&lt;GO&gt;</span>}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <Seg label={t.language} value={ws.lang} options={LANGS} onChange={w.setLang} />

                <ul dir="ltr" className="ms-auto flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] tabular-nums max-lg:w-full lg:ms-0 lg:flex-nowrap" aria-label="Market clocks">
                    {CLOCKS.map((c) => {
                        let time = '--:--', isOpen = false;
                        if (now) {
                            const parts = new Intl.DateTimeFormat('en-GB', { timeZone: c.tz, hour: '2-digit', minute: '2-digit', weekday: 'short', hourCycle: 'h23' }).formatToParts(now);
                            const get = (k: string) => parts.find((p) => p.type === k)?.value ?? '';
                            const mins = +get('hour') * 60 + +get('minute');
                            const wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
                            const days: readonly number[] = 'days' in c ? c.days : [1, 2, 3, 4, 5];
                            time = `${get('hour')}:${get('minute')}`;
                            isOpen = days.includes(wd) && mins >= c.open[0] * 60 + c.open[1] && mins < c.close[0] * 60 + c.close[1];
                        }
                        return (
                            <li key={c.city} className="flex shrink-0 items-center gap-1.5" title={`${c.city} ${isOpen ? 'open' : 'closed'}`}>
                                <i className={cn('size-1.5 rounded-full', isOpen ? 'live-dot bg-[var(--up)]' : 'bg-[var(--line-strong)]')} />
                                <span className="font-semibold text-[var(--muted)]">{c.city}</span>
                                <span className="text-[var(--faint)]">{time}</span>
                            </li>
                        );
                    })}
                </ul>
            </header>

            {/* Ticker tape; the chosen market's indices are lit */}
            <div dir="ltr" className="tape relative h-8 shrink-0 overflow-hidden border-b border-[var(--line)] bg-[var(--page)]" aria-label="Ticker tape">
                <div className="tape-track flex h-full w-max items-center">
                    {[0, 1].map((copy) => (
                        <ul key={copy} aria-hidden={copy === 1} className="flex items-center">
                            {TAPE.map((x) => {
                                const v = tape[x.sym];
                                const lit = hot.has(x.sym);
                                return (
                                    <li key={x.sym} className={cn('flex h-8 items-center gap-2 border-r border-[color-mix(in_oklch,var(--line)_60%,transparent)] px-4 font-mono text-[11px] tabular-nums', lit && 'bg-[var(--brand-soft)]')}>
                                        <span className={cn('font-semibold', lit ? 'text-[var(--brand-ink)]' : 'text-[var(--muted)]')}>{x.sym}</span>
                                        <Flash seq={v.seq} dir={v.dir} className="text-[var(--text)]">{fmt(v.price, x.dp)}</Flash>
                                        <Chg v={v.chg} />
                                    </li>
                                );
                            })}
                        </ul>
                    ))}
                </div>
            </div>

            {/* Function bar: every function one click away, with its command code */}
            <nav aria-label="Functions" className="sticky top-0 z-10 flex h-9 shrink-0 items-center gap-0.5 overflow-x-auto border-b border-[var(--line)] bg-[var(--side)] px-2 [scrollbar-width:none] lg:static">
                {FNS.map((f) => {
                    const on = (f.code === 'FS' && fs) || (['N', 'SENT', 'CF', 'ALRT'].includes(f.code) && feedTab === f.code.toLowerCase());
                    return (
                        <button key={f.code} type="button" onClick={() => run(f.code)} aria-pressed={f.code === 'FS' ? fs : undefined}
                            className={cn('flex shrink-0 items-center gap-1.5 rounded-[6px] px-2 py-1 text-[12px] font-medium transition-colors hover:bg-[var(--hover)]', on ? 'bg-[var(--hover)] text-[var(--text)]' : 'text-[var(--muted)]')}>
                            <span className="font-mono text-[10px] font-semibold text-[var(--brand-ink)]">{f.code}</span>{f.label(t)}
                            {f.code === 'ALRT' && activeAlerts > 0 && <span className="rounded-full bg-[var(--card)] px-1.5 font-mono text-[9px] tabular-nums text-[var(--muted)]">{activeAlerts}</span>}
                        </button>
                    );
                })}
                <span className="ms-auto hidden shrink-0 items-center gap-1.5 pe-1 text-[11px] text-[var(--faint)] xl:flex">
                    {t.typeHint} <kbd className="rounded-[4px] border border-[var(--line-strong)] px-1 font-mono text-[10px]">/</kbd>
                </span>
            </nav>

            {/* Workspace: 1px gaps over the line colour draw the hairline grid */}
            <main className="flex flex-1 flex-col gap-px bg-[var(--line)] lg:grid lg:min-h-0 lg:grid-cols-[280px_minmax(0,1fr)_330px] lg:grid-rows-[minmax(0,1fr)_minmax(0,0.62fr)] xl:grid-cols-[312px_minmax(0,1fr)_360px] lg:[grid-template-areas:'wl_chart_des''mv_mkt_feed']">
                <Panel id="chart" code="GP" title={t.chart} active={active === 'chart'}
                    className={cn('order-1 lg:[grid-area:chart]', fs ? 'fixed inset-0 z-40 h-auto' : 'h-[520px] lg:h-auto')}
                    right={<>
                        <div className="relative">
                            <button type="button" onClick={() => setIndOpen((v) => !v)} aria-expanded={indOpen} aria-haspopup="menu"
                                className="flex items-center gap-1 rounded-[6px] bg-[var(--card)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--muted)] hover:text-[var(--text)]">
                                IND <span className="tabular-nums text-[var(--faint)]">{ws.indicators.length}</span>
                            </button>
                            {indOpen && <>
                                <div className="fixed inset-0 z-30" onClick={() => setIndOpen(false)} aria-hidden />
                                <ul role="menu" aria-label={t.indicators} className="cmd-pop absolute end-0 top-7 z-40 w-[250px] rounded-[10px] border border-[var(--line-strong)] bg-[var(--card)] p-1 shadow-[0_18px_50px_rgba(0,0,0,0.6)]">
                                    {INDICATORS.map((x, i) => {
                                        const on = ws.indicators.includes(x.id);
                                        return (
                                            <li key={x.id} role="none">
                                                {i === 4 && <p className="mx-2 mt-1 border-t border-[var(--line)] pb-0.5 pt-1.5 text-[9px] font-semibold uppercase tracking-[0.1em] text-[var(--faint)]">Own pane</p>}
                                                <button type="button" role="menuitemcheckbox" aria-checked={on} autoFocus={i === 0} onClick={() => w.toggleIndicator(x.id)}
                                                    className="flex w-full items-center gap-2 rounded-[6px] px-2 py-1 text-start text-[12px] hover:bg-[var(--hover)] focus-visible:bg-[var(--hover)] focus-visible:outline-none">
                                                    <span className={cn('grid size-3.5 place-items-center rounded-[3px] border text-[9px]', on ? 'border-transparent text-[var(--page)]' : 'border-[var(--line-strong)]')} style={on ? { background: IND_COLOR[x.id] } : undefined}>{on ? '✓' : ''}</span>
                                                    <span className="w-11 font-mono text-[11px] font-semibold">{x.id}</span>
                                                    <span className="truncate text-[var(--muted)]">{x.name}</span>
                                                </button>
                                            </li>
                                        );
                                    })}
                                </ul>
                            </>}
                        </div>
                        <Seg label="Timeframe" value={tf} options={TFS} onChange={setTf} />
                        <button type="button" onClick={() => setFs((v) => !v)} aria-pressed={fs} title={`${t.fullscreen} (FS)`}
                            className="rounded-[6px] bg-[var(--card)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--muted)] hover:text-[var(--text)]">{fs ? 'ESC' : 'FS'}</button>
                    </>}>
                    <div className="flex h-full flex-col">
                        {/* Stock tabs */}
                        <div role="tablist" aria-label="Open stocks" className="flex h-7 shrink-0 items-end gap-px overflow-x-auto border-b border-[color-mix(in_oklch,var(--line)_70%,transparent)] bg-[var(--side)] px-1.5 [scrollbar-width:none]">
                            {ws.tabs.map((s) => {
                                const on = s === sym;
                                const tq = quotes[s];
                                return (
                                    <div key={s} role="presentation" className={cn('group flex h-6 shrink-0 items-center gap-1.5 rounded-t-[6px] ps-2 pe-1 font-mono text-[11px]', on ? 'bg-[var(--page)] text-[var(--text)]' : 'text-[var(--faint)] hover:bg-[var(--hover)]')}>
                                        <button type="button" role="tab" aria-selected={on} onClick={() => setSym(s)} className="flex items-center gap-1.5 font-semibold">
                                            {s}{tq && <Chg v={pctOf(tq)} className="text-[10px] font-normal" />}
                                        </button>
                                        <button type="button" onClick={() => closeTab(s)} aria-label={`Close ${s}`} className="grid size-4 place-items-center rounded-[3px] text-[11px] opacity-60 hover:bg-[var(--hover)] hover:opacity-100">×</button>
                                    </div>
                                );
                            })}
                        </div>
                        <div className="relative min-h-0 flex-1">
                            <MainChart inst={inst} tf={tf} price={q.price} indicators={ws.indicators} />
                        </div>
                    </div>
                </Panel>

                <Panel id="des" code="DES" title={<span className="font-mono">{inst.sym}</span>} active={active === 'des'} className="order-2 lg:[grid-area:des]"
                    right={<Tabs label="Description" value={desTab} onChange={setDesTab} items={[{ id: 'ov', label: t.overview }, { id: 'ta', label: t.technicals }, { id: 'fa', label: t.financials }, { id: 'ob', label: t.book }]} />}>
                    <div className="h-full overflow-y-auto [scrollbar-width:thin]">
                        <p className="truncate px-3 pt-2 text-[12px] text-[var(--muted)]">{inst.name} <span className="font-mono text-[10px] text-[var(--faint)]">· {inst.exch}</span></p>
                        <Des inst={inst} q={q} tab={desTab} depth={<Depth price={q.price} seq={Math.floor(q.seq / 2)} sym={sym} />} />
                    </div>
                </Panel>

                <Panel id="wl" code="WL" title={t.watchlist} active={active === 'wl'} className="order-4 h-[420px] lg:order-3 lg:h-auto lg:[grid-area:wl]"
                    right={<span className="font-mono text-[10px] tabular-nums text-[var(--faint)]">{wlCount ?? <><span className="text-[var(--up)]">{breadth}▲</span> <span className="text-[var(--down)]">{marketSyms.length - breadth}▼</span></>}</span>}>
                    <div className="flex h-full flex-col">
                        <div className="shrink-0 border-b border-[color-mix(in_oklch,var(--line)_70%,transparent)] px-2 py-1">
                            <Tabs label="Watchlists" value={wlTab} onChange={setWlTab}
                                items={[{ id: 'starred', label: t.starred }, ...ws.lists.map((l) => ({ id: l.id, label: l.name })), { id: 'mkt', label: market.code }]} />
                        </div>
                        <div className="relative min-h-0 flex-1">
                            <Watchlist w={w} feed={feed} sym={sym} syms={wlSyms} listId={named?.id} pick={pick} />
                        </div>
                    </div>
                </Panel>

                <Panel id="mkt" code="MKT" title={`${market.name} · ${market.heatmap ? t.heatmap : t.quotes}`} active={active === 'mkt'} className="order-3 h-[380px] lg:order-4 lg:h-auto lg:[grid-area:mkt]"
                    right={<Tabs label={t.market} value={market.id} onChange={w.setMarket} items={MARKETS.map((m) => ({ id: m.id, label: m.code }))} />}>
                    {market.heatmap === 'stocks' && <Heatmap groups={SECTORS} values={(s) => heat[s] ?? 0} onPick={pick} />}
                    {market.heatmap === 'crypto' && <Heatmap groups={cryptoHeat} values={(s) => pctOf(quotes[s])} onPick={pick} />}
                    {!market.heatmap && <QuotesTable market={market} feed={feed} onPick={pick} />}
                </Panel>

                <Panel id="mv" code="MOV" title={`${t.movers} · ${market.code}`} active={active === 'mv'} className="order-5 lg:[grid-area:mv]"
                    right={<Seg label={t.movers} value={movers} options={['gainers', 'losers'] as const} onChange={setMovers} />}>
                    <ol className="h-full overflow-y-auto py-1 [scrollbar-width:thin]">
                        {moverList.map((i, n) => {
                            const m = quotes[i.sym];
                            const v = pctOf(m);
                            return (
                                <li key={i.sym} className="mover-row">
                                    <button type="button" onClick={() => pick(i.sym)} className="flex w-full items-center gap-2.5 px-3 py-[5px] text-start hover:bg-[var(--side)]">
                                        <span className="w-3 font-mono text-[10px] text-[var(--faint)]">{n + 1}</span>
                                        <span className="w-[112px] min-w-0"><span className="block font-mono text-[12px] font-semibold leading-tight">{i.sym}</span><span className="block truncate text-[10px] leading-tight text-[var(--faint)]">{i.name}</span></span>
                                        <span className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--card)]">
                                            <i className={cn('absolute inset-y-0 start-0 rounded-full transition-[width] duration-500', v >= 0 ? 'bg-[var(--up)]' : 'bg-[var(--down)]')} style={{ width: `${Math.min(Math.abs(v) / 6, 1) * 100}%` }} />
                                        </span>
                                        <Chg v={v} className="w-[58px] text-end text-[11px]" />
                                    </button>
                                </li>
                            );
                        })}
                    </ol>
                </Panel>

                <Panel id="feed" code={feedTab === 'n' ? 'N' : feedTab.toUpperCase()} title={{ n: t.news, wire: t.wire, sent: t.sentiment, cf: t.filings, alrt: t.alerts }[feedTab]} active={active === 'feed'} className="order-6 h-[400px] lg:h-auto lg:[grid-area:feed]"
                    right={<Tabs label="Feed" value={feedTab} onChange={setFeedTab} items={[{ id: 'n', label: 'N' }, { id: 'wire', label: 'WIRE' }, { id: 'sent', label: 'SENT' }, { id: 'cf', label: 'CF' }, { id: 'alrt', label: 'ALRT' }]} />}>
                    <div className="h-full overflow-y-auto [scrollbar-width:thin]">
                        {feedTab === 'n' && <AiNewsList inst={inst} />}
                        {feedTab === 'sent' && <Sent sym={sym} />}
                        {feedTab === 'cf' && <Filings inst={inst} now={now} />}
                        {feedTab === 'alrt' && <Alerts w={w} sym={sym} feed={feed} onTrigger={showToast} t={t} />}
                        {feedTab === 'wire' && (
                            <ol aria-live="off">
                                {news.map((n) => (
                                    <li key={n.id} dir="auto" className="news-row border-b border-[color-mix(in_oklch,var(--line)_45%,transparent)] px-3 py-1.5">
                                        <p className="flex items-center gap-2 font-mono text-[10px] tabular-nums text-[var(--faint)]">
                                            <span>{n.t.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' })}</span>
                                            {n.sym && <button type="button" onClick={() => pick(n.sym!)} className="rounded-[3px] bg-[var(--card)] px-1 font-semibold text-[var(--brand-ink)] hover:bg-[var(--hover)]">{n.sym}</button>}
                                            <span className="ms-auto text-[9px] tracking-wider">SIM</span>
                                        </p>
                                        <p className="mt-0.5 text-[12px] leading-snug text-[var(--text)]">{n.h}</p>
                                    </li>
                                ))}
                            </ol>
                        )}
                    </div>
                </Panel>
            </main>

            {/* Status bar */}
            <footer dir="ltr" className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1 border-t border-[var(--line)] bg-[var(--side)] px-3 py-1.5 font-mono text-[10px] text-[var(--faint)] lg:h-7 lg:flex-nowrap lg:py-0">
                <span className="flex shrink-0 items-center gap-1.5 text-[var(--warn)]"><i className="live-dot size-1.5 rounded-full bg-[var(--warn)]" />CONCEPT</span>
                <span className="min-w-0 text-[var(--muted)]">Prices: simulated · real app: realtime or 15-min delayed by exchange</span>
                <span className="hidden shrink-0 2xl:inline">⌘K command · / focus · ↑↓ symbol · ↵ GO · tab complete · esc exit</span>
                <span className="ms-auto shrink-0 max-sm:hidden">Charts by <a href="https://www.tradingview.com/lightweight-charts/" target="_blank" rel="noreferrer" className="underline decoration-dotted underline-offset-2 hover:text-[var(--muted)]">TradingView Lightweight Charts™</a></span>
                <span className="hidden shrink-0 tabular-nums text-[var(--muted)] sm:inline">{now ? `${tz(now, 'UTC')} UTC` : '--:--:-- UTC'}</span>
            </footer>

            {toast && <AlertToast a={toast.a} price={toast.price} now={now} onClose={() => setToast(null)} />}
        </div>
    );
}
