'use client';

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { Bell, Rows3, Search, Square, Star, TrendingUp, Type } from 'lucide-react';
import { ALL, candles, dpFor, fmt, hash, pct, rng } from '@/components/concept/data';
import { Chart, useTicks } from '@/components/concept/landing/Preview';
import { MARKETS } from '@/lib/markets';
import { cn } from '@/lib/utils';

// The scroll story. On large screens one product frame stays put while the chapters scroll past it;
// on phones every chapter carries its own phone, drawn at real size. Everything shown is a picture of
// the app on simulated data: inert, so it never takes the keyboard.

type Ticks = ReturnType<typeof useTicks>;
const bySym = Object.fromEntries(ALL.map((i) => [i.sym, i]));
const money = (sym: string, p: number) => `${bySym[sym].ccy}${fmt(p, dpFor(p))}`;
const NOW = Date.UTC(2026, 11, 9, 20, 0) / 1000; // same fixed session as the concept previews
const W = 960;
const H = 600;

const reduced = () => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

// Renders children on a fixed 960-wide canvas and scales it to the width it is given
function Fit({ children, className, h = H }: { children: ReactNode; className?: string; h?: number }) {
    const ref = useRef<HTMLDivElement>(null);
    const [s, setS] = useState(0);
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const ro = new ResizeObserver(([e]) => setS(e.contentRect.width / W));
        ro.observe(el);
        return () => ro.disconnect();
    }, []);
    return (
        <div ref={ref} className={cn('relative', className)} style={{ aspectRatio: `${W} / ${h}` }}>
            <div className="absolute left-0 top-0 origin-top-left" style={{ width: W, height: h, transform: `scale(${s})`, visibility: s ? 'visible' : 'hidden' }}>
                {children}
            </div>
        </div>
    );
}

// Steps through `n` states while `on`; holds `still` when motion is reduced
function useCycle(on: boolean, n: number, ms: number, still = 0) {
    const [i, setI] = useState(0);
    useEffect(() => {
        if (!on) return;
        if (reduced()) { setI(still); return; }
        setI(0);
        const id = setInterval(() => setI((v) => (v + 1) % n), ms);
        return () => clearInterval(id);
    }, [on, n, ms, still]);
    return i;
}

function useClock(on: boolean) {
    const [now, setNow] = useState<Date | null>(null);
    useEffect(() => {
        if (!on) return;
        setNow(new Date());
        const id = setInterval(() => setNow(new Date()), 15000);
        return () => clearInterval(id);
    }, [on]);
    return now;
}

const Up = ({ v, className }: { v: number; className?: string }) => <span className={cn('num', v >= 0 ? 'text-up' : 'text-down', className)}>{pct(v)}</span>;

// Catmull-Rom through the points, as cubic Béziers: calm curves instead of a jagged walk
const curve = (p: [number, number][]) => p.reduce((d, [x, y], i, a) => {
    if (!i) return `M${x.toFixed(1)} ${y.toFixed(1)}`;
    const p0 = a[i - 2] ?? a[i - 1];
    const p1 = a[i - 1];
    const p3 = a[i + 1] ?? [x, y];
    const c1 = [p1[0] + (x - p0[0]) / 6, p1[1] + (y - p0[1]) / 6];
    const c2 = [x - (p3[0] - p1[0]) / 6, y - (p3[1] - p1[1]) / 6];
    return `${d}C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`;
}, '');

// A smoothed closing line: a 7-bar average, sampled every third bar, with the live price at the end
function Line({ sym, last, className }: { sym: string; last: number; className?: string }) {
    const id = useId();
    const base = useMemo(() => {
        const c = candles(bySym[sym], '1M', bySym[sym].price, NOW).slice(-96).map((b) => b.close);
        const avg = c.map((_, i) => { const w = c.slice(Math.max(0, i - 6), i + 1); return w.reduce((s, v) => s + v, 0) / w.length; });
        return avg.slice(6).filter((_, i, a) => i % 3 === 0 || i === a.length - 1);
    }, [sym]);
    const vals = [...base.slice(0, -1), last];
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const VW = 800, VH = 300;
    const pts = vals.map((v, i): [number, number] => [(i / (vals.length - 1)) * VW, 18 + (1 - (v - min) / (max - min || 1)) * (VH - 36)]);
    const d = curve(pts);
    return (
        <svg viewBox={`0 0 ${VW} ${VH}`} preserveAspectRatio="none" className={cn('block w-full', className)} role="img" aria-label={`${sym} price chart, simulated data`}>
            <defs>
                <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--brand)" stopOpacity="0.26" /><stop offset="1" stopColor="var(--brand)" stopOpacity="0" /></linearGradient>
            </defs>
            {[0.25, 0.5, 0.75].map((f) => <line key={f} x1="0" x2={VW} y1={VH * f} y2={VH * f} stroke="var(--line)" strokeDasharray="2 6" vectorEffect="non-scaling-stroke" />)}
            <path d={`${d}L${VW} ${VH}L0 ${VH}Z`} fill={`url(#${id})`} />
            <path d={d} fill="none" stroke="var(--brand)" strokeWidth="2" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
    );
}

const Spark = ({ seed, up, w = 72, h = 24 }: { seed: number; up: boolean; w?: number; h?: number }) => {
    const r = rng(seed);
    let v = h / 2;
    const pts = Array.from({ length: 12 }, (_, i): [number, number] => {
        v = Math.max(3, Math.min(h - 3, v + (r() - 0.5) * (h / 3) + (up ? -0.6 : 0.6)));
        return [(i * w) / 11, v];
    });
    return <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} aria-hidden><path d={curve(pts)} fill="none" stroke={up ? 'var(--up)' : 'var(--down)'} strokeWidth="1.5" strokeLinecap="round" /></svg>;
};

const Label = ({ children, className }: { children: ReactNode; className?: string }) => <p className={cn('pl-label', className)}>{children}</p>;

