'use client';

import { useEffect, useRef, useState } from 'react';
import {
    createChart, CandlestickSeries, HistogramSeries, LineSeries, ColorType, CrosshairMode, LineStyle,
    type IChartApi, type ISeriesApi, type SeriesType, type UTCTimestamp,
} from 'lightweight-charts';
import { candles, fmt, dpFor, type Bar, type Instrument, type Tf } from './data';
import { INDICATORS, atr, bollinger, ema, macd, rsi, sma, stoch, vwap, type IndicatorId, type Pt } from './indicators';

// The chart library parses its own colours, so the theme tokens are given as hex
const C = { up: '#3eba65', down: '#f2706a', brand: '#47d9bb', violet: '#b28fef', amber: '#e8b04b', blue: '#6aa8f2', text: '#88867e', grid: 'rgba(173,171,163,0.06)', cross: 'rgba(173,171,163,0.35)', label: '#2c2b27' };
export const IND_COLOR: Record<IndicatorId, string> = { SMA: C.brand, EMA: C.violet, BB: C.blue, VWAP: C.amber, RSI: C.violet, MACD: C.brand, STOCH: C.amber, ATR: C.blue };

type Legend = { o: number; h: number; l: number; c: number; v: number; chg: number };
type Line = { s: ISeriesApi<SeriesType>; data: (b: Bar[]) => { time: number; value: number; color?: string }[] };

const t = (x: number) => x as UTCTimestamp;
const volColor = (b: Bar) => (b.close >= b.open ? 'rgba(62,186,101,0.32)' : 'rgba(242,112,106,0.32)');

