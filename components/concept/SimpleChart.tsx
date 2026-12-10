'use client';

import { useEffect, useRef } from 'react';
import { createChart, AreaSeries, ColorType, CrosshairMode, LineStyle, type IChartApi, type ISeriesApi, type UTCTimestamp } from 'lightweight-charts';
import { candles, dpFor, type Bar, type Instrument, type Tf } from './data';

// The friendly chart: one smooth line, green or red for the period, no volume or averages
// dayUp colours the Today view by the day's change, which is what the page says above it
export default function SimpleChart({ inst, tf, price, dayUp }: { inst: Instrument; tf: Tf; price: number; dayUp: boolean }) {
    const el = useRef<HTMLDivElement>(null);
    const chart = useRef<IChartApi | null>(null);
    const area = useRef<ISeriesApi<'Area'> | null>(null);
    const bars = useRef<Bar[]>([]);

    useEffect(() => {
        if (!el.current) return;
        const ch = createChart(el.current, {
            autoSize: true,
            layout: { background: { type: ColorType.Solid, color: 'transparent' }, textColor: '#88867e', fontSize: 12, attributionLogo: true },
            grid: { vertLines: { visible: false }, horzLines: { color: 'rgba(173,171,163,0.06)' } },
            crosshair: { mode: CrosshairMode.Magnet, vertLine: { color: 'rgba(173,171,163,0.4)', style: LineStyle.Solid, labelBackgroundColor: '#2c2b27' }, horzLine: { visible: false, labelVisible: false } },
            rightPriceScale: { borderVisible: false, scaleMargins: { top: 0.12, bottom: 0.08 } },
            timeScale: { borderVisible: false, timeVisible: true, secondsVisible: false },
            handleScale: false,
            handleScroll: false,
        });
        area.current = ch.addSeries(AreaSeries, { lineWidth: 2, priceLineVisible: false, lastValueVisible: true, crosshairMarkerRadius: 5 });
        chart.current = ch;
        return () => { ch.remove(); chart.current = null; area.current = null; };
    }, []);

    useEffect(() => {
        if (!area.current) return;
        const b = candles(inst, tf, price, Date.now() / 1000);
        bars.current = b;
        const up = tf === '1D' ? dayUp : b[b.length - 1].close >= b[0].open;
        const c = up ? '62,186,101' : '242,112,106';
        area.current.applyOptions({
            lineColor: `rgb(${c})`, topColor: `rgba(${c},0.28)`, bottomColor: `rgba(${c},0)`,
            priceFormat: { type: 'price', precision: dpFor(price), minMove: 1 / 10 ** dpFor(price) },
        });
        area.current.setData(b.map((x) => ({ time: x.time as UTCTimestamp, value: x.close })));
        chart.current?.timeScale().fitContent();
        // eslint-disable-next-line react-hooks/exhaustive-deps -- price is read once per rebuild; ticks go through the effect below
    }, [inst, tf, dayUp]);

    useEffect(() => {
        const all = bars.current;
        if (!area.current || !all.length) return;
        area.current.update({ time: all[all.length - 1].time as UTCTimestamp, value: price });
    }, [price]);

    return <div ref={el} className="h-full w-full" />;
}