/* ---------- Shared content ---------- */

const LIST = ['AAPL', 'NVDA', 'MSFT', 'TSLA', 'RELIANCE', 'SAP', 'BTC'];
const SCORED = [
    [9, 'Chipmakers extend gains as semiconductor index tops session high'],
    [7, 'Data-centre orders lift guidance for the next two quarters'],
    [4, 'Analysts split on margins after supplier commentary'],
    [2, 'Shares mentioned in a roundup of the week’s busiest names'],
] as const;
const TAPE: [string, number][] = [['SPX', 0.42], ['NDX', 0.71], ['DAX', -0.18], ['SENSEX', 0.33], ['WIG20', 0.12], ['TASI', -0.27], ['EURUSD', 0.05]];
const INDICATORS = ['SMA 20', 'EMA 12', 'Bollinger 20', 'VWAP', 'RSI 14', 'MACD', 'Stochastic', 'ATR 14'];
const TOOLS = [TrendingUp, Rows3, Square, Type];
const RESULTS = [['RELIANCE', 'Reliance Industries', 'BSE'], ['RELX', 'RELX plc', 'NYSE'], ['RELY', 'Remitly Global', 'NASDAQ']];
const ALERTS = [['AAPL', 'Above $240.00'], ['TSLA', 'Below $330.00'], ['NVDA', 'Crosses above SMA 50'], ['BTC', 'Above $100,000']];
// The app's own strings from messages/{en,pl,ar}.json
const LANGS = [
    { code: 'en', label: 'English', dir: 'ltr', nav: ['Overview', 'Watchlist', 'Search stocks'], h: ['Company', 'Price', 'Change'], market: 'United States', feed: 'Live' },
    { code: 'pl', label: 'Polski', dir: 'ltr', nav: ['Przegląd', 'Lista obserwowanych', 'Szukaj akcji'], h: ['Firma', 'Cena', 'Zmiana'], market: 'Stany Zjednoczone', feed: 'Na żywo' },
    { code: 'ar', label: 'العربية', dir: 'rtl', nav: ['نظرة عامة', 'قائمة المتابعة', 'ابحث عن الأسهم'], h: ['الشركة', 'السعر', 'التغير'], market: 'الولايات المتحدة', feed: 'مباشرة' },
] as const;
type Lang = (typeof LANGS)[number];
type Mkt = (typeof MARKETS)[number];
const hours = (m: Mkt) => {
    if (typeof m.hours === 'string') return m.hours;
    const t = (v: number) => `${String(Math.floor(v / 60)).padStart(2, '0')}:${String(v % 60).padStart(2, '0')}`;
    return `${t(m.hours.open)} to ${t(m.hours.close)}`;
};

// The alert email, in the moving-average wording from en.json (stockAlert.*SmaAbove)
function Email({ price, className }: { price: number; className?: string }) {
    const sma = money('NVDA', price * 0.968);
    return (
        <article className={cn('pl-mail overflow-hidden rounded-[16px] bg-[oklch(0.97_0.004_95)] text-[oklch(0.2_0.01_95)] shadow-[0_40px_90px_-30px_oklch(0_0_0/0.85)]', className)}>
            <header className="border-b border-[oklch(0.9_0.005_95)] px-5 py-3.5 text-[12.5px]">
                <p className="flex justify-between"><span className="font-semibold">Openstock</span><span className="text-[oklch(0.5_0.01_95)]">now</span></p>
                <p className="mt-0.5 leading-snug text-[oklch(0.35_0.01_95)]">Price Alert: NVDA crossed above its 50-day average</p>
            </header>
            <div className="px-5 py-5">
                <p className="text-[17px] font-semibold leading-tight tracking-[-0.02em]">Price Alert: NVDA Crossed Above SMA 50</p>
                <div className="mt-4 grid grid-cols-2 gap-3">
                    <div><p className="text-[11.5px] text-[oklch(0.5_0.01_95)]">Current Price</p><p className="num text-[24px] font-semibold tracking-[-0.03em]">{money('NVDA', price)}</p></div>
                    <div><p className="text-[11.5px] text-[oklch(0.5_0.01_95)]">SMA 50:</p><p className="num text-[24px] font-semibold tracking-[-0.03em] text-[oklch(0.5_0.01_95)]">{sma}</p></div>
                </div>
                <p className="mt-3 rounded-[10px] bg-[oklch(0.93_0.005_95)] px-3.5 py-2.5 text-[12.5px] leading-relaxed">Price crossed above the 50-day simple moving average ({sma})</p>
                <span className="mt-4 inline-block rounded-[9px] bg-[oklch(0.2_0.01_95)] px-4 py-2 text-[12.5px] font-semibold text-[oklch(0.97_0.004_95)]">View Dashboard</span>
            </div>
        </article>
    );
}

const AlertRow = ({ s, rule, small }: { s: string; rule: string; small?: boolean }) => {
    const hit = s === 'NVDA';
    return (
        <li className={cn('relative flex items-center gap-3 rounded-[12px] bg-side shadow-[inset_0_0_0_1px_var(--line)]', small ? 'px-3.5 py-3' : 'px-4 py-3.5', hit && 'pl-fire')}>
            <span className="w-[48px] font-mono text-[12.5px] font-semibold">{s}</span>
            <span className="flex-1 text-[13px] text-muted-foreground">{rule}</span>
            {hit ? (
                <span className="relative text-[12px] font-medium">
                    <span className="pl-state-a text-faint">Watching</span>
                    <span className="pl-state-b absolute end-0 top-0 whitespace-nowrap text-brand-ink">Triggered</span>
                </span>
            ) : <span className="text-[12px] text-faint">Watching</span>}
        </li>
    );
};

/* ---------- Desktop stages: 960 x 556 ---------- */

