'use client';

import { useEffect, useRef, useState } from 'react';
import {
    createChart, CandlestickSeries, HistogramSeries, LineSeries, ColorType, CrosshairMode, LineStyle,
    type IChartApi, type ISeriesApi, type UTCTimestamp,
} from 'lightweight-charts';
import { candles, sma, fmt, dpFor, type Bar, type Instrument, type Tf } from './data';

// The chart library parses its own colours, so the theme tokens are given as hex
const C = { up: '#3eba65', down: '#f2706a', brand: '#47d9bb', violet: '#b28fef', text: '#88867e', grid: 'rgba(173,171,163,0.06)', cross: 'rgba(173,171,163,0.35)', label: '#2c2b27' };

type Legend = { o: number; h: number; l: number; c: number; v: number; chg: number };

export default function MainChart({ inst, tf, price }: { inst: Instrument; tf: Tf; price: number }) {
    const el = useRef<HTMLDivElement>(null);
    const chart = useRef<IChartApi | null>(null);
    const s = useRef<{ c: ISeriesApi<'Candlestick'>; v: ISeriesApi<'Histogram'>; m20: ISeriesApi<'Line'>; m50: ISeriesApi<'Line'> } | null>(null);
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
            layout: { background: { type: ColorType.Solid, color: 'transparent' }, textColor: C.text, fontFamily: `${mono}, ui-monospace, monospace`, fontSize: 11, attributionLogo: true },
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
        const line = { lineWidth: 1 as const, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false };
        const m20 = ch.addSeries(LineSeries, { ...line, color: C.brand });
        const m50 = ch.addSeries(LineSeries, { ...line, color: C.violet });
        ch.subscribeCrosshairMove((p) => {
            const d = p.time ? bars.current.findIndex((b) => b.time === p.time) : -1;
            hovering.current = d >= 0;
            const all = bars.current;
            if (d >= 0) setLegend(legendFor(all[d], all[d - 1]));
            else if (all.length) setLegend(legendFor(all[all.length - 1], all[all.length - 2]));
        });
        chart.current = ch;
        s.current = { c, v, m20, m50 };
        return () => { ch.remove(); chart.current = null; s.current = null; };
    }, []);

    // New symbol or timeframe: rebuild history ending at the live price
    useEffect(() => {
        if (!s.current) return;
        const b = candles(inst, tf, price, Date.now() / 1000);
        bars.current = b;
        const t = (x: number) => x as UTCTimestamp;
        s.current.c.setData(b.map((x) => ({ time: t(x.time), open: x.open, high: x.high, low: x.low, close: x.close })));
        s.current.v.setData(b.map((x) => ({ time: t(x.time), value: x.volume, color: x.close >= x.open ? 'rgba(62,186,101,0.32)' : 'rgba(242,112,106,0.32)' })));
        s.current.m20.setData(sma(b, 20).map((x) => ({ time: t(x.time), value: x.value })));
        s.current.m50.setData(sma(b, 50).map((x) => ({ time: t(x.time), value: x.value })));
        s.current.c.applyOptions({ priceFormat: { type: 'price', precision: dpFor(price), minMove: 1 / 10 ** dpFor(price) } });
        chart.current?.timeScale().fitContent();
        setLegend(legendFor(b[b.length - 1], b[b.length - 2]));
        // eslint-disable-next-line react-hooks/exhaustive-deps -- price is read once per rebuild; ticks go through the effect below
    }, [inst, tf]);

    // Each tick moves the last bar
    useEffect(() => {
        const all = bars.current;
        if (!s.current || !all.length) return;
        const last = all[all.length - 1];
        last.close = price;
        last.high = Math.max(last.high, price);
        last.low = Math.min(last.low, price);
        const t = last.time as UTCTimestamp;
        s.current.c.update({ time: t, open: last.open, high: last.high, low: last.low, close: last.close });
        last.volume += (all[all.length - 2]?.volume ?? last.volume) * 0.004;
        s.current.v.update({ time: t, value: last.volume, color: last.close >= last.open ? 'rgba(62,186,101,0.32)' : 'rgba(242,112,106,0.32)' });
        const avg = (n: number) => all.slice(-n).reduce((x, b) => x + b.close, 0) / n;
        if (all.length >= 20) s.current.m20.update({ time: t, value: avg(20) });
        if (all.length >= 50) s.current.m50.update({ time: t, value: avg(50) });
        if (!hovering.current) setLegend(legendFor(last, all[all.length - 2]));
    }, [price]);

    return (
        <div className="relative h-full min-h-0">
            <div ref={el} className="absolute inset-0" />
            {legend && (
                <div className="pointer-events-none absolute left-3 right-[72px] top-2 z-10 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] tabular-nums">
                    <span className="font-semibold text-[var(--text)]">{inst.sym} <span className="text-[var(--faint)]">· {inst.exch} · {tf}</span></span>
                    {(['o', 'h', 'l', 'c'] as const).map((k) => (
                        <span key={k} className="text-[var(--faint)]">{k.toUpperCase()} <span className="text-[var(--muted)]">{fmt(legend[k], dp)}</span></span>
                    ))}
                    <span className={legend.chg >= 0 ? 'text-[var(--up)]' : 'text-[var(--down)]'}>{legend.chg >= 0 ? '+' : ''}{legend.chg.toFixed(2)}%</span>
                    <span className="text-[var(--faint)] max-sm:hidden">VOL <span className="text-[var(--muted)]">{(legend.v / 1e6).toFixed(2)}M</span></span>
                    <span className="flex items-center gap-1.5 text-[var(--faint)] max-sm:hidden"><i className="h-px w-3 bg-[#47d9bb]" />MA20</span>
                    <span className="flex items-center gap-1.5 text-[var(--faint)] max-sm:hidden"><i className="h-px w-3 bg-[#b28fef]" />MA50</span>
                </div>
            )}
        </div>
    );
}
