'use client';

import { useEffect, useRef, useState } from 'react';
import { CandlestickSeries, ColorType, createChart, HistogramSeries, type IChartApi, type UTCTimestamp } from 'lightweight-charts';
import TradingViewWidget from '@/components/TradingViewWidget';
import { CANDLE_CHART_WIDGET_CONFIG } from '@/lib/constants';
import type { Candle } from './trader-data';

// The hero chart: TradingView's advanced chart with a timeframe switch and the app's indicator picks (same browser
// key as the app's stock page, so they carry over). Exchanges TradingView refuses in embeds (Tadawul) get the same
// switch over a year of real daily candles from Yahoo instead of an error panel.

const TV_FRAMES = [
    { id: '1D', interval: '5', range: '1D' },
    { id: '5D', interval: '30', range: '5D' },
    { id: '1M', interval: '60', range: '1M' },
    { id: '3M', interval: 'D', range: '3M' },
    { id: '1Y', interval: 'D', range: '12M' },
    { id: '5Y', interval: 'W', range: '60M' },
] as const;
const DAILY_FRAMES = [
    { id: '1M', bars: 21 },
    { id: '3M', bars: 63 },
    { id: '6M', bars: 126 },
    { id: '1Y', bars: 260 },
] as const;
const INDICATORS = [
    ['STD;SMA', 'SMA'], ['STD;EMA', 'EMA'], ['STD;Bollinger_Bands', 'Bollinger'], ['STD;VWAP', 'VWAP'],
    ['STD;RSI', 'RSI'], ['STD;MACD', 'MACD'], ['STD;Stochastic', 'Stochastic'], ['STD;Average_True_Range', 'ATR'],
] as const;
const STUDIES_KEY = 'openstock:chart-indicators';
const FRAME_KEY = 'openstock:trader-frame';
export const CHART_HEIGHT = 520;

// The chart libraries take colour strings, not CSS variables: read the kit's tokens off the page
const token = (el: Element, name: string) => getComputedStyle(el).getPropertyValue(name).trim();
const read = <T,>(key: string, fallback: T): T => {
    try { return (JSON.parse(localStorage.getItem(key) ?? 'null') as T) ?? fallback; } catch { return fallback; }
};
const write = (key: string, value: unknown) => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode: applies for this visit */ }
};

function Frames<T extends string>({ frames, value, onChange }: { frames: readonly { id: T }[]; value: T; onChange: (id: T) => void }) {
    return (
        <div className="tr-seg" role="group" aria-label="Timeframe">
            {frames.map((f) => (
                <button key={f.id} type="button" aria-pressed={f.id === value} onClick={() => onChange(f.id)}>
                    {f.id}
                </button>
            ))}
        </div>
    );
}

export default function TraderChart({ tvSymbol, embeddable, candles, tvHref }: { tvSymbol: string; embeddable: boolean; candles: Candle[]; tvHref: string }) {
    return embeddable ? <TvChart tvSymbol={tvSymbol} tvHref={tvHref} /> : <DailyChart candles={candles} tvHref={tvHref} />;
}