function SimpleStage({ ticks, sym = 'AAPL', onPick }: { ticks: Ticks; sym?: string; onPick?: (s: string) => void }) {
    const t = ticks[sym];
    return (
        <div className="grid h-full grid-cols-[minmax(0,1fr)_280px]">
            <div className="flex flex-col p-8">
                <p className="text-[14px] font-medium text-muted-foreground">{bySym[sym].name} · {bySym[sym].exch}</p>
                <p className="mt-1 flex items-baseline gap-3">
                    <span className="num text-[56px] font-semibold tracking-[-0.045em]">{money(sym, t.price)}</span>
                    <Up v={t.chg} className="text-[17px] font-medium" />
                    <span className="text-[14px] text-faint">today</span>
                </p>
                <div className="mt-2 flex gap-1">
                    {['1D', '1W', '1M', '1Y'].map((p) => <span key={p} className={cn('rounded-full px-3 py-1 text-[12px] font-medium', p === '1M' ? 'bg-hover text-foreground' : 'text-faint')}>{p}</span>)}
                </div>
                <Line sym={sym} last={t.price} className="mt-auto h-[320px]" />
            </div>
            <div className="border-s border-line p-3">
                <Label className="px-3 py-2">Watchlist</Label>
                {LIST.map((s) => {
                    const row = (
                        <>
                            <span className="min-w-0 flex-1">
                                <span className="block text-[14px] font-semibold">{s}</span>
                                <span className="block truncate text-[12px] text-faint">{bySym[s].name}</span>
                            </span>
                            <span className="text-end">
                                <span className="num block text-[13px] font-medium">{money(s, ticks[s].price)}</span>
                                <Up v={ticks[s].chg} className="block text-[12px]" />
                            </span>
                        </>
                    );
                    const cls = cn('flex w-full items-center gap-3 rounded-[10px] px-3 py-[9px] text-start', s === sym && 'bg-hover');
                    return onPick
                        ? <button key={s} type="button" aria-pressed={s === sym} onClick={() => onPick(s)} className={cn(cls, 'transition-colors hover:bg-hover focus-visible:outline-2 focus-visible:outline-brand')}>{row}</button>
                        : <div key={s} className={cls}>{row}</div>;
                })}
            </div>
        </div>
    );
}

const Pane = ({ code, title, children, className }: { code: string; title: string; children: ReactNode; className?: string }) => (
    <div className={cn('bg-page p-3', className)}>
        <p className="mb-2 flex items-center gap-2 text-[10px] uppercase tracking-[0.08em] text-faint">
            <span className="rounded-[3px] bg-brand-soft px-1 font-semibold text-brand-ink">{code}</span>{title}
        </p>
        {children}
    </div>
);

const Score = ({ n }: { n: number }) => (
    <span className={cn('num grid size-6 shrink-0 place-items-center rounded-[4px] text-[11px] font-semibold', n >= 7 ? 'bg-brand-soft text-brand-ink' : 'bg-hover text-muted-foreground')}>{n}</span>
);

function TerminalStage({ ticks }: { ticks: Ticks }) {
    const t = ticks.NVDA;
    return (
        <div className="flex h-full flex-col font-mono text-[12px]">
            <p className="flex items-center gap-2 border-b border-line px-4 py-2.5">
                <span className="font-semibold text-brand-ink">&gt;</span>
                <span className="text-muted-foreground">NVDA &lt;GO&gt;</span><span className="pl-caret" />
                <span className="ms-auto text-faint">⌘K search · / command · ↑↓ list</span>
            </p>
            <div className="grid flex-1 grid-cols-[210px_minmax(0,1fr)_250px] gap-px bg-line">
                <Pane code="WL" title="Watchlist">
                    {['NVDA', 'AAPL', 'MSFT', 'TSLA', 'RELIANCE', 'SAP', 'PKO', 'BTC'].map((s) => (
                        <p key={s} className={cn('flex items-center gap-2 border-s-2 py-[6px] ps-2', s === 'NVDA' ? 'border-brand bg-hover' : 'border-transparent')}>
                            <span className="font-semibold">{s}</span>
                            <span className="num ms-auto text-muted-foreground">{fmt(ticks[s].price, dpFor(ticks[s].price))}</span>
                            <Up v={ticks[s].chg} className="w-[52px] text-end text-[11px]" />
                        </p>
                    ))}
                </Pane>
                <Pane code="GP" title={`NVDA · ${money('NVDA', t.price)} · 1M`}>
                    <Chart sym="NVDA" last={t.price} candlestick overlays={['sma', 'ema']} className="h-[330px]" />
                </Pane>
                <Pane code="N" title="News · rated 1 to 10">
                    {SCORED.map(([n, h]) => <div key={h} className="mb-3 flex gap-2"><Score n={n} /><span className="leading-[1.45] text-muted-foreground">{h}</span></div>)}
                </Pane>
            </div>
            <p className="flex gap-6 overflow-hidden border-t border-line px-4 py-2 text-faint">
                {TAPE.map(([s, v]) => <span key={s} className="shrink-0">{s} <Up v={v} /></span>)}
            </p>
        </div>
    );
}

const Pins = ({ className }: { className?: string }) => (
    <ul className={cn('flex flex-wrap gap-2', className)}>
        {INDICATORS.map((n, i) => (
            <li key={n} className="pl-pin flex items-center gap-1.5 rounded-full bg-hover px-3 py-1.5 font-mono text-[12px]" style={{ animationDelay: `${300 + i * 110}ms` }}>
                <span className="size-1.5 rounded-full bg-brand" />{n}
            </li>
        ))}
    </ul>
);

const Overlaid = ({ last, className }: { last: number; className?: string }) => (
    <div className={cn('relative', className)}>
        <Chart sym="NVDA" last={last} candlestick className="absolute inset-0 h-full" />
        <div className="pl-wipe absolute inset-0"><Chart sym="NVDA" last={last} candlestick overlays={['bb', 'sma', 'ema']} className="h-full" /></div>
    </div>
);