export default function MainChart({ inst, tf, price, indicators }: { inst: Instrument; tf: Tf; price: number; indicators: IndicatorId[] }) {
    const el = useRef<HTMLDivElement>(null);
    const chart = useRef<IChartApi | null>(null);
    const s = useRef<{ c: ISeriesApi<'Candlestick'>; v: ISeriesApi<'Histogram'> } | null>(null);
    const lines = useRef<Line[]>([]);
    const bars = useRef<Bar[]>([]);
    const hovering = useRef(false);
    const [legend, setLegend] = useState<Legend | null>(null);
    const dp = dpFor(price);

    const legendFor = (b: Bar, prev?: Bar): Legend => ({ o: b.open, h: b.high, l: b.low, c: b.close, v: b.volume, chg: prev ? (b.close / prev.close - 1) * 100 : 0 });

    // Create once
    useEffect(() => {
        if (!el.current) return;
        const mono = getComputedStyle(document.body).getPropertyValue('--font-plex-mono') || 'monospace';
        const ch = createChart(el.current, {
            autoSize: true,
            layout: { background: { type: ColorType.Solid, color: 'transparent' }, textColor: C.text, fontFamily: `${mono}, ui-monospace, monospace`, fontSize: 11, attributionLogo: true, panes: { separatorColor: 'rgba(173,171,163,0.14)', separatorHoverColor: 'rgba(71,217,187,0.2)' } },
            grid: { vertLines: { color: C.grid }, horzLines: { color: C.grid } },
            crosshair: {
                mode: CrosshairMode.Normal,
                vertLine: { color: C.cross, style: LineStyle.Dashed, labelBackgroundColor: C.label },
                horzLine: { color: C.cross, style: LineStyle.Dashed, labelBackgroundColor: C.label },
            },
            rightPriceScale: { borderVisible: false, scaleMargins: { top: 0.1, bottom: 0.24 } },
            timeScale: { borderVisible: false, timeVisible: true, secondsVisible: false, rightOffset: 6 },
        });
        const c = ch.addSeries(CandlestickSeries, { upColor: C.up, downColor: C.down, wickUpColor: C.up, wickDownColor: C.down, borderVisible: false, priceLineColor: C.brand, priceLineStyle: LineStyle.Dotted });
        const v = ch.addSeries(HistogramSeries, { priceFormat: { type: 'volume' }, priceScaleId: 'vol', lastValueVisible: false, priceLineVisible: false });
        ch.priceScale('vol').applyOptions({ scaleMargins: { top: 0.82, bottom: 0 } });
        ch.subscribeCrosshairMove((p) => {
            const d = p.time ? bars.current.findIndex((b) => b.time === p.time) : -1;
            hovering.current = d >= 0;
            const all = bars.current;
            if (d >= 0) setLegend(legendFor(all[d], all[d - 1]));
            else if (all.length) setLegend(legendFor(all[all.length - 1], all[all.length - 2]));
        });
        chart.current = ch;
        s.current = { c, v };
        // Refit when the panel changes size (fullscreen, window resize)
        const ro = new ResizeObserver(() => ch.timeScale().fitContent());
        ro.observe(el.current);
        return () => { ro.disconnect(); ch.remove(); chart.current = null; s.current = null; lines.current = []; };
    }, []);

    // New symbol or timeframe: rebuild history ending at the live price
    useEffect(() => {
        if (!s.current) return;
        const b = candles(inst, tf, price, Date.now() / 1000);
        bars.current = b;
        s.current.c.setData(b.map((x) => ({ time: t(x.time), open: x.open, high: x.high, low: x.low, close: x.close })));
        s.current.v.setData(b.map((x) => ({ time: t(x.time), value: x.volume, color: volColor(x) })));
        s.current.c.applyOptions({ priceFormat: { type: 'price', precision: dpFor(price), minMove: 1 / 10 ** dpFor(price) } });
        lines.current.forEach((l) => l.s.setData(l.data(b).map((x) => ({ ...x, time: t(x.time) }))));
        chart.current?.timeScale().fitContent();
        setLegend(legendFor(b[b.length - 1], b[b.length - 2]));
        // eslint-disable-next-line react-hooks/exhaustive-deps -- price is read once per rebuild; ticks go through the effect below
    }, [inst, tf]);

    // Pinned indicators: overlays on the price pane, oscillators in a pane each
    useEffect(() => {
        const ch = chart.current;
        if (!ch) return;
        lines.current.forEach((l) => ch.removeSeries(l.s));
        lines.current = [];
        for (let i = ch.panes().length - 1; i > 0; i--) ch.removePane(i);
        const base = { lineWidth: 1 as const, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false };
        const add = (pane: number, color: string, data: Line['data'], opts: object = {}) => {
            const line = ch.addSeries(LineSeries, { ...base, color, ...opts }, pane);
            lines.current.push({ s: line, data });
        };
        let pane = 0;
        for (const id of INDICATORS.map((x) => x.id).filter((x) => indicators.includes(x))) {
            const col = IND_COLOR[id];
            if (id === 'SMA') add(0, col, (b) => sma(b, 20));
            if (id === 'EMA') add(0, col, (b) => ema(b, 50));
            if (id === 'VWAP') add(0, col, vwap, { lineStyle: LineStyle.Dashed });
            if (id === 'BB') {
                add(0, col, (b) => bollinger(b).upper);
                add(0, col, (b) => bollinger(b).mid, { lineStyle: LineStyle.Dotted });
                add(0, col, (b) => bollinger(b).lower);
            }
            if (id === 'RSI') {
                pane += 1;
                add(pane, col, (b) => rsi(b), { lastValueVisible: true, autoscaleInfoProvider: () => ({ priceRange: { minValue: 0, maxValue: 100 } }) });
                add(pane, 'rgba(173,171,163,0.3)', (b) => rsi(b).map((p) => ({ ...p, value: 70 })), { lineStyle: LineStyle.Dashed });
                add(pane, 'rgba(173,171,163,0.3)', (b) => rsi(b).map((p) => ({ ...p, value: 30 })), { lineStyle: LineStyle.Dashed });
            }
            if (id === 'MACD') {
                pane += 1;
                const hist = ch.addSeries(HistogramSeries, { priceLineVisible: false, lastValueVisible: false }, pane);
                lines.current.push({ s: hist, data: (b) => macd(b).hist.map((p: Pt) => ({ ...p, color: p.value >= 0 ? 'rgba(62,186,101,0.5)' : 'rgba(242,112,106,0.5)' })) });
                add(pane, col, (b) => macd(b).line, { lastValueVisible: true });
                add(pane, C.amber, (b) => macd(b).signal);
            }
            if (id === 'STOCH') {
                pane += 1;
                add(pane, col, (b) => stoch(b).k, { lastValueVisible: true, autoscaleInfoProvider: () => ({ priceRange: { minValue: 0, maxValue: 100 } }) });
                add(pane, C.violet, (b) => stoch(b).d, { autoscaleInfoProvider: () => ({ priceRange: { minValue: 0, maxValue: 100 } }) });
            }
            if (id === 'ATR') { pane += 1; add(pane, col, (b) => atr(b), { lastValueVisible: true }); }
        }
        const panes = ch.panes();
        panes[0]?.setStretchFactor(panes.length > 2 ? 2.2 : 3);
        panes.slice(1).forEach((p) => p.setStretchFactor(1));
        lines.current.forEach((l) => l.s.setData(l.data(bars.current).map((x) => ({ ...x, time: t(x.time) }))));
    }, [indicators]);

    // Each tick moves the last bar
    useEffect(() => {
        const all = bars.current;
        if (!s.current || !all.length) return;
        const last = all[all.length - 1];
        last.close = price;
        last.high = Math.max(last.high, price);
        last.low = Math.min(last.low, price);
        const tt = t(last.time);
        s.current.c.update({ time: tt, open: last.open, high: last.high, low: last.low, close: last.close });
        last.volume += (all[all.length - 2]?.volume ?? last.volume) * 0.004;
        s.current.v.update({ time: tt, value: last.volume, color: volColor(last) });
        lines.current.forEach((l) => { const p = l.data(all).at(-1); if (p && p.time === last.time) l.s.update({ ...p, time: tt }); });
        if (!hovering.current) setLegend(legendFor(last, all[all.length - 2]));
    }, [price]);

    const overlays = INDICATORS.filter((x) => indicators.includes(x.id));
    return (
        <div className="relative h-full min-h-0">
            <div ref={el} className="absolute inset-0" dir="ltr" />
            {legend && (
                <div dir="ltr" className="pointer-events-none absolute left-3 right-[72px] top-2 z-10 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] tabular-nums">
                    <span className="font-semibold text-[var(--text)]">{inst.sym} <span className="text-[var(--faint)]">· {inst.exch} · {tf}</span></span>
                    {(['o', 'h', 'l', 'c'] as const).map((k) => (
                        <span key={k} className="text-[var(--faint)]">{k.toUpperCase()} <span className="text-[var(--muted)]">{fmt(legend[k], dp)}</span></span>
                    ))}
                    <span className={legend.chg >= 0 ? 'text-[var(--up)]' : 'text-[var(--down)]'}>{legend.chg >= 0 ? '+' : ''}{legend.chg.toFixed(2)}%</span>
                    <span className="text-[var(--faint)] max-sm:hidden">VOL <span className="text-[var(--muted)]">{(legend.v / 1e6).toFixed(2)}M</span></span>
                    {overlays.map((x) => (
                        <span key={x.id} className="flex items-center gap-1.5 text-[var(--faint)] max-sm:hidden"><i className="h-px w-3" style={{ background: IND_COLOR[x.id] }} />{x.id}</span>
                    ))}
                </div>
            )}
        </div>
    );
}
