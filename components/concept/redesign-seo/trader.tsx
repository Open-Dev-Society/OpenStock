import type { ReactNode } from 'react';
import { sma, SMA_PERIODS } from '@/lib/sma';
import { formatPrice } from '@/lib/utils';
import type { AlphaiTickerNews } from '@/lib/actions/alphai.helpers';
import type { StockSentimentInsights } from '@/lib/actions/adanos.helpers';
import type { TraderQuote } from './trader-data';
import './trader.css';

// The trader view's server pieces. Quiet by rule: hairlines, mono tabular numbers, and up/down colour only on
// numbers that move (change, extended-hours change, distance from a moving average). Rose marks what's yours.

const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 2 });
const signed = (n: number, digits = 2) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n).toFixed(digits)}`;
const dir = (n: number | null | undefined) => (n == null || n === 0 ? 'flat' : n > 0 ? 'up' : 'down');

/** A change and its percent, coloured by direction: "−7.21 (−2.13%)". */
export function Move({ change, percent, className = '' }: { change: number | null; percent: number | null; className?: string }) {
    if (change == null || percent == null) return null;
    return (
        <span className={`tr-num tr-move ${className}`} data-dir={dir(change)}>
            {signed(change)} ({signed(percent)}%)
        </span>
    );
}

/** A low–high track with the current value marked: the 52-week (or day) range at a glance. */
export function RangeBar({ low, high, value, money }: { low: number; high: number; value: number; money: (n: number) => string }) {
    const at = high > low ? Math.min(100, Math.max(0, ((value - low) / (high - low)) * 100)) : 50;
    return (
        <div className="tr-range">
            <div className="tr-range-track" role="img" aria-label={`${money(value)} is ${at.toFixed(0)}% of the way from ${money(low)} to ${money(high)}`}>
                <span className="tr-range-fill" style={{ width: `${at}%` }} />
                <span className="tr-range-mark" style={{ left: `${at}%` }} />
            </div>
            <div className="tr-range-ends tr-num">
                <span>{money(low)}</span>
                <span>{money(high)}</span>
            </div>
        </div>
    );
}

function when(q: TraderQuote, time: number | null) {
    if (!time) return null;
    return new Intl.DateTimeFormat('en-US', { timeZone: q.timezone ?? undefined, day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }).format(time * 1000);
}

/** Price, move, freshness, extended hours and the actions: the top of the key-numbers block. */
export function QuoteHead({ q, actions }: { q: TraderQuote; actions: ReactNode }) {
    const money = (n: number) => formatPrice(n, q.currency);
    const asOf = when(q, q.time);
    return (
        <div className="tr-quote">
            <p className="tr-price tr-num">{money(q.price)}</p>
            <p className="tr-quote-move">
                <Move change={q.change} percent={q.changePercent} />
                {q.change != null && <span className="tr-dim"> today</span>}
            </p>
            {asOf && <p className="tr-label tr-asof">Last trade {asOf} · {q.currency}</p>}
            {q.extended && (
                <p className="tr-extended">
                    <span className="tr-label">{q.extended.session === 'pre' ? 'Pre-market' : 'After hours'}</span>
                    <span className="tr-num">{money(q.extended.price)}</span>
                    <Move change={q.extended.change} percent={q.extended.changePercent} />
                </p>
            )}
            {actions}
        </div>
    );
}

/** The numbers a trader checks before anything else, in one tight list. Rows without data are left out. */
export function KeyStats({ q }: { q: TraderQuote }) {
    const money = (n: number) => formatPrice(n, q.currency);
    const rows: { label: string; value: ReactNode; wide?: boolean }[] = [];
    if (q.open != null) rows.push({ label: 'Open', value: money(q.open) });
    if (q.prevClose != null) rows.push({ label: 'Prev close', value: money(q.prevClose) });
    if (q.dayLow != null && q.dayHigh != null)
        rows.push({ label: 'Day range', wide: true, value: <RangeBar low={q.dayLow} high={q.dayHigh} value={q.price} money={money} /> });
    if (q.low52 != null && q.high52 != null)
        rows.push({ label: '52-week range', wide: true, value: <RangeBar low={q.low52} high={q.high52} value={q.price} money={money} /> });
    if (q.volume != null)
        rows.push({
            label: 'Volume',
            wide: true,
            value: (
                <span className="tr-vol">
                    <span>{compact.format(q.volume)}</span>
                    {q.avgVolume ? (
                        <span className="tr-dim">
                            {(q.volume / q.avgVolume).toFixed(2)}× avg {compact.format(q.avgVolume)}
                        </span>
                    ) : null}
                </span>
            ),
        });
    if (q.marketCap != null) rows.push({ label: 'Market cap', value: `${compact.format(q.marketCap)} ${q.currency}` });
    if (q.pe != null) rows.push({ label: 'P/E (TTM)', value: q.pe.toFixed(2) });
    if (q.dividendYield != null) rows.push({ label: 'Div yield', value: `${q.dividendYield.toFixed(2)}%` });

    return (
        <dl className="tr-stats">
            {rows.map((r) => (
                <div key={r.label} className={r.wide ? 'tr-stat tr-stat-wide' : 'tr-stat'}>
                    <dt className="tr-label">{r.label}</dt>
                    <dd className="tr-num">{r.value}</dd>
                </div>
            ))}
        </dl>
    );
}

/** Price against its simple moving averages, from the same daily closes the SMA alerts use. */
export function SmaTable({ q }: { q: TraderQuote }) {
    const closes = q.candles.map((c) => c.close);
    const rows = SMA_PERIODS.map((period) => ({ period, value: sma(closes, period) })).filter((r) => r.value != null) as { period: number; value: number }[];
    if (!rows.length) return <p className="tr-empty">Not enough daily history for moving averages yet.</p>;
    return (
        <table className="tr-table">
            <thead>
                <tr><th scope="col">Average</th><th scope="col">Value</th><th scope="col">Price vs average</th></tr>
            </thead>
            <tbody>
                {rows.map(({ period, value }) => {
                    const gap = (q.price / value - 1) * 100;
                    return (
                        <tr key={period}>
                            <th scope="row">SMA {period}</th>
                            <td className="tr-num">{formatPrice(value, q.currency)}</td>
                            <td className="tr-num"><span className="tr-move" data-dir={dir(gap)}>{signed(gap)}%</span> <span className="tr-dim">{gap >= 0 ? 'above' : 'below'}</span></td>
                        </tr>
                    );
                })}
            </tbody>
        </table>
    );
}

export type AlertRow = { _id: string; condition: 'ABOVE' | 'BELOW'; targetPrice: number; target?: 'PRICE' | 'SMA'; smaPeriod?: number; active: boolean; triggered: boolean; expiresAt: string };

/** The signed-in reader's own alerts on this symbol (rose: yours). */
export function AlertList({ alerts, currency }: { alerts: AlertRow[]; currency: string }) {
    if (!alerts.length) return <p className="tr-empty">No alerts on this symbol yet. Set one from the price above.</p>;
    return (
        <ul className="tr-rows">
            {alerts.map((a) => (
                <li key={a._id} className="tr-row tr-yours">
                    <span>
                        {a.target === 'SMA'
                            ? `Crosses ${a.condition === 'ABOVE' ? 'above' : 'below'} SMA ${a.smaPeriod}`
                            : <>{a.condition === 'ABOVE' ? 'Rises above' : 'Falls below'} <span className="tr-num">{formatPrice(a.targetPrice, currency)}</span></>}
                    </span>
                    <span className="tr-label">
                        {a.triggered ? 'Triggered' : a.active ? `Active · until ${new Date(a.expiresAt).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}` : 'Paused'}
                    </span>
                </li>
            ))}
        </ul>
    );
}

const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
function ago(iso: string | null) {
    if (!iso) return '';
    const hours = Math.round((new Date(iso).getTime() - Date.now()) / 3_600_000);
    return Math.abs(hours) < 24 ? relative.format(hours, 'hour') : relative.format(Math.round(hours / 24), 'day');
}

/** AlphAI's rated headlines (relevance 1–10, with the one-line impact for this symbol). */
export function NewsList({ news }: { news: AlphaiTickerNews }) {
    return (
        <ul className="tr-rows">
            {news.items.map((item) => (
                <li key={item.id}>
                    <a href={item.url} target="_blank" rel="noopener noreferrer" className="tr-news">
                        <span className="tr-num tr-score" title={`AlphAI relevance ${item.relevance} of 10`}>{item.relevance}/10</span>
                        <span className="min-w-0">
                            <span className="tr-news-title">{item.title}</span>
                            {item.impact && (
                                <span className="tr-news-impact">
                                    {item.sentiment && <span className="tr-move" data-dir={item.sentiment === 'positive' ? 'up' : item.sentiment === 'negative' ? 'down' : 'flat'}>{item.sentiment}: </span>}
                                    <bdi>{item.impact}</bdi>
                                </span>
                            )}
                            <span className="tr-label">
                                {[item.source, ago(item.publishedAt), item.outlets > 1 ? `${item.outlets} outlets` : ''].filter(Boolean).join(' · ')}
                            </span>
                        </span>
                    </a>
                </li>
            ))}
        </ul>
    );
}

/** Social and news sentiment by source (Adanos): buzz, bullish share, trend. */
export function SentimentList({ insight }: { insight: StockSentimentInsights }) {
    return (
        <>
            <p className="tr-sub tr-num">
                Buzz {insight.averageBuzz.toFixed(0)}/100
                {insight.bullishAverage != null && <> · {insight.bullishAverage.toFixed(0)}% bullish</>} · {insight.sourceAlignment}
            </p>
            <table className="tr-table">
                <thead>
                    <tr><th scope="col">Source</th><th scope="col">Buzz</th><th scope="col">Bullish</th><th scope="col">Trend</th></tr>
                </thead>
                <tbody>
                    {insight.sources.map((s) => (
                        <tr key={s.source}>
                            <th scope="row">{s.source === 'news' ? 'News' : s.label}</th>
                            <td className="tr-num">{s.buzzScore.toFixed(0)}</td>
                            <td className="tr-num">{s.bullishPct != null ? `${s.bullishPct.toFixed(0)}%` : '—'}</td>
                            <td className="tr-num"><span className="tr-move" data-dir={s.trend === 'rising' ? 'up' : s.trend === 'falling' ? 'down' : 'flat'}>{s.trend ?? '—'}</span></td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </>
    );
}

/** A quiet block below the fold: a small label over a hairline, then its content. */
export function Block({ id, title, aside, children, className = '' }: { id: string; title: string; aside?: ReactNode; children: ReactNode; className?: string }) {
    return (
        <section className={`tr-block ${className}`} aria-labelledby={id}>
            <header className="tr-block-head">
                <h2 id={id} className="tr-block-title">{title}</h2>
                {aside}
            </header>
            {children}
        </section>
    );
}