function TvChart({ tvSymbol, tvHref }: { tvSymbol: string; tvHref: string }) {
    const box = useRef<HTMLDivElement>(null);
    // null until the browser's picks and the page's colours are read, so the embed mounts once, right
    const [state, setState] = useState<{ frame: (typeof TV_FRAMES)[number]['id']; studies: string[]; bg: string; grid: string } | null>(null);
    useEffect(() => {
        const el = box.current!;
        const saved = read<string>(FRAME_KEY, '3M');
        const studies = read<unknown>(STUDIES_KEY, []);
        setState({
            frame: TV_FRAMES.find((f) => f.id === saved)?.id ?? '3M',
            studies: Array.isArray(studies) ? INDICATORS.map(([id]) => id as string).filter((id) => studies.includes(id)) : [],
            bg: token(el, '--surface') || token(el, '--bg'),
            grid: token(el, '--line'),
        });
    }, []);

    const set = (patch: Partial<NonNullable<typeof state>>) => {
        if (!state) return;
        const next = { ...state, ...patch };
        setState(next);
        write(FRAME_KEY, next.frame);
        write(STUDIES_KEY, next.studies);
    };
    const frame = TV_FRAMES.find((f) => f.id === state?.frame) ?? TV_FRAMES[3];

    return (
        <div ref={box} className="tr-chart">
            <div className="tr-chart-bar">
                <Frames frames={TV_FRAMES} value={frame.id} onChange={(id) => set({ frame: id })} />
                <details className="tr-menu">
                    <summary className="tr-chip-btn">
                        Indicators{state?.studies.length ? <span className="tr-num tr-dim"> {state.studies.length}</span> : null}
                    </summary>
                    <div className="tr-menu-pop">
                        <p className="tr-label">Kept in this browser</p>
                        {INDICATORS.map(([id, label]) => (
                            <label key={id} className="tr-check">
                                <input
                                    type="checkbox"
                                    checked={state?.studies.includes(id) ?? false}
                                    onChange={() => state && set({ studies: state.studies.includes(id) ? state.studies.filter((s) => s !== id) : [...state.studies, id] })}
                                />
                                {label}
                            </label>
                        ))}
                    </div>
                </details>
                <a href={tvHref} target="_blank" rel="noopener nofollow" className="tr-link ms-auto">TradingView ↗</a>
            </div>
            {state ? (
                <TradingViewWidget
                    key={frame.id}
                    scriptUrl="https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js"
                    config={{
                        ...CANDLE_CHART_WIDGET_CONFIG(tvSymbol),
                        interval: frame.interval,
                        range: frame.range,
                        studies: state.studies,
                        theme: 'light',
                        backgroundColor: state.bg,
                        gridColor: state.grid,
                    }}
                    height={CHART_HEIGHT}
                    allowExpand
                />
            ) : (
                <div className="tr-chart-wait" style={{ height: CHART_HEIGHT }} />
            )}
        </div>
    );
}

function DailyChart({ candles, tvHref }: { candles: Candle[]; tvHref: string }) {
    const el = useRef<HTMLDivElement>(null);
    const chart = useRef<IChartApi | null>(null);
    const [frame, setFrame] = useState<(typeof DAILY_FRAMES)[number]['id']>('3M');

    useEffect(() => {
        const host = el.current;
        if (!host || candles.length === 0) return;
        const [up, down, text, line] = ['--up', '--down', '--muted', '--line'].map((n) => token(host, n));
        const ch = createChart(host, {
            autoSize: true,
            layout: { background: { type: ColorType.Solid, color: 'transparent' }, textColor: text, fontFamily: token(host, '--font-mono') || 'monospace', fontSize: 11, attributionLogo: true },
            grid: { vertLines: { visible: false }, horzLines: { color: line } },
            rightPriceScale: { borderVisible: false, scaleMargins: { top: 0.08, bottom: 0.22 } },
            timeScale: { borderVisible: false, rightOffset: 4 },
        });
        const t = (x: number) => x as UTCTimestamp;
        ch.addSeries(CandlestickSeries, { upColor: up, downColor: down, wickUpColor: up, wickDownColor: down, borderVisible: false })
            .setData(candles.map((c) => ({ time: t(c.time), open: c.open, high: c.high, low: c.low, close: c.close })));
        const vol = ch.addSeries(HistogramSeries, { priceFormat: { type: 'volume' }, priceScaleId: 'vol', lastValueVisible: false, priceLineVisible: false });
        ch.priceScale('vol').applyOptions({ scaleMargins: { top: 0.84, bottom: 0 } });
        vol.setData(candles.map((c) => ({ time: t(c.time), value: c.volume, color: line })));
        chart.current = ch;
        return () => { ch.remove(); chart.current = null; };
    }, [candles]);

    useEffect(() => {
        const bars = DAILY_FRAMES.find((f) => f.id === frame)!.bars;
        chart.current?.timeScale().setVisibleLogicalRange({ from: Math.max(0, candles.length - bars), to: candles.length + 3 });
    }, [frame, candles]);

    return (
        <div className="tr-chart">
            <div className="tr-chart-bar">
                <Frames frames={DAILY_FRAMES} value={frame} onChange={setFrame} />
                <span className="tr-label">Daily · Yahoo Finance</span>
                <a href={tvHref} target="_blank" rel="noopener nofollow" className="tr-link ms-auto">TradingView ↗</a>
            </div>
            {candles.length ? (
                <div ref={el} style={{ height: CHART_HEIGHT }} />
            ) : (
                <p className="tr-empty" style={{ height: CHART_HEIGHT }}>No daily candles for this listing right now.</p>
            )}
        </div>
    );
}
