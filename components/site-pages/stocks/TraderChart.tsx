'use client';

import { useEffect, useState } from 'react';
import { ArrowUpRight, SlidersHorizontal } from 'lucide-react';
import TradingViewWidget from '@/components/TradingViewWidget';
import { CANDLE_CHART_WIDGET_CONFIG } from '@/lib/constants';

// The hero chart: TradingView's advanced chart with a timeframe switch and the app's indicator picks (same browser
// key as the app's stock page, so they carry over). Exchanges TradingView refuses in embeds (Tadawul) never get here:
// the page shows a link to TradingView instead.

// Each range with the bar size TradingView uses for it anyway (it overrides the interval for 3M with hourly bars)
const TV_FRAMES = [
    { id: '1D', interval: '5', range: '1D' },
    { id: '5D', interval: '30', range: '5D' },
    { id: '1M', interval: '60', range: '1M' },
    { id: '3M', interval: '60', range: '3M' },
    { id: '1Y', interval: 'D', range: '12M' },
    { id: '5Y', interval: 'W', range: '60M' },
] as const;
type TvFrame = (typeof TV_FRAMES)[number];
// Exchanges TradingView serves end of day only in embeds: intraday ranges show "Only D, W, M intervals"
const EOD_EXCHANGES = new Set(['GPW']);
const framesFor = (tvSymbol: string): readonly TvFrame[] =>
    EOD_EXCHANGES.has(tvSymbol.split(':')[0]) ? TV_FRAMES.filter((f) => f.id === '1Y' || f.id === '5Y') : TV_FRAMES;
const INDICATORS = [
    ['STD;SMA', 'SMA'], ['STD;EMA', 'EMA'], ['STD;Bollinger_Bands', 'Bollinger'], ['STD;VWAP', 'VWAP'],
    ['STD;RSI', 'RSI'], ['STD;MACD', 'MACD'], ['STD;Stochastic', 'Stochastic'], ['STD;Average_True_Range', 'ATR'],
] as const;
const STUDIES_KEY = 'openstock:chart-indicators';
const FRAME_KEY = 'openstock:trader-frame';
const CHART_HEIGHT = 520;

// TradingView takes colour strings, not CSS variables: read the kit's tokens off the page
// (as rgba: the kit writes oklch, which TradingView can't parse; a canvas resolves any CSS colour)
function token(el: Element, name: string) {
    const value = getComputedStyle(el).getPropertyValue(name).trim();
    if (!value || name.startsWith('--font')) return value;
    const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    if (!ctx) return value;
    ctx.fillStyle = value;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    return `rgba(${r}, ${g}, ${b}, ${+(a / 255).toFixed(3)})`;
}
const read = <T,>(key: string, fallback: T): T => {
    try { return (JSON.parse(localStorage.getItem(key) ?? 'null') as T) ?? fallback; } catch { return fallback; }
};
const write = (key: string, value: unknown) => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode: applies for this visit */ }
};

function Frames<T extends string>({ frames, value, onChange }: { frames: readonly { id: T }[]; value: T; onChange: (id: T) => void }) {
    return (
        <div className="st-seg" role="group" aria-label="Timeframe">
            {frames.map((f) => (
                <button key={f.id} type="button" aria-pressed={f.id === value} onClick={() => onChange(f.id)}>
                    {f.id}
                </button>
            ))}
        </div>
    );
}

function TvLink({ tvHref, label }: { tvHref: string; label: string }) {
    return (
        <a href={tvHref} target="_blank" rel="noopener nofollow" className="st-a ms-auto">
            {label} <ArrowUpRight aria-hidden className="size-[14px]" />
        </a>
    );
}


type TvState = { frame: TvFrame['id']; studies: string[]; bg?: string; grid?: string; narrow?: boolean };
const DEFAULT_TV: TvState = { frame: '3M', studies: [] };

// The browser's saved frame and indicators, and the page's surface colours. Client only.
function savedTv(frames: readonly TvFrame[]): TvState {
    const frame = read<string>(FRAME_KEY, '3M');
    const studies = read<unknown>(STUDIES_KEY, []);
    const page = document.querySelector('.os-site') ?? document.body;
    return {
        frame: frames.find((f) => f.id === frame)?.id ?? (frames.some((f) => f.id === '3M') ? '3M' : frames[0].id),
        studies: Array.isArray(studies) ? INDICATORS.map(([id]) => id as string).filter((id) => studies.includes(id)) : [],
        bg: token(page, '--bg') || undefined,
        grid: token(page, '--hairline') || undefined,
        narrow: window.innerWidth < 640, // phones: no drawing toolbar, the candles get the width
    };
}

export default function TraderChart({ tvSymbol, tvHref }: { tvSymbol: string; tvHref: string }) {
    // The embed must mount once, at hydration, with the saved settings: re-mounting it before TradingView's script has
    // loaded makes that script run against a removed node (a console error). Its frame renders the same DOM whatever
    // the config, so the config can be read in the browser at hydration; the buttons, which do render it, catch up
    // in an effect so the server HTML still matches.
    const frames = framesFor(tvSymbol);
    const fallback: TvState = frames.some((f) => f.id === DEFAULT_TV.frame) ? DEFAULT_TV : { ...DEFAULT_TV, frame: frames[0].id };
    const [initial] = useState<TvState | null>(() => (typeof window === 'undefined' ? null : savedTv(frames)));
    const [ui, setUi] = useState<TvState>(fallback);
    const [touched, setTouched] = useState(false);
    useEffect(() => { if (initial) setUi(initial); }, [initial]);

    const tv = touched ? ui : (initial ?? fallback);
    const set = (patch: Partial<TvState>) => {
        const next = { ...tv, ...patch };
        setUi(next);
        setTouched(true);
        write(FRAME_KEY, next.frame);
        write(STUDIES_KEY, next.studies);
    };
    const frame = frames.find((f) => f.id === tv.frame) ?? frames[0];

    return (
        <div className="st-chart">
            <div className="st-chart-bar">
                <Frames frames={frames} value={ui.frame} onChange={(id) => set({ frame: id })} />
                <details className="st-menu">
                    <summary className="st-chip-btn">
                        <SlidersHorizontal aria-hidden />
                        Indicators{ui.studies.length ? <span className="st-num st-dim">{ui.studies.length}</span> : null}
                    </summary>
                    <div className="st-menu-pop">
                        <p className="st-label">Kept in this browser</p>
                        {INDICATORS.map(([id, label]) => (
                            <label key={id} className="st-check">
                                <input
                                    type="checkbox"
                                    checked={ui.studies.includes(id)}
                                    onChange={() => set({ studies: tv.studies.includes(id) ? tv.studies.filter((s) => s !== id) : [...tv.studies, id] })}
                                />
                                {label}
                            </label>
                        ))}
                    </div>
                </details>
                <TvLink tvHref={tvHref} label={`${tvSymbol} on TradingView`} />
            </div>
            <TradingViewWidget
                scriptUrl="https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js"
                config={{
                    ...CANDLE_CHART_WIDGET_CONFIG(tvSymbol),
                    interval: frame.interval,
                    range: frame.range,
                    studies: tv.studies,
                    ...(tv.narrow ? { hide_side_toolbar: true } : {}),
                    details: false, // the key numbers beside the chart already have these
                    hide_top_toolbar: true, // the timeframe switch and indicator menu above replace it
                    backgroundColor: tv.bg ?? '#000000',
                    gridColor: tv.grid ?? 'rgba(255, 255, 255, 0.06)',
                }}
                height={CHART_HEIGHT}
                allowExpand
            />
        </div>
    );
}
