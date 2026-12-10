'use client';

import { useEffect, useId, useMemo, useState } from 'react';
import { ALL, candles, dpFor, fmt, pct, rng, sma, type Bar } from '../data';
import { cn } from '@/lib/utils';

// Lightweight product previews on the concept's simulated data. Plain SVG, no chart library.

const bySym = Object.fromEntries(ALL.map((i) => [i.sym, i]));
const NOW = Date.UTC(2026, 11, 9, 20, 0) / 1000; // fixed, so server and browser draw the same candles
const SYMS = ['NVDA', 'AAPL', 'MSFT', 'TSLA', 'RELIANCE', 'SAP', 'PKO', 'BTC'];

type Tick = Record<string, { price: number; chg: number; dir: number; seq: number }>;

export function useTicks() {
    const [ticks, setTicks] = useState<Tick>(() => {
        const r = rng(5);
        return Object.fromEntries(SYMS.map((s) => [s, { price: bySym[s].price, chg: (r() - 0.4) * 4, dir: 0, seq: 0 }]));
    });
    useEffect(() => {
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const r = rng(41);
        const id = setInterval(() => setTicks((prev) => {
            const next = { ...prev };
            for (const s of SYMS) {
                if (r() > 0.45) continue;
                const d = (r() - 0.5) * 0.0022;
                const o = prev[s];
                next[s] = { price: o.price * (1 + d), chg: o.chg + d * 100, dir: d >= 0 ? 1 : -1, seq: o.seq + 1 };
            }
            return next;
        }), 1100);
        return () => clearInterval(id);
    }, []);
    return ticks;
}

const money = (sym: string, p: number) => `${bySym[sym].ccy}${fmt(p, dpFor(p))}`;

const Price = ({ sym, t, className }: { sym: string; t: Tick[string]; className?: string }) => (
    <span key={t.seq} className={cn('num rounded-[4px] px-1', t.dir > 0 && 'lp-up', t.dir < 0 && 'lp-down', className)}>{money(sym, t.price)}</span>
);
const Change = ({ v, className }: { v: number; className?: string }) => (
    <span className={cn('num', v >= 0 ? 'text-up' : 'text-down', className)}>{pct(v)}</span>
);

const path = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');

// Closing line with a soft fill; `candlestick` draws real candles instead
export function Chart({ sym, last, candlestick, overlays = [], className }: { sym: string; last: number; candlestick?: boolean; overlays?: ('sma' | 'ema' | 'bb')[]; className?: string }) {
    const id = useId();
    const base = useMemo(() => candles(bySym[sym], '1M', bySym[sym].price, NOW).slice(-110), [sym]);
    const bars: Bar[] = [...base.slice(0, -1), { ...base[base.length - 1], close: last, high: Math.max(base[base.length - 1].high, last), low: Math.min(base[base.length - 1].low, last) }];
    const view = bars.slice(-80);
    const min = Math.min(...view.map((b) => b.low));
    const max = Math.max(...view.map((b) => b.high));
    const W = 800, H = 300;
    const x = (i: number) => (i + 0.5) * (W / view.length);
    const y = (v: number) => 12 + (1 - (v - min) / (max - min || 1)) * (H - 24);
    const off = bars.length - view.length;
    const mean = sma(bars, 20).slice(-view.length);
    const ema = bars.reduce<number[]>((acc, b, i) => (acc.push(i ? acc[i - 1] + (b.close - acc[i - 1]) * (2 / 13) : b.close), acc), []).slice(off);
    const band = mean.map((m, i) => {
        const win = bars.slice(off + i - 19, off + i + 1);
        const sd = Math.sqrt(win.reduce((s, b) => s + (b.close - m.value) ** 2, 0) / win.length);
        return [m.value + 2 * sd, m.value - 2 * sd];
    });
    const line = path(view.map((b, i) => [x(i), y(b.close)]));
    const stroke = { fill: 'none', strokeWidth: 1.5, vectorEffect: 'non-scaling-stroke' as const };

    return (
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className={cn('block w-full', className)} role="img" aria-label={`${sym} price chart, simulated data`}>
            {[0.2, 0.4, 0.6, 0.8].map((f) => <line key={f} x1="0" x2={W} y1={H * f} y2={H * f} stroke="var(--line)" vectorEffect="non-scaling-stroke" />)}
            {overlays.includes('bb') && <path d={`${path(band.map((b, i) => [x(i), y(b[0])]))}${path(band.map((b, i) => [x(i), y(b[1])]).reverse() as [number, number][]).replace('M', 'L')}Z`} fill="var(--brand)" opacity="0.1" />}
            {candlestick ? view.map((b, i) => {
                const up = b.close >= b.open;
                const c = up ? 'var(--up)' : 'var(--down)';
                return (
                    <g key={b.time}>
                        <line x1={x(i)} x2={x(i)} y1={y(b.high)} y2={y(b.low)} stroke={c} vectorEffect="non-scaling-stroke" />
                        <rect x={x(i) - 3} width="6" y={y(Math.max(b.open, b.close))} height={Math.max(1.5, Math.abs(y(b.open) - y(b.close)))} fill={c} />
                    </g>
                );
            }) : (
                <>
                    <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--brand)" stopOpacity="0.28" /><stop offset="1" stopColor="var(--brand)" stopOpacity="0" /></linearGradient></defs>
                    <path d={`${line}L${W} ${H}L0 ${H}Z`} fill={`url(#${id})`} />
                    <path d={line} stroke="var(--brand)" {...stroke} strokeWidth={2} />
                </>
            )}
            {overlays.includes('sma') && <path d={path(mean.map((m, i) => [x(i), y(m.value)]))} stroke="var(--brand-ink)" {...stroke} />}
            {overlays.includes('ema') && <path d={path(ema.map((v, i) => [x(i), y(v)]))} stroke="var(--warn)" {...stroke} />}
        </svg>
    );
}