function IndicatorStage({ ticks }: { ticks: Ticks }) {
    const t = ticks.NVDA;
    return (
        <div className="grid h-full grid-cols-[52px_minmax(0,1fr)]">
            <div className="flex flex-col items-center gap-2 border-e border-line pt-5 text-faint">
                {TOOLS.map((I, i) => <span key={i} className={cn('grid size-9 place-items-center rounded-[8px]', i === 0 && 'bg-hover text-foreground')}><I className="size-[18px]" strokeWidth={1.6} /></span>)}
            </div>
            <div className="flex flex-col p-6">
                <p className="flex items-baseline gap-3">
                    <span className="text-[15px] font-semibold">NVIDIA Corp</span>
                    <span className="num text-[15px] text-muted-foreground">{money('NVDA', t.price)}</span>
                    <Up v={t.chg} className="text-[13px]" />
                </p>
                <Pins className="mt-4" />
                <Overlaid last={t.price} className="mt-5 flex-1" />
                <p className="mt-3 font-mono text-[11px] text-faint">Saved once, on every chart · trend lines, Fibonacci, shapes, text</p>
            </div>
        </div>
    );
}

const Palette = ({ className }: { className?: string }) => (
    <div className={cn('pl-palette overflow-hidden rounded-[16px] bg-side shadow-[0_0_0_1px_var(--line-strong),0_30px_80px_-20px_oklch(0_0_0/0.7)]', className)}>
        <p className="flex items-center gap-3 border-b border-line px-5 py-4 text-[17px]">
            <Search className="size-[18px] text-faint" />
            <span className="pl-type font-medium">rel</span><span className="pl-caret" />
            <kbd className="ms-auto rounded-[6px] bg-hover px-2 py-0.5 font-mono text-[11px] text-faint">⌘K</kbd>
        </p>
        <ul className="p-2">
            {RESULTS.map(([s, n, x], i) => (
                <li key={s} className={cn('pl-result flex items-center gap-3 rounded-[10px] px-3 py-3', i === 0 && 'pl-hit')} style={{ animationDelay: `${700 + i * 90}ms` }}>
                    <span className="w-[80px] font-mono text-[13px] font-semibold">{s}</span>
                    <span className="min-w-0 flex-1 truncate text-[14px] text-muted-foreground">{n}</span>
                    <span className="rounded-[5px] bg-hover px-1.5 py-0.5 font-mono text-[10.5px] text-faint">{x}</span>
                </li>
            ))}
        </ul>
        <p className="border-t border-line px-5 py-3 font-mono text-[11px] text-faint">Enter opens it as a tab</p>
    </div>
);

const Tabs = ({ className }: { className?: string }) => (
    <div className={cn('flex h-11 items-end gap-1 border-b border-line px-3', className)}>
        {['AAPL', 'NVDA', 'MSFT'].map((s) => <span key={s} className="rounded-t-[8px] px-3.5 py-2 text-[13px] font-medium text-faint">{s}</span>)}
        <span className="pl-newtab rounded-t-[8px] bg-hover px-3.5 py-2 text-[13px] font-semibold">RELIANCE</span>
    </div>
);

function SearchStage({ ticks }: { ticks: Ticks }) {
    return (
        <div className="relative h-full">
            <Tabs />
            <div className="opacity-30"><SimpleStage ticks={ticks} /></div>
            <div className="absolute inset-0 top-11 bg-page/50" />
            <Palette className="absolute inset-x-0 top-24 mx-auto w-[540px]" />
        </div>
    );
}

function AlertStage({ ticks }: { ticks: Ticks }) {
    return (
        <div className="grid h-full grid-cols-[380px_minmax(0,1fr)] gap-8 p-8">
            <div>
                <Label className="mb-3 flex items-center gap-2"><Bell className="size-3.5" /> Price alerts</Label>
                <ul className="flex flex-col gap-2">{ALERTS.map(([s, rule]) => <AlertRow key={s} s={s} rule={rule} />)}</ul>
                <p className="mt-4 font-mono text-[11px] leading-relaxed text-faint">Target prices, or the 20, 50, 100 and 200-day averages. Checked every 5 minutes.</p>
            </div>
            <Email price={ticks.NVDA.price} className="self-center" />
        </div>
    );
}

const LangPills = ({ at }: { at: number }) => (
    <div className="flex gap-1 rounded-full bg-side p-1 shadow-[inset_0_0_0_1px_var(--line)]">
        {LANGS.map((l, i) => (
            <span key={l.code} lang={l.code} className={cn('rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors duration-300', i === at ? 'bg-brand text-on-brand' : 'text-faint')}>{l.label}</span>
        ))}
    </div>
);

const LangRows = ({ l, ticks, syms }: { l: Lang; ticks: Ticks; syms: string[] }) => {
    const end = l.dir === 'rtl' ? 'left' : 'right';
    return (
        <div className="grid grid-cols-[minmax(0,1fr)_auto_72px] gap-x-4 text-[13px]">
            {l.h.map((x, k) => <span key={x} className={cn('pb-2 text-[12px] text-faint', k > 0 && 'text-end')}>{x}</span>)}
            {syms.map((s) => (
                <div key={s} className="contents">
                    <span className="border-t border-line py-2.5 font-semibold" dir="ltr" style={{ textAlign: l.dir === 'rtl' ? 'right' : 'left' }}>{s}</span>
                    <span className="num border-t border-line py-2.5" dir="ltr" style={{ textAlign: end }}>{money(s, ticks[s].price)}</span>
                    <span className="border-t border-line py-2.5" dir="ltr" style={{ textAlign: end }}><Up v={ticks[s].chg} /></span>
                </div>
            ))}
        </div>
    );
};

const arabic = (l: Lang) => l.dir === 'rtl' && 'font-[family-name:var(--font-arabic)]';

