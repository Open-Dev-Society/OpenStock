import { candles, sma, type Bar } from '../data';
import { BY_SYM } from './feed';

export const INDICATORS = ['SMA', 'EMA', 'Bollinger', 'VWAP', 'RSI', 'MACD', 'Stochastic', 'ATR'] as const;
export type Indicator = (typeof INDICATORS)[number];
const LOWER: Indicator[] = ['RSI', 'MACD', 'Stochastic', 'ATR'];

const NOW = Date.UTC(2026, 11, 9, 20, 0) / 1000; // fixed, so server and browser draw the same candles
const W = 900;

const ema = (v: number[], n: number) => v.reduce<number[]>((a, x, i) => (a.push(i ? a[i - 1] + (x - a[i - 1]) * (2 / (n + 1)) : x), a), []);
const roll = (v: number[], n: number, f: (w: number[]) => number) => v.map((_, i) => f(v.slice(Math.max(0, i - n + 1), i + 1)));
const avg = (w: number[]) => w.reduce((s, x) => s + x, 0) / w.length;

function lower(kind: Indicator, bars: Bar[]): number[][] {
    const close = bars.map((b) => b.close);
    if (kind === 'MACD') {
        const slow = ema(close, 26);
        const macd = ema(close, 12).map((x, i) => x - slow[i]);
        return [macd, ema(macd, 9)];
    }
    if (kind === 'Stochastic') {
        const hi = roll(bars.map((b) => b.high), 14, (w) => Math.max(...w));
        const lo = roll(bars.map((b) => b.low), 14, (w) => Math.min(...w));
        const k = close.map((c, i) => (100 * (c - lo[i])) / (hi[i] - lo[i] || 1));
        return [k, roll(k, 3, avg)];
    }
    if (kind === 'ATR') {
        const tr = bars.map((b, i) => Math.max(b.high - b.low, i ? Math.abs(b.high - close[i - 1]) : 0, i ? Math.abs(b.low - close[i - 1]) : 0));
        return [roll(tr, 14, avg)];
    }
    const diff = close.map((c, i) => (i ? c - close[i - 1] : 0));
    const up = roll(diff.map((d) => Math.max(d, 0)), 14, avg);
    const down = roll(diff.map((d) => Math.max(-d, 0)), 14, avg);
    return [up.map((u, i) => 100 - 100 / (1 + u / (down[i] || 1e-9)))];
}

const path = (v: number[], x: (i: number) => number, y: (n: number) => number) => v.map((n, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(n).toFixed(1)}`).join('');
const scale = (values: number[], height: number) => {
    const min = Math.min(...values), max = Math.max(...values);
    return (n: number) => 6 + (1 - (n - min) / (max - min || 1)) * (height - 12);
};

export default function Chart({ sym, last, on, count = 70, className }: { sym: string; last: number; on: Indicator[]; count?: number; className?: string }) {
    const all = candles(BY_SYM[sym], '1M', BY_SYM[sym].price, NOW);
    const tail = all[all.length - 1];
    all[all.length - 1] = { ...tail, close: last, high: Math.max(tail.high, last), low: Math.min(tail.low, last) };
    const view = all.slice(-count);
    const close = all.map((b) => b.close);
    const x = (i: number) => (i + 0.5) * (W / view.length);

    const mean = sma(all, 20).slice(-count).map((p) => p.value);
    const sd = roll(close, 20, (w) => { const m = avg(w); return Math.sqrt(avg(w.map((n) => (n - m) ** 2))); }).slice(-count);
    const fast = ema(close, 12).slice(-count);
    let pv = 0, vol = 0;
    const vwap = view.map((b) => { pv += ((b.high + b.low + b.close) / 3) * b.volume; vol += b.volume; return pv / vol; });
    const bandUp = mean.map((m, i) => m + 2 * sd[i]);
    const bandDown = mean.map((m, i) => m - 2 * sd[i]);

    const H = 300;
    const y = scale([...view.map((b) => b.high), ...view.map((b) => b.low), ...(on.includes('Bollinger') ? [...bandUp, ...bandDown] : [])], H);
    const sub = [...on].reverse().find((i) => LOWER.includes(i));
    const series = sub ? lower(sub, all).map((s) => s.slice(-count)) : [];
    const ys = sub ? scale(series.flat(), 80) : null;
    const line = { fill: 'none', strokeWidth: 1.4, vectorEffect: 'non-scaling-stroke' as const };
    const width = (W / view.length) * 0.62;

    return (
        <div className={className}>
            <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="block min-h-0 w-full flex-1" role="img" aria-label={`${sym} candlestick chart, illustrative data`}>
                {[0.25, 0.5, 0.75].map((f) => <line key={f} x1="0" x2={W} y1={H * f} y2={H * f} stroke="var(--tl-hair)" vectorEffect="non-scaling-stroke" />)}
                {on.includes('Bollinger') && <path d={`${path(bandUp, x, y)}${[...bandDown].map((n, i) => `L${x(i).toFixed(1)} ${y(n).toFixed(1)}`).reverse().join('')}Z`} fill="var(--brand)" opacity="0.1" />}
                {view.map((b, i) => {
                    const c = b.close >= b.open ? 'var(--up)' : 'var(--down)';
                    return (
                        <g key={b.time}>
                            <line x1={x(i)} x2={x(i)} y1={y(b.high)} y2={y(b.low)} stroke={c} vectorEffect="non-scaling-stroke" />
                            <rect x={x(i) - width / 2} width={width} y={y(Math.max(b.open, b.close))} height={Math.max(1.5, Math.abs(y(b.open) - y(b.close)))} fill={c} />
                        </g>
                    );
                })}
                {on.includes('SMA') && <path d={path(mean, x, y)} stroke="var(--brand-ink)" {...line} />}
                {on.includes('EMA') && <path d={path(fast, x, y)} stroke="var(--warn)" {...line} />}
                {on.includes('VWAP') && <path d={path(vwap, x, y)} stroke="oklch(0.72 0.14 300)" {...line} />}
            </svg>
            {sub && ys && (
                <div className="relative mt-2 border-t border-[var(--tl-hair)] pt-2">
                    <span className="absolute start-0 top-1 text-[10px] text-faint">{sub}</span>
                    <svg viewBox={`0 0 ${W} 80`} preserveAspectRatio="none" className="block h-[60px] w-full" aria-hidden>
                        {series.map((s, i) => <path key={i} d={path(s, x, ys)} stroke={i ? 'var(--warn)' : 'var(--brand)'} {...line} />)}
                    </svg>
                </div>
            )}
        </div>
    );
}