const Spark = ({ sym, up }: { sym: string; up: boolean }) => {
    const r = rng(sym.length * 31 + sym.charCodeAt(0));
    let v = 12;
    const pts = Array.from({ length: 24 }, (_, i): [number, number] => { v = Math.max(3, Math.min(21, v + (r() - 0.5) * 6 + (up ? -0.35 : 0.35))); return [i * 3, v]; });
    return <svg viewBox="0 0 69 24" className="h-6 w-[69px]" aria-hidden><path d={path(pts)} fill="none" stroke={up ? 'var(--up)' : 'var(--down)'} strokeWidth="1.5" /></svg>;
};

export function SimplePreview({ ticks }: { ticks: Tick }) {
    const [sym, setSym] = useState('AAPL');
    const t = ticks[sym];
    return (
        <div className="grid md:grid-cols-[minmax(0,1fr)_320px]">
            <div className="p-5 sm:p-8">
                <p className="text-[14px] font-semibold text-muted-foreground">{bySym[sym].name}</p>
                <div className="mt-1 flex flex-wrap items-baseline gap-x-3">
                    <Price sym={sym} t={t} className="-ms-1 text-[38px] font-bold tracking-[-0.04em] sm:text-[52px]" />
                    <Change v={t.chg} className="text-[16px] font-semibold" />
                    <span className="text-[14px] text-faint">today</span>
                </div>
                <Chart sym={sym} last={t.price} className="mt-4 h-[190px] sm:h-[300px]" />
            </div>
            <div className="border-t border-line p-3 md:border-s md:border-t-0">
                <p className="kicker px-3 py-2">Your watchlist</p>
                {['AAPL', 'NVDA', 'MSFT', 'TSLA', 'RELIANCE', 'BTC'].map((s) => (
                    <button key={s} type="button" aria-pressed={s === sym} onClick={() => setSym(s)}
                        className="flex w-full items-center gap-3 rounded-[10px] px-3 py-2.5 text-start transition-colors hover:bg-hover aria-pressed:bg-hover focus-visible:outline-2 focus-visible:outline-brand">
                        <span className="min-w-0 flex-1">
                            <span className="block text-[14px] font-bold">{s}</span>
                            <span className="block truncate text-[12px] text-faint">{bySym[s].name}</span>
                        </span>
                        <Spark sym={s} up={ticks[s].chg >= 0} />
                        <span className="w-[92px] text-end">
                            <Price sym={s} t={ticks[s]} className="-me-1 text-[13px] font-semibold" />
                            <Change v={ticks[s].chg} className="block text-[12px]" />
                        </span>
                    </button>
                ))}
            </div>
        </div>
    );
}

