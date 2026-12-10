// The eight indicators the real app lets you pin to every chart, computed from bars.
import type { Bar } from './data';

export type IndicatorId = 'SMA' | 'EMA' | 'BB' | 'VWAP' | 'RSI' | 'MACD' | 'STOCH' | 'ATR';
export const INDICATORS: { id: IndicatorId; name: string; pane: boolean }[] = [
    { id: 'SMA', name: 'Simple moving average (20)', pane: false },
    { id: 'EMA', name: 'Exponential moving average (50)', pane: false },
    { id: 'BB', name: 'Bollinger Bands (20, 2)', pane: false },
    { id: 'VWAP', name: 'VWAP', pane: false },
    { id: 'RSI', name: 'RSI (14)', pane: true },
    { id: 'MACD', name: 'MACD (12, 26, 9)', pane: true },
    { id: 'STOCH', name: 'Stochastic (14, 3)', pane: true },
    { id: 'ATR', name: 'ATR (14)', pane: true },
];

export type Pt = { time: number; value: number };
const at = (bars: Bar[], vals: (number | null)[]): Pt[] => vals.flatMap((v, i) => (v == null || !Number.isFinite(v) ? [] : [{ time: bars[i].time, value: v }]));

const smaArr = (xs: number[], n: number) => xs.map((_, i) => (i < n - 1 ? null : xs.slice(i - n + 1, i + 1).reduce((a, b) => a + b, 0) / n));
const emaArr = (xs: number[], n: number) => {
    const k = 2 / (n + 1);
    const out: (number | null)[] = [];
    let prev: number | null = null;
    xs.forEach((x, i) => {
        if (i < n - 1) { out.push(null); return; }
        prev = prev == null ? xs.slice(0, n).reduce((a, b) => a + b, 0) / n : x * k + prev * (1 - k);
        out.push(prev);
    });
    return out;
};

export const sma = (b: Bar[], n = 20) => at(b, smaArr(b.map((x) => x.close), n));
export const ema = (b: Bar[], n = 50) => at(b, emaArr(b.map((x) => x.close), n));

export function bollinger(b: Bar[], n = 20, k = 2) {
    const c = b.map((x) => x.close);
    const mid = smaArr(c, n);
    const sd = c.map((_, i) => (i < n - 1 ? null : Math.sqrt(c.slice(i - n + 1, i + 1).reduce((a, x) => a + (x - mid[i]!) ** 2, 0) / n)));
    return { upper: at(b, mid.map((m, i) => (m == null ? null : m + k * sd[i]!))), mid: at(b, mid), lower: at(b, mid.map((m, i) => (m == null ? null : m - k * sd[i]!))) };
}

export function vwap(b: Bar[]) {
    let pv = 0, v = 0;
    return at(b, b.map((x) => { pv += ((x.high + x.low + x.close) / 3) * x.volume; v += x.volume; return pv / v; }));
}

export function rsiArr(b: Bar[], n = 14) {
    const c = b.map((x) => x.close);
    const out: (number | null)[] = [null];
    let g = 0, l = 0;
    for (let i = 1; i < c.length; i++) {
        const d = c[i] - c[i - 1];
        if (i <= n) { g += Math.max(d, 0); l += Math.max(-d, 0); out.push(i === n ? 100 - 100 / (1 + g / (l || 1e-9)) : null); continue; }
        g = (g * (n - 1) + Math.max(d, 0)) / n; l = (l * (n - 1) + Math.max(-d, 0)) / n;
        out.push(100 - 100 / (1 + g / (l || 1e-9)));
    }
    return out;
}
export const rsi = (b: Bar[], n = 14) => at(b, rsiArr(b, n));

export function macd(b: Bar[]) {
    const c = b.map((x) => x.close);
    const f = emaArr(c, 12), s = emaArr(c, 26);
    const line = c.map((_, i) => (f[i] == null || s[i] == null ? null : f[i]! - s[i]!));
    const start = line.findIndex((x) => x != null);
    const sig: (number | null)[] = line.map(() => null);
    if (start >= 0) emaArr(line.slice(start) as number[], 9).forEach((v, i) => { sig[start + i] = v; });
    return { line: at(b, line), signal: at(b, sig), hist: at(b, line.map((x, i) => (x == null || sig[i] == null ? null : x - sig[i]!))) };
}

export function stoch(b: Bar[], n = 14, d = 3) {
    const k = b.map((_, i) => {
        if (i < n - 1) return null;
        const w = b.slice(i - n + 1, i + 1);
        const hi = Math.max(...w.map((x) => x.high)), lo = Math.min(...w.map((x) => x.low));
        return ((b[i].close - lo) / (hi - lo || 1)) * 100;
    });
    const start = k.findIndex((x) => x != null);
    const dl: (number | null)[] = k.map(() => null);
    if (start >= 0) smaArr(k.slice(start) as number[], d).forEach((v, i) => { dl[start + i] = v; });
    return { k: at(b, k), d: at(b, dl) };
}

export function atr(b: Bar[], n = 14) {
    const tr = b.map((x, i) => (i === 0 ? x.high - x.low : Math.max(x.high - x.low, Math.abs(x.high - b[i - 1].close), Math.abs(x.low - b[i - 1].close))));
    return at(b, emaArr(tr, n));
}

// Technicals rating, the way TradingView's gauge counts it: moving averages and oscillators vote
export type Rating = 'Strong sell' | 'Sell' | 'Neutral' | 'Buy' | 'Strong buy';
export function technicals(b: Bar[]) {
    const c = b.map((x) => x.close);
    const price = c[c.length - 1];
    const ma = [10, 20, 30, 50, 100, 200].flatMap((n) => [smaArr(c, n).at(-1), emaArr(c, n).at(-1)]).filter((x): x is number => x != null);
    const maBuy = ma.filter((m) => price > m).length, maSell = ma.length - maBuy;
    const r = rsiArr(b).at(-1) ?? 50;
    const m = macd(b);
    const st = stoch(b).k.at(-1)?.value ?? 50;
    const osc = [r < 30 ? 1 : r > 70 ? -1 : 0, (m.line.at(-1)?.value ?? 0) > (m.signal.at(-1)?.value ?? 0) ? 1 : -1, st < 20 ? 1 : st > 80 ? -1 : 0];
    const oscBuy = osc.filter((x) => x > 0).length, oscSell = osc.filter((x) => x < 0).length, oscNeutral = osc.length - oscBuy - oscSell;
    const score = (maBuy - maSell + oscBuy - oscSell) / (ma.length + osc.length);
    const rating: Rating = score > 0.5 ? 'Strong buy' : score > 0.1 ? 'Buy' : score < -0.5 ? 'Strong sell' : score < -0.1 ? 'Sell' : 'Neutral';
    return { score, rating, ma: { buy: maBuy, sell: maSell }, osc: { buy: oscBuy, sell: oscSell, neutral: oscNeutral }, rsi: r };
}
