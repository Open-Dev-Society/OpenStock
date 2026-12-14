'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { sma, SMA_PERIODS } from '@/lib/sma';
import { formatPrice } from '@/lib/utils';
import type { TraderQuote } from './quote';

// The stock page's live numbers. The page is ISR for a day; the numbers come from /s/[ticker]/quote (ISR hourly),
// fetched once per page view and shared by every block here. Quiet by rule: mono tabular numbers, and up/down colour
// only on numbers that move (change, extended-hours change, distance from a moving average).

const loads = new Map<string, Promise<TraderQuote | null>>();
function load(symbol: string) {
    let pending = loads.get(symbol);
    if (!pending) {
        pending = fetch(`/s/${encodeURIComponent(symbol)}/quote`)
            .then((res) => (res.ok ? (res.json() as Promise<TraderQuote>) : null))
            .catch(() => null);
        loads.set(symbol, pending);
    }
    return pending;
}

/** The quote for this page, or `undefined` while it loads and `null` when Yahoo has none. */
export function useQuote(symbol: string): TraderQuote | null | undefined {
    const [quote, setQuote] = useState<TraderQuote | null | undefined>(undefined);
    useEffect(() => {
        let live = true;
        load(symbol).then((q) => live && setQuote(q));
        return () => { live = false; };
    }, [symbol]);
    return quote;
}

const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 2 });
const signed = (n: number, digits = 2) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n).toFixed(digits)}`;
const dir = (n: number | null | undefined) => (n == null || n === 0 ? 'flat' : n > 0 ? 'up' : 'down');

function Move({ change, percent }: { change: number | null; percent: number | null }) {
    if (change == null || percent == null) return null;
    return (
        <span className="st-num st-move" data-dir={dir(change)}>
            {signed(change)} ({signed(percent)}%)
        </span>
    );
}

/** A low–high track with the current value marked. */
function RangeBar({ low, high, value, money }: { low: number; high: number; value: number; money: (n: number) => string }) {
    const at = high > low ? Math.min(100, Math.max(0, ((value - low) / (high - low)) * 100)) : 50;
    return (
        <div className="st-range">
            <div className="st-range-track" role="img" aria-label={`${money(value)} is ${at.toFixed(0)}% of the way from ${money(low)} to ${money(high)}`}>
                <span className="st-range-fill" style={{ width: `${at}%` }} />
                <span className="st-range-mark" style={{ left: `${at}%` }} />
            </div>
            <div className="st-range-ends st-num">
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

/** Price, move, freshness, extended hours, and the actions under them. */
export function LiveQuote({ symbol, actions }: { symbol: string; actions: ReactNode }) {
    const q = useQuote(symbol);
    if (q === undefined) {
        return (
            <div className="st-quote" aria-busy="true">
                <div className="st-wait" style={{ height: 44, width: 180 }} />
                <div className="st-wait" style={{ height: 18, width: 150, marginTop: 6 }} />
                <div className="st-wait" style={{ height: 14, width: 200, marginTop: 6 }} />
                {actions}
            </div>
        );
    }
    if (!q) {
        return (
            <div className="st-quote">
                <p className="st-empty">No quote from Yahoo Finance right now. The chart is unaffected.</p>
                {actions}
            </div>
        );
    }
    const money = (n: number) => formatPrice(n, q.currency);
    const asOf = when(q, q.time);
    return (
        <div className="st-quote">
            <p className="st-price st-num">{money(q.price)}</p>
            <p className="st-quote-move">
                <Move change={q.change} percent={q.changePercent} />
                {q.change != null && <span className="st-dim"> today</span>}
            </p>
            {asOf && <p className="st-label">Last trade {asOf} · {q.currency}</p>}
            {q.extended && (
                <p className="st-extended">
                    <span className="st-label">{q.extended.session === 'pre' ? 'Pre-market' : 'After hours'}</span>
                    <span className="st-num">{money(q.extended.price)}</span>
                    <Move change={q.extended.change} percent={q.extended.changePercent} />
                </p>
            )}
            {actions}
        </div>
    );
}

/** The numbers a trader checks before anything else, in one tight list. Rows without data are left out. */
export function LiveStats({ symbol }: { symbol: string }) {
    const q = useQuote(symbol);
    if (q === undefined) {
        return (
            <div className="st-stats" aria-busy="true">
                {[0, 1, 2, 3, 4].map((i) => (
                    <div key={i} className={i > 1 ? 'st-stat st-stat-wide' : 'st-stat'}>
                        <div className="st-wait" style={{ height: 14, width: 72 }} />
                        <div className="st-wait" style={{ height: i > 1 ? 28 : 20, marginTop: 4 }} />
                    </div>
                ))}
            </div>
        );
    }
    if (!q) return null;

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
                <span className="st-vol">
                    <span>{compact.format(q.volume)}</span>
                    {q.avgVolume ? <span className="st-dim">{(q.volume / q.avgVolume).toFixed(2)}× avg {compact.format(q.avgVolume)}</span> : null}
                </span>
            ),
        });
    if (q.marketCap != null) rows.push({ label: 'Market cap', value: `${compact.format(q.marketCap)} ${q.currency}` });
    if (q.pe != null) rows.push({ label: 'P/E (TTM)', value: q.pe.toFixed(2) });
    if (q.dividendYield != null) rows.push({ label: 'Div yield', value: `${q.dividendYield.toFixed(2)}%` });

    return (
        <dl className="st-stats">
            {rows.map((r) => (
                <div key={r.label} className={r.wide ? 'st-stat st-stat-wide' : 'st-stat'}>
                    <dt className="st-label">{r.label}</dt>
                    <dd className="st-num">{r.value}</dd>
                </div>
            ))}
        </dl>
    );
}

/** Price against its simple moving averages, from the same daily closes the SMA alerts use. */
export function LiveSma({ symbol }: { symbol: string }) {
    const q = useQuote(symbol);
    if (q === undefined) return <div className="st-wait" style={{ height: 180 }} aria-busy="true" />;
    if (!q) return <p className="st-empty">No daily history from Yahoo Finance right now.</p>;
    const closes = q.candles.map((c) => c.close);
    const rows = SMA_PERIODS.map((period) => ({ period, value: sma(closes, period) })).filter((r) => r.value != null) as { period: number; value: number }[];
    if (!rows.length) return <p className="st-empty">Not enough daily history for moving averages yet.</p>;
    return (
        <table className="st-table">
            <thead>
                <tr><th scope="col">Average</th><th scope="col">Value</th><th scope="col">Price vs average</th></tr>
            </thead>
            <tbody>
                {rows.map(({ period, value }) => {
                    const gap = (q.price / value - 1) * 100;
                    return (
                        <tr key={period}>
                            <th scope="row">SMA {period}</th>
                            <td className="st-num">{formatPrice(value, q.currency)}</td>
                            <td className="st-num"><span className="st-move" data-dir={dir(gap)}>{signed(gap)}%</span> <span className="st-dim">{gap >= 0 ? 'above' : 'below'}</span></td>
                        </tr>
                    );
                })}
            </tbody>
        </table>
    );
}