const NEWS = [
    ['09:04', 'Chipmakers extend gains as semiconductor index tops session high'],
    ['08:57', 'Treasury yields ease after softer producer-price reading'],
    ['08:49', 'Warsaw blue chips rise with banks leading the WIG20'],
    ['08:41', 'Oil steadies as traders weigh supply outlook into year end'],
];

const PaneHead = ({ code, title }: { code: string; title: string }) => (
    <p className="mb-2 flex items-center gap-2 text-[10px] uppercase tracking-[0.08em] text-faint">
        <span className="rounded-[3px] bg-brand-soft px-1 font-bold text-brand-ink">{code}</span>{title}
    </p>
);

export function TerminalPreview({ ticks }: { ticks: Tick }) {
    const [sym, setSym] = useState('NVDA');
    const t = ticks[sym];
    const book = [5, 4, 3, 2, 1, -1, -2, -3, -4, -5];
    return (
        <div className="font-mono text-[12px]">
            <p className="flex items-center gap-2 border-b border-line px-3 py-2">
                <span className="font-bold text-brand-ink">&gt;</span>
                <span className="text-muted-foreground">{sym} &lt;GO&gt;</span><span className="lp-caret" aria-hidden />
                <span className="ms-auto text-faint">Simulated data</span>
            </p>
            <div className="grid gap-px bg-line md:grid-cols-[210px_minmax(0,1fr)_190px]">
                <div className="bg-page p-3">
                    <PaneHead code="WL" title="Watchlist" />
                    {SYMS.map((s) => (
                        <button key={s} type="button" aria-pressed={s === sym} onClick={() => setSym(s)}
                            className={cn('flex w-full items-center justify-between gap-2 border-s-2 border-transparent py-[5px] ps-2 hover:bg-hover aria-pressed:border-brand aria-pressed:bg-hover focus-visible:outline-2 focus-visible:outline-brand', !['NVDA', 'AAPL', 'MSFT', 'TSLA'].includes(s) && 'max-md:hidden')}>
                            <span className="font-semibold">{s}</span>
                            <span className="ms-auto text-muted-foreground"><Price sym={s} t={ticks[s]} /></span>
                            <Change v={ticks[s].chg} className="w-[54px] text-end text-[11px]" />
                        </button>
                    ))}
                </div>
                <div className="bg-page p-3">
                    <PaneHead code="GP" title={`${sym} · 1M`} />
                    <Chart sym={sym} last={t.price} candlestick overlays={['sma', 'ema']} className="h-[220px] md:h-[268px]" />
                </div>
                <div className="hidden bg-page p-3 md:block">
                    <PaneHead code="DES" title="Order book" />
                    {book.map((k) => {
                        const size = Math.round(rng(Math.abs(k * 97 + (k > 0 ? 1 : 2)) + t.seq)() * 4800 + 400);
                        return (
                            <p key={k} className="relative flex justify-between py-[3px]">
                                <span className={cn('absolute inset-y-0 end-0 opacity-20', k > 0 ? 'bg-down' : 'bg-up')} style={{ width: `${size / 60}%` }} />
                                <span className={k > 0 ? 'text-down' : 'text-up'}>{fmt(t.price * (1 + k * 0.0004), dpFor(t.price))}</span>
                                <span className="relative text-faint">{size.toLocaleString('en-US')}</span>
                            </p>
                        );
                    })}
                </div>
            </div>
            <div className="border-t border-line p-3">
                <PaneHead code="N" title="News wire" />
                {NEWS.map(([time, h], i) => (
                    <p key={h} className={cn('flex gap-3 py-1 text-muted-foreground', i > 1 && 'max-md:hidden')}>
                        <span className="text-faint">{time}</span><span className="truncate">{h}</span>
                    </p>
                ))}
            </div>
        </div>
    );
}
