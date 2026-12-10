'use client';

import Link from 'next/link';
import { useState } from 'react';
import { REGISTERED_USERS } from '@/lib/sponsors';
import { cn } from '@/lib/utils';
import { candles, pct } from '../data';
import { BY_SYM, money, type Quotes } from './feed';

const NOW = Date.UTC(2026, 11, 9, 20, 0) / 1000;
const LIST = ['AAPL', 'NVDA', 'MSFT', 'TSLA'];

function Line({ sym, last }: { sym: string; last: number }) {
    const v = [...candles(BY_SYM[sym], '1M', BY_SYM[sym].price, NOW).slice(-90, -1).map((b) => b.close), last];
    const min = Math.min(...v), max = Math.max(...v);
    const d = v.map((n, i) => `${i ? 'L' : 'M'}${((i / (v.length - 1)) * 600).toFixed(1)} ${(10 + (1 - (n - min) / (max - min || 1)) * 180).toFixed(1)}`).join('');
    return (
        <svg viewBox="0 0 600 200" preserveAspectRatio="none" className="mt-6 h-[200px] w-full sm:h-[280px]" role="img" aria-label={`${sym} price line, illustrative data`}>
            <defs><linearGradient id="tl-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--s-brand)" stopOpacity="0.18" /><stop offset="1" stopColor="var(--s-brand)" stopOpacity="0" /></linearGradient></defs>
            <path d={`${d}L600 200L0 200Z`} fill="url(#tl-fill)" />
            <path d={d} fill="none" stroke="var(--s-brand)" strokeWidth="2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
    );
}

export default function SimpleAct({ quotes, stars }: { quotes: Quotes; stars: string | null }) {
    const [sym, setSym] = useState('AAPL');
    const q = quotes[sym];
    return (
        <section className="tl-simple" aria-labelledby="simple-title">
            <div className="mx-auto max-w-[1160px] px-5">
                <h2 id="simple-title" className="tl-s-h">Simple when you want it.</h2>
                <p className="tl-s-sub">Not everyone wants a command line. The same markets, as a calm page: a price, a chart and the stocks you care about.</p>

                <div className="tl-s-card">
                    <div className="min-w-0 p-6 sm:p-10">
                        <p className="text-[15px] font-medium text-[var(--s-muted)]">{BY_SYM[sym].name}</p>
                        <p className="num mt-1 text-[48px] font-semibold leading-none tracking-[-0.045em] sm:text-[72px]">{money(sym, q.price)}</p>
                        <p className={cn('num mt-3 text-[16px] font-semibold', q.chg >= 0 ? 'text-[var(--s-up)]' : 'text-[var(--s-down)]')}>{pct(q.chg)} today</p>
                        <Line sym={sym} last={q.price} />
                    </div>
                    <div className="tl-s-list">
                        {LIST.map((s) => (
                            <button key={s} type="button" aria-pressed={s === sym} onClick={() => setSym(s)}>
                                <span className="text-start"><b>{BY_SYM[s].name.replace(/ (Inc|Corp)$/, '')}</b><small>{s}</small></span>
                                <span className="num text-end"><b>{money(s, quotes[s].price)}</b><small className={quotes[s].chg >= 0 ? 'text-[var(--s-up)]' : 'text-[var(--s-down)]'}>{pct(quotes[s].chg)}</small></span>
                            </button>
                        ))}
                        <p className="px-4 pt-2 text-[12px] text-[var(--s-muted)]">Illustrative prices.</p>
                    </div>
                </div>

                <ol className="tl-s-steps">
                    {[
                        ['Find it', 'Press ⌘K, search any exchange Finnhub covers, and keep it open as a tab.'],
                        ['Keep it', 'Star it, or file it into one of your named lists. It is saved to your account.'],
                        ['Hear about it', 'An email when your price is hit, and a short digest every Monday.'],
                    ].map(([title, body]) => (
                        <li key={title}><h3>{title}</h3><p>{body}</p></li>
                    ))}
                </ol>

                <div className="tl-s-end">
                    <p><span className="num">{REGISTERED_USERS}</span> registered users{stars && <>, <span className="num">{stars}</span> GitHub stars</>}, and a <Link href="/love">wall of love</Link>.</p>
                    <div className="flex flex-wrap justify-center gap-3">
                        <Link href="/sign-up" className="tl-s-btn">Get started free</Link>
                        <Link href="/sign-in" className="tl-s-btn is-quiet">Sign in</Link>
                    </div>
                </div>
            </div>
        </section>
    );
}