function LanguageStage({ ticks, on }: { ticks: Ticks; on: boolean }) {
    const at = useCycle(on, 3, 1900, 2);
    return (
        <div className="flex h-full flex-col">
            <div className="flex justify-center pt-5"><LangPills at={at} /></div>
            <div className="relative mx-8 mb-8 mt-5 flex-1">
                {LANGS.map((l, i) => (
                    <div key={l.code} lang={l.code} dir={l.dir} className={cn('pl-lang absolute inset-0 grid grid-cols-[200px_minmax(0,1fr)] overflow-hidden rounded-[14px] bg-side shadow-[inset_0_0_0_1px_var(--line)]', arabic(l))} data-on={i === at}>
                        <nav className="flex flex-col gap-1 border-e border-line p-3">
                            {l.nav.map((n, k) => <span key={n} className={cn('rounded-[8px] px-3 py-2 text-[13.5px]', k === 1 ? 'bg-hover font-semibold' : 'text-muted-foreground')}>{n}</span>)}
                        </nav>
                        <div className="p-5">
                            <p className="mb-4 flex items-center gap-2 text-[13px] text-muted-foreground">{l.market}<span className="rounded-full bg-brand-soft px-2 py-0.5 text-[11px] text-brand-ink">{l.feed}</span></p>
                            <LangRows l={l} ticks={ticks} syms={['AAPL', 'NVDA', 'MSFT', 'TSLA', 'BTC']} />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

const MarketHead = ({ m, now, big }: { m: Mkt; now: Date | null; big?: boolean }) => (
    <>
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-muted-foreground">
            <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-[11.5px] font-medium text-brand-ink">{m.feed}</span>
            {now && <span className="num">{now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: m.timeZone })} local</span>}
            <span className="text-faint">{hours(m)}</span>
        </p>
        <p className={cn('mt-3 font-semibold leading-none', big ? 'text-[72px] tracking-[-0.05em]' : 'text-[36px] tracking-[-0.04em]')}>{m.name}</p>
    </>
);

const PulseTiles = ({ m, cols, h }: { m: Mkt; cols: string; h: number }) => {
    const r = rng(hash(m.id));
    return (
        <div key={m.id} className={cn('pl-tiles grid gap-3', cols)}>
            {m.pulse.map((p) => {
                const v = (r() - 0.42) * 3;
                return (
                    <div key={p.symbol} className="rounded-[14px] bg-side p-3.5 shadow-[inset_0_0_0_1px_var(--line)]">
                        <p className="truncate text-[13px] font-medium">{p.label}</p>
                        <Up v={v} className="mt-0.5 block text-[12.5px]" />
                        <div className="mt-2"><Spark seed={hash(p.symbol)} up={v >= 0} w={h * 4} h={h} /></div>
                    </div>
                );
            })}
        </div>
    );
};

const MarketBar = ({ at }: { at: number }) => (
    <ol className="flex gap-1.5">
        {MARKETS.map((x, i) => (
            <li key={x.id} className="min-w-0 flex-1">
                <span className={cn('block truncate text-center font-mono text-[10.5px] transition-colors duration-300', i === at ? 'text-foreground' : 'text-faint')}>{x.short}</span>
                <span className="mt-1.5 block h-[3px] overflow-hidden rounded-full bg-line">
                    <span className={cn('pl-progress block h-full origin-left bg-brand', i < at && 'is-done', i === at && 'is-now')} />
                </span>
            </li>
        ))}
    </ol>
);

function MarketStage({ on }: { on: boolean }) {
    const at = useCycle(on, MARKETS.length, 1600);
    const now = useClock(on);
    const m = MARKETS[at];
    return (
        <div className="flex h-full flex-col p-8">
            <div className="relative h-[150px]">
                {MARKETS.map((x, i) => <div key={x.id} className="pl-market absolute inset-0" data-on={i === at}><MarketHead m={x} now={now} big /></div>)}
            </div>
            <PulseTiles key={m.id} m={m} cols="grid-cols-4" h={44} />
            <div key={`${m.id}-g`} className="pl-tiles mt-6 grid grid-cols-3 gap-6">
                {m.groups.slice(0, 3).map((g) => (
                    <div key={g.title}>
                        <Label>{g.title}</Label>
                        <p className="mt-2 text-[13px] leading-[1.7] text-muted-foreground">{g.symbols.map(([, n]) => n).join(' · ')}</p>
                    </div>
                ))}
            </div>
            <div className="mt-auto"><MarketBar at={at} /></div>
        </div>
    );
}

/* ---------- Phone screens: 320 wide, drawn at real size ---------- */

const Status = () => (
    <div className="flex items-center justify-between px-6 pb-1 pt-3.5 text-[12px] font-semibold">
        <span className="num">9:41</span><span className="h-[22px] w-[84px] rounded-full bg-[oklch(0.06_0.004_95)]" /><span className="num">5G</span>
    </div>
);

function PhoneShell({ children, h = 600, className }: { children: ReactNode; h?: number; className?: string }) {
    return (
        <div className={cn('pl-device mx-auto w-full max-w-[338px] rounded-[46px] p-[9px]', className)}>
            <div className="relative overflow-hidden rounded-[38px] bg-page" style={{ height: h }}>
                <Status />
                {children}
            </div>
        </div>
    );
}

const AppBar = ({ title }: { title: string }) => (
    <div className="flex items-center gap-2 px-4 py-2.5">
        <span className="text-[16px] font-semibold tracking-[-0.02em]">{title}</span>
        <Search className="ms-auto size-[18px] text-faint" />
    </div>
);

function MSimple({ ticks, sym = 'AAPL', onPick, rows = 5 }: { ticks: Ticks; sym?: string; onPick?: (s: string) => void; rows?: number }) {
    const t = ticks[sym];
    return (
        <div>
            <div className="px-4">
                <p className="text-[12.5px] text-muted-foreground">{bySym[sym].name}</p>
                <p className="flex items-baseline gap-2"><span className="num text-[34px] font-semibold tracking-[-0.04em]">{money(sym, t.price)}</span><Up v={t.chg} className="text-[13px] font-medium" /></p>
                <Line sym={sym} last={t.price} className="mt-1 h-[132px]" />
            </div>
            <Label className="px-4 pb-1 pt-4">Watchlist</Label>
            {LIST.slice(0, rows).map((s) => {
                const row = (
                    <>
                        <Star className={cn('size-3.5 shrink-0', s === sym ? 'fill-warn text-warn' : 'text-faint')} />
                        <span className="min-w-0 flex-1"><span className="block text-[13.5px] font-semibold">{s}</span><span className="block truncate text-[11px] text-faint">{bySym[s].name}</span></span>
                        <Spark seed={s.length * 31 + s.charCodeAt(0)} up={ticks[s].chg >= 0} w={48} h={18} />
                        <span className="w-[80px] text-end"><span className="num block text-[12.5px] font-medium">{money(s, ticks[s].price)}</span><Up v={ticks[s].chg} className="block text-[11px]" /></span>
                    </>
                );
                const cls = cn('flex w-full items-center gap-2.5 px-4 py-2 text-start', s === sym && 'bg-hover/60');
                return onPick
                    ? <button key={s} type="button" aria-pressed={s === sym} onClick={() => onPick(s)} className={cn(cls, 'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand')}>{row}</button>
                    : <div key={s} className={cls}>{row}</div>;
            })}
        </div>
    );
}

function MTerminal({ ticks }: { ticks: Ticks }) {
    const t = ticks.NVDA;
    return (
        <div className="font-mono text-[11.5px]">
            <p className="flex items-center gap-2 border-b border-line px-4 py-2"><span className="font-semibold text-brand-ink">&gt;</span><span className="text-muted-foreground">NVDA &lt;GO&gt;</span><span className="pl-caret" /></p>
            <p className="flex gap-4 overflow-hidden border-b border-line px-4 py-1.5 text-faint">{TAPE.slice(0, 4).map(([s, v]) => <span key={s} className="shrink-0">{s} <Up v={v} /></span>)}</p>
            <div className="px-3 pt-2">
                {['NVDA', 'AAPL', 'MSFT', 'RELIANCE'].map((s) => (
                    <p key={s} className={cn('flex items-center gap-2 border-s-2 py-[5px] ps-2', s === 'NVDA' ? 'border-brand bg-hover' : 'border-transparent')}>
                        <span className="font-semibold">{s}</span><span className="num ms-auto text-muted-foreground">{fmt(ticks[s].price, dpFor(ticks[s].price))}</span><Up v={ticks[s].chg} className="w-[54px] text-end text-[11px]" />
                    </p>
                ))}
            </div>
            <p className="mt-2 px-4 text-[10px] uppercase tracking-[0.08em] text-faint">GP · NVDA · {money('NVDA', t.price)}</p>
            <Chart sym="NVDA" last={t.price} candlestick overlays={['sma', 'ema']} className="h-[150px] px-2" />
            <p className="mt-2 px-4 text-[10px] uppercase tracking-[0.08em] text-faint">News · rated 1 to 10</p>
            <div className="px-4 pt-2">
                {SCORED.slice(0, 2).map(([n, h]) => <div key={h} className="mb-2 flex gap-2"><Score n={n} /><span className="leading-[1.45] text-muted-foreground">{h}</span></div>)}
            </div>
        </div>
    );
}

function MIndicators({ ticks }: { ticks: Ticks }) {
    const t = ticks.NVDA;
    return (
        <div className="flex h-[calc(100%-40px)] flex-col px-4">
            <p className="flex items-baseline gap-2 pt-2"><span className="text-[15px] font-semibold">NVIDIA</span><span className="num text-[14px] text-muted-foreground">{money('NVDA', t.price)}</span><Up v={t.chg} className="text-[12px]" /></p>
            <Pins className="mt-3 [&>li]:px-2.5 [&>li]:text-[11px]" />
            <Overlaid last={t.price} className="mt-4 h-[250px]" />
            <div className="mb-4 mt-auto flex items-center gap-1 text-faint">
                {TOOLS.map((I, i) => <span key={i} className={cn('grid size-9 place-items-center rounded-[9px]', i === 0 && 'bg-hover text-foreground')}><I className="size-[17px]" strokeWidth={1.6} /></span>)}
                <span className="ms-auto font-mono text-[10.5px]">Saved on every chart</span>
            </div>
        </div>
    );
}

function MSearch({ ticks }: { ticks: Ticks }) {
    return (
        <div className="relative h-[calc(100%-40px)]">
            <Tabs className="h-10 gap-0 overflow-hidden px-2 [&>span]:px-2.5 [&>span]:text-[12px]" />
            <div className="opacity-25"><MSimple ticks={ticks} rows={3} /></div>
            <div className="absolute inset-0 top-10 bg-page/50" />
            <Palette className="absolute inset-x-2.5 top-16 [&_li>span:first-child]:w-[74px]" />
        </div>
    );
}

function MAlerts({ ticks }: { ticks: Ticks }) {
    return (
        <div className="relative h-[calc(100%-40px)] px-3 pt-2">
            <Label className="mb-3 flex items-center gap-2 px-1"><Bell className="size-3.5" /> Price alerts</Label>
            <ul className="flex flex-col gap-2">{ALERTS.map(([s, rule]) => <AlertRow key={s} s={s} rule={rule} small />)}</ul>
            <Email price={ticks.NVDA.price} className="absolute inset-x-2.5 bottom-3" />
        </div>
    );
}

function MLanguages({ ticks, on }: { ticks: Ticks; on: boolean }) {
    const at = useCycle(on, 3, 1900, 2);
    return (
        <div className="flex h-[calc(100%-40px)] flex-col">
            <div className="flex justify-center pt-2"><LangPills at={at} /></div>
            <div className="relative mt-4 flex-1">
                {LANGS.map((l, i) => (
                    <div key={l.code} lang={l.code} dir={l.dir} className={cn('pl-lang absolute inset-0 px-4', arabic(l))} data-on={i === at}>
                        <p className="text-[22px] font-semibold tracking-[-0.02em]">{l.nav[1]}</p>
                        <p className="mt-3 flex items-center gap-2 rounded-[12px] bg-side px-3.5 py-2.5 text-[13px] text-faint shadow-[inset_0_0_0_1px_var(--line)]"><Search className="size-4" />{l.nav[2]}</p>
                        <p className="mb-3 mt-4 flex items-center gap-2 text-[12.5px] text-muted-foreground">{l.market}<span className="rounded-full bg-brand-soft px-2 py-0.5 text-[11px] text-brand-ink">{l.feed}</span></p>
                        <LangRows l={l} ticks={ticks} syms={['AAPL', 'NVDA', 'MSFT', 'TSLA', 'BTC']} />
                    </div>
                ))}
            </div>
        </div>
    );
}

function MMarkets({ on }: { on: boolean }) {
    const at = useCycle(on, MARKETS.length, 1600);
    const now = useClock(on);
    const m = MARKETS[at];
    return (
        <div className="flex h-[calc(100%-40px)] flex-col px-4 pt-3">
            <div className="relative h-[86px]">
                {MARKETS.map((x, i) => <div key={x.id} className="pl-market absolute inset-0" data-on={i === at}><MarketHead m={x} now={now} /></div>)}
            </div>
            <PulseTiles key={m.id} m={m} cols="grid-cols-2" h={30} />
            <div key={`${m.id}-g`} className="pl-tiles mt-4">
                <Label>{m.groups[0].title}</Label>
                <p className="mt-1.5 text-[12.5px] leading-[1.6] text-muted-foreground">{m.groups[0].symbols.map(([, n]) => n).join(' · ')}</p>
            </div>
            <div className="mb-5 mt-auto"><MarketBar at={at} /></div>
        </div>
    );
}

const Ruler = () => (
    <span className="mb-3 flex items-center gap-2 px-[19px] font-mono text-[11px] text-faint" aria-hidden>
        <span className="h-2 border-s border-faint" /><span className="h-px flex-1 bg-faint/60" />320px<span className="h-px flex-1 bg-faint/60" /><span className="h-2 border-e border-faint" />
    </span>
);

function Phone({ ticks }: { ticks: Ticks }) {
    return (
        <div className="flex h-full items-center justify-center gap-14">
            <div className="flex flex-col items-end gap-2 text-end">
                <Label>Narrowest supported</Label>
                <p className="num text-[64px] font-semibold leading-none tracking-[-0.05em]">320<span className="text-[28px] text-faint">px</span></p>
            </div>
            <div className="w-[338px]">
                <Ruler />
                <PhoneShell h={540}><AppBar title="OpenStock" /><MSimple ticks={ticks} /></PhoneShell>
            </div>
        </div>
    );
}

function PhoneChapter({ i, ticks, on }: { i: number; ticks: Ticks; on: boolean }) {
    const screens: ReactNode[] = [
        <><AppBar title="OpenStock" /><MSimple ticks={ticks} /></>,
        <MTerminal key="t" ticks={ticks} />,
        <MIndicators key="i" ticks={ticks} />,
        <MSearch key="s" ticks={ticks} />,
        <MAlerts key="a" ticks={ticks} />,
        <MLanguages key="l" ticks={ticks} on={on} />,
        <MMarkets key="m" on={on} />,
        <><AppBar title="OpenStock" /><MSimple ticks={ticks} rows={6} /></>,
    ];
    return (
        <div className="mt-10 lg:hidden" data-pos={on ? 'on' : 'next'} aria-hidden inert>
            {i === 7 && <div className="mx-auto max-w-[338px]"><Ruler /></div>}
            <PhoneShell>{screens[i]}</PhoneShell>
        </div>
    );
}

/* ---------- Frame + chapters ---------- */

export const CHAPTERS: { k: string; title: string; body: string; note?: string }[] = [
    { k: 'Simple', title: 'Simple, for everyone.', body: 'A price, a chart and your list. The view anyone can read at a glance.' },
    { k: 'Terminal', title: 'A terminal, for the keyboard.', body: 'The same data, dense. Panes for your list, candles and news rated 1 to 10 for what it means for the stock.' },
    { k: 'Charts', title: 'Indicators that stay put.', body: 'Pick SMA, EMA, Bollinger Bands, VWAP, RSI, MACD, Stochastic and ATR once, and every chart keeps them. Drawing tools, financials, technicals and the dividend yield sit beside it.' },
    { k: 'Search', title: '⌘K finds it. Tabs keep it.', body: 'Search every exchange Finnhub covers, then keep stocks open as tabs, like a browser.' },
    { k: 'Alerts', title: 'An alert, then an email.', body: 'Set a target price or follow the 20, 50, 100 or 200-day moving average. It is checked every five minutes and lands in your inbox.', note: 'With OpenStock Cloud or a self-hosted realtime setup.' },
    { k: 'Languages', title: 'English, Polski, العربية.', body: 'The app, sign-in pages and emails in three languages, with Arabic laid out right to left.' },
    { k: 'Markets', title: 'Nine markets on one switch.', body: 'United States, India, Germany, Canada, Australia, Saudi Arabia, Poland, crypto and forex, each with its index pulse, leaders and top stories.' },
    { k: 'Phones', title: 'All of it, from 320 pixels.', body: 'Phones and tablets get the whole app, down to the narrowest screen.' },
];

const Chrome = ({ terminal, children }: { terminal: boolean; children?: ReactNode }) => (
    <div className="flex h-11 items-center gap-4 border-b border-line px-4">
        <span className="flex gap-1.5" aria-hidden>{[0, 1, 2].map((i) => <span key={i} className="size-[10px] rounded-full bg-line-strong" />)}</span>
        {children ?? (
            <div className="pl-seg relative mx-auto grid w-[200px] grid-cols-2 rounded-full bg-page p-[3px] text-center text-[12px] font-medium" data-view={terminal ? 'terminal' : 'simple'}>
                <span className={cn('relative z-10 py-1 transition-colors duration-500', !terminal ? 'text-on-brand' : 'text-faint')}>Simple</span>
                <span className={cn('relative z-10 py-1 font-mono transition-colors duration-500', terminal ? 'text-on-brand' : 'text-faint')}>Terminal</span>
            </div>
        )}
        <span className="w-[42px] text-end font-mono text-[10px] text-faint">demo</span>
    </div>
);

function Frame({ active, ticks }: { active: number; ticks: Ticks }) {
    const stages = [
        <SimpleStage key="s" ticks={ticks} />,
        <TerminalStage key="t" ticks={ticks} />,
        <IndicatorStage key="i" ticks={ticks} />,
        <SearchStage key="k" ticks={ticks} />,
        <AlertStage key="a" ticks={ticks} />,
        <LanguageStage key="l" ticks={ticks} on={active === 5} />,
        <MarketStage key="m" on={active === 6} />,
    ];
    const phone = active === 7;
    return (
        <Fit>
            <div className="pl-window absolute inset-0" data-away={phone}>
                <Chrome terminal={active >= 1} />
                <div className="relative h-[556px] overflow-hidden">
                    {stages.map((s, i) => <div key={i} className="pl-stage absolute inset-0" data-pos={i === active ? 'on' : i < active ? 'past' : 'next'}>{s}</div>)}
                </div>
            </div>
            <div className="pl-phone absolute inset-0" data-on={phone}><Phone ticks={ticks} /></div>
        </Fit>
    );
}

export default function Story() {
    const [active, setActive] = useState(0);
    const ticks = useTicks();
    const list = useRef<HTMLOListElement>(null);

    useEffect(() => {
        const items = list.current?.querySelectorAll<HTMLElement>('[data-i]');
        if (!items) return;
        // A thin band across the middle of the viewport: whichever chapter crosses it is on
        const io = new IntersectionObserver((entries) => {
            for (const e of entries) if (e.isIntersecting) setActive(Number(e.target.getAttribute('data-i')));
        }, { rootMargin: '-48% 0px -48% 0px' });
        items.forEach((el) => io.observe(el));
        return () => io.disconnect();
    }, []);

    return (
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)] lg:gap-14">
            <div className="pl-stick sticky hidden self-start lg:col-start-2 lg:row-start-1 lg:block">
                <div aria-hidden inert><Frame active={active} ticks={ticks} /></div>
                <ol className="mt-5 flex gap-1.5" aria-hidden>
                    {CHAPTERS.map((c, i) => (
                        <li key={c.k} className="flex-1">
                            <span className={cn('block h-[2px] rounded-full transition-colors duration-500', i === active ? 'bg-brand' : i < active ? 'bg-line-strong' : 'bg-line')} />
                            <span className={cn('mt-2 block font-mono text-[10.5px] transition-colors duration-500', i === active ? 'text-foreground' : 'text-faint')}>{c.k}</span>
                        </li>
                    ))}
                </ol>
            </div>
            <ol ref={list} className="lg:col-start-1 lg:row-start-1">
                {CHAPTERS.map((c, i) => (
                    <li key={c.k} data-i={i} className={cn('pl-chapter flex flex-col justify-center py-12 lg:min-h-[92vh] lg:py-10', i === active && 'is-on')}>
                        <p className="pl-label"><span className="num text-brand-ink">{String(i + 1).padStart(2, '0')}</span> · {c.k}</p>
                        <h3 className="mt-4 text-balance text-[30px] font-semibold leading-[1.08] tracking-[-0.035em] lg:text-[38px]">{c.title}</h3>
                        <p className="mt-4 max-w-[420px] text-pretty text-[16px] leading-[1.6] text-muted-foreground lg:text-[17px]">{c.body}</p>
                        {c.note && <p className="mt-3 text-[13px] text-faint">{c.note}</p>}
                        <PhoneChapter i={i} ticks={ticks} on={i === active} />
                    </li>
                ))}
            </ol>
        </div>
    );
}

/* ---------- Hero window: live and clickable ---------- */

export function HeroWindow() {
    const [view, setView] = useState<'simple' | 'terminal'>('simple');
    const [sym, setSym] = useState('AAPL');
    const ticks = useTicks();
    return (
        <div className="pl-window pl-hero-window">
            <Chrome terminal={view === 'terminal'}>
                <div role="group" aria-label="Preview view" className="pl-seg relative mx-auto grid w-[220px] grid-cols-2 rounded-full bg-page p-[3px] text-[12.5px] font-medium" data-view={view}>
                    {(['simple', 'terminal'] as const).map((v) => (
                        <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}
                            className={cn('relative z-10 rounded-full py-1.5 capitalize transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand', view === v ? 'text-on-brand' : 'text-faint hover:text-foreground', v === 'terminal' && 'font-mono')}>
                            {v}
                        </button>
                    ))}
                </div>
            </Chrome>
            <div key={view} className="pl-swap">
                <div className="hidden md:block">
                    <Fit h={556}>{view === 'simple' ? <SimpleStage ticks={ticks} sym={sym} onPick={setSym} /> : <TerminalStage ticks={ticks} />}</Fit>
                </div>
                <div className="pb-2 pt-3 md:hidden">
                    {view === 'simple' ? <MSimple ticks={ticks} sym={sym} onPick={setSym} rows={4} /> : <MTerminal ticks={ticks} />}
                </div>
            </div>
        </div>
    );
}
