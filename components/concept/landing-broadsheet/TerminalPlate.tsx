'use client';

import { useState } from 'react';
import { Chart, useTicks } from '@/components/concept/landing/Preview';
import { ALL, dpFor, fmt, hash, pct, rng } from '../data';
import { cn } from '@/lib/utils';

// The Terminal view as the lead photograph. Forked from the shared TerminalPreview so every pane shows a real
// OpenStock feature: the shared one has an order book, which OpenStock doesn't have.

type Ticks = ReturnType<typeof useTicks>;

const bySym = Object.fromEntries(ALL.map((i) => [i.sym, i]));
// Must match the symbols useTicks simulates
const SYMS = ['NVDA', 'AAPL', 'MSFT', 'TSLA', 'RELIANCE', 'SAP', 'PKO', 'BTC'];
const SOURCES = ['Reddit', 'X', 'News', 'Polymarket'];

// Headlines from the simulated wire, each with an AI relevance score (1-10) and what it means, as the app shows
const NEWS: [time: string, score: number, head: string, means: string][] = [
    ['09:04', 8, 'Chipmakers extend gains as semiconductor index tops session high', 'Sector momentum'],
    ['08:57', 6, 'Treasury yields ease after softer producer-price reading', 'Rates tailwind'],
    ['08:49', 3, 'Warsaw blue chips rise with banks leading the WIG20', 'Little direct impact'],
    ['08:41', 2, 'Oil steadies as traders weigh supply outlook into year end', 'Not material'],
];

const Price = ({ sym, t }: { sym: string; t: Ticks[string] }) => (
    <span key={t.seq} className={cn('num rounded-[4px] px-1', t.dir > 0 && 'lp-up', t.dir < 0 && 'lp-down')}>
        {bySym[sym].ccy}{fmt(t.price, dpFor(t.price))}
    </span>
);
const Change = ({ v, className }: { v: number; className?: string }) => <span className={cn('num', v >= 0 ? 'text-up' : 'text-down', className)}>{pct(v)}</span>;

const PaneHead = ({ code, title }: { code: string; title: string }) => (
    <p className="mb-2 flex items-center gap-2 text-[10px] uppercase tracking-[0.08em] text-faint">
        <span className="rounded-[3px] bg-brand-soft px-1 font-bold text-brand-ink">{code}</span>{title}
    </p>
);

export default function TerminalPlate({ ticks }: { ticks: Ticks }) {
    // AAPL's simulated month ranges across the whole pane; NVDA's climbs from one corner
    const [sym, setSym] = useState('AAPL');
    const t = ticks[sym];
    // Illustrative bullishness per source, seeded per symbol so it doesn't flicker
    const r = rng(hash(sym + 'sent'));
    const mood = SOURCES.map((s) => [s, Math.round(30 + r() * 50)] as const);
    const overall = Math.round(mood.reduce((a, [, v]) => a + v, 0) / mood.length);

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
                <div className="hidden flex-col bg-page p-3 md:flex">
                    <PaneHead code="SENT" title="Sentiment" />
                    <p className="mt-3 text-[10px] uppercase tracking-[0.08em] text-faint">Bullish</p>
                    <p className="num text-[28px] font-bold leading-none tracking-[-0.03em]">{overall}%</p>
                    <div className="mt-auto flex flex-col gap-3 pt-4">
                        {mood.map(([source, v]) => (
                            <div key={source}>
                                <p className="flex justify-between text-muted-foreground"><span>{source}</span><span className="num">{v}%</span></p>
                                <div className="mt-1 h-1 rounded-full bg-hover">
                                    <div className={cn('h-full rounded-full', v >= 50 ? 'bg-up' : 'bg-down')} style={{ width: `${v}%` }} />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            <div className="border-t border-line p-3">
                <PaneHead code="N" title="News, AI-rated 1 to 10" />
                {NEWS.map(([time, score, head, means], i) => (
                    <p key={head} className={cn('flex items-center gap-3 py-1 text-muted-foreground', i > 1 && 'max-md:hidden')}>
                        <span className="text-faint">{time}</span>
                        <span className={cn('num w-[22px] shrink-0 rounded-[3px] text-center font-bold', score >= 7 ? 'bg-brand-soft text-brand-ink' : 'bg-hover text-faint')} title={`Relevance ${score} of 10`}>{score}</span>
                        <span className="min-w-0 truncate">{head}</span>
                        <span className="ms-auto hidden shrink-0 text-faint lg:inline">{means}</span>
                    </p>
                ))}
            </div>
        </div>
    );
}
