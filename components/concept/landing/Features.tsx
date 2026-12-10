'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Chart } from './Preview';

const Cell = ({ title, body, className, children }: { title: string; body: ReactNode; className?: string; children?: ReactNode }) => (
    <article className={cn('lp-cell lp-reveal flex min-w-0 flex-col gap-5 p-6 sm:p-8', className)}>
        <div className="max-w-[460px]">
            <h3 className="text-[22px] font-bold leading-tight tracking-[-0.035em]">{title}</h3>
            <p className="mt-2 text-[14.5px] leading-relaxed text-muted-foreground">{body}</p>
        </div>
        {children && <div className="mt-auto min-w-0">{children}</div>}
    </article>
);

const Chip = ({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) => (
    <button type="button" aria-pressed={on} onClick={onClick}
        className="h-8 rounded-full px-3 text-[12px] font-semibold text-faint shadow-[inset_0_0_0_1px_var(--line-strong)] transition-colors hover:text-foreground aria-pressed:bg-brand-soft aria-pressed:text-brand-ink aria-pressed:shadow-none focus-visible:outline-2 focus-visible:outline-brand">
        {children}
    </button>
);

function Charts() {
    const [on, setOn] = useState<('sma' | 'ema' | 'bb')[]>(['sma', 'bb']);
    const toggle = (k: 'sma' | 'ema' | 'bb') => setOn((v) => (v.includes(k) ? v.filter((x) => x !== k) : [...v, k]));
    return (
        <>
            <Chart sym="MSFT" last={431.2} candlestick overlays={on} className="h-[220px] sm:h-[280px]" />
            <div className="mt-4 flex flex-wrap items-center gap-2">
                <Chip on={on.includes('sma')} onClick={() => toggle('sma')}>SMA</Chip>
                <Chip on={on.includes('ema')} onClick={() => toggle('ema')}>EMA</Chip>
                <Chip on={on.includes('bb')} onClick={() => toggle('bb')}>Bollinger</Chip>
                <span className="text-[12px] text-faint">plus VWAP, RSI, MACD, Stochastic and ATR in the app</span>
            </div>
        </>
    );
}

const SENTIMENT: [string, number][] = [['Reddit', 68], ['X', 57], ['News', 74], ['Polymarket', 61]];
const AVERAGES = ['20', '50', '100', '200'] as const;
const LANGS = [
    { code: 'en', label: 'English', dir: 'ltr', text: 'Your watchlist, in your language.' },
    { code: 'pl', label: 'Polski', dir: 'ltr', text: 'Twoja lista obserwowanych, w Twoim języku.' },
    { code: 'ar', label: 'العربية', dir: 'rtl', text: 'قائمة المتابعة، بلغتك.' },
] as const;

function Alerts() {
    const [ma, setMa] = useState<(typeof AVERAGES)[number]>('50');
    return (
        <>
            <div className="flex flex-wrap gap-2">{AVERAGES.map((d) => <Chip key={d} on={ma === d} onClick={() => setMa(d)}>{d}-day</Chip>)}</div>
            <div className="mt-3 rounded-[12px] bg-page p-4 text-[13px]">
                <p className="text-faint">Email · example</p>
                <p className="mt-1 font-semibold">AAPL crossed its {ma}-day moving average</p>
            </div>
        </>
    );
}

function Languages() {
    const [i, setI] = useState(0);
    const l = LANGS[i];
    return (
        <>
            <div className="flex flex-wrap gap-2">{LANGS.map((x, k) => <Chip key={x.code} on={i === k} onClick={() => setI(k)}><span lang={x.code}>{x.label}</span></Chip>)}</div>
            <p key={l.code} lang={l.code} dir={l.dir} className="lp-swap mt-3 min-h-[56px] text-[18px] font-semibold leading-snug">{l.text}</p>
        </>
    );
}

export default function Features() {
    return (
        <section id="inside" className="mx-auto mt-32 max-w-[1200px] scroll-mt-20 px-4 sm:px-5">
            <h2 className="lp-h2 max-w-[760px]">Everything you check before you decide.</h2>
            <div className="lp-grid mt-10 lg:grid-cols-6">
                <Cell className="lg:col-span-4" title="Candles you can draw on" body="TradingView charts with trend lines, Fibonacci, shapes and text, in fullscreen when you need room. Pick indicators once and they stay on every chart. Financials, technicals, the company profile and dividend yield sit beside it.">
                    <Charts />
                </Cell>
                <Cell className="lg:col-span-2" title="One shortcut to any stock" body="Press ⌘K, search every exchange Finnhub covers, and keep stocks open as tabs, like a browser.">
                    <div className="rounded-[12px] bg-page p-2 text-[13px]">
                        <p className="flex items-center justify-between border-b border-line px-2 pb-2"><span>rel<span className="lp-caret" aria-hidden /></span><kbd className="rounded-[5px] px-1.5 font-mono text-[11px] text-faint shadow-[inset_0_0_0_1px_var(--line-strong)]">⌘K</kbd></p>
                        {[['RELIANCE', 'Reliance Industries', 'NSE'], ['REL', 'RELX', 'LSE'], ['RS', 'Reliance Inc', 'NYSE']].map(([s, n, e], i) => (
                            <p key={s} className={cn('mt-1 flex gap-3 rounded-[8px] px-2 py-1.5', i === 0 && 'bg-hover')}><b>{s}</b><span className="min-w-0 truncate text-faint">{n}</span><span className="ms-auto text-faint">{e}</span></p>
                        ))}
                    </div>
                </Cell>
                <Cell className="lg:col-span-2" title="The mood, in one read" body="Sentiment from Reddit, X, news and Polymarket, side by side for each stock.">
                    <dl className="space-y-2.5 text-[12px]">
                        {SENTIMENT.map(([k, v]) => (
                            <div key={k} className="grid grid-cols-[80px_minmax(0,1fr)_32px] items-center gap-2">
                                <dt className="text-faint">{k}</dt>
                                <dd className="h-1.5 overflow-hidden rounded-full bg-page"><span className="lp-bar block h-full rounded-full bg-brand" style={{ width: `${v}%` }} /></dd>
                                <dd className="num text-end">{v}</dd>
                            </div>
                        ))}
                    </dl>
                    <p className="mt-3 text-[11px] text-faint">Example values.</p>
                </Cell>
                <Cell className="lg:col-span-2" title="News, rated by AI" body="Recent stories scored 1 to 10 for relevance, with what each one means for the stock.">
                    <ul className="space-y-2 text-[13px]">
                        {[[9, 'Quarterly guidance raised'], [6, 'Supplier adds capacity'], [2, 'Sector roundup mentions the name']].map(([score, headline]) => (
                            <li key={headline} className="flex items-center gap-3 rounded-[10px] bg-page px-3 py-2">
                                <span className={cn('num grid size-7 shrink-0 place-items-center rounded-[8px] font-bold', Number(score) > 7 ? 'bg-brand text-on-brand' : 'bg-hover text-muted-foreground')}>{score}</span>
                                <span className="min-w-0 truncate">{headline}</span>
                            </li>
                        ))}
                    </ul>
                    <p className="mt-3 text-[11px] text-faint">Example headlines.</p>
                </Cell>
                <Cell className="lg:col-span-2" title="Alerts that find you" body="Set a target price, or follow a moving average. Checked every 5 minutes and emailed to you in realtime mode.">
                    <Alerts />
                </Cell>
                <Cell className="lg:col-span-2" title="Lists for every idea" body="Star up to 50 stocks, then sort them into up to 10 named lists of 50, from any row or straight from search.">
                    <div className="flex flex-wrap gap-2 text-[13px]">
                        {['Starred', 'Dividends', 'Banks', 'India', 'Watch for entry'].map((n, i) => <span key={n} className={cn('rounded-[8px] px-3 py-1.5', i ? 'bg-page text-muted-foreground' : 'bg-brand-soft font-semibold text-brand-ink')}>{n}</span>)}
                    </div>
                </Cell>
                <Cell className="lg:col-span-2" title="A Monday digest" body="A short, AI-written summary of the week’s news for the stocks you watch, by email.">
                    <div className="rounded-[12px] bg-page p-4 text-[13px]">
                        <p className="text-faint">Monday · example email</p>
                        <p className="mt-1 font-semibold">Your week in 6 stocks</p>
                        <p className="mt-1 leading-relaxed text-muted-foreground">Chipmakers led, banks were flat, and two of your names report this week.</p>
                    </div>
                </Cell>
                <Cell className="lg:col-span-2" title="Your language, either direction" body="The app, sign-in pages and emails in English, Polish and Arabic, with Arabic laid out right to left. Fits phones from 320px.">
                    <Languages />
                </Cell>
                <Cell className="lg:col-span-6" title="Open pages, no account" body="A chart and the latest SEC filings for every S&P 500 and Nasdaq-100 company, plus plain comparison guides.">
                    <div className="flex flex-wrap gap-2 font-mono text-[13px]">
                        {['/s/aapl', '/s/nvda', '/s/msft', '/s/tsla', '/compare'].map((href) => (
                            <Link key={href} href={href} className="rounded-[8px] bg-page px-3 py-2 text-brand-ink transition-colors hover:bg-hover">{href}</Link>
                        ))}
                    </div>
                </Cell>
            </div>
        </section>
    );
}
