'use client';

import { useEffect, useRef, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import TradingViewWidget from "@/components/TradingViewWidget";
import Panel from "@/components/Panel";
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { CANDLE_CHART_WIDGET_CONFIG } from "@/lib/constants";
import { cn } from "@/lib/utils";

// The free embed can't save indicators added inside it, so the ones picked here are kept per browser and
// passed in as `studies` on every chart. Each id was checked on a live advanced-chart embed.
const INDICATORS = [
    { id: 'STD;SMA', labelKey: 'sma' },
    { id: 'STD;EMA', labelKey: 'ema' },
    { id: 'STD;Bollinger_Bands', labelKey: 'bollingerBands' },
    { id: 'STD;VWAP', labelKey: 'vwap' },
    { id: 'STD;RSI', labelKey: 'rsi' },
    { id: 'STD;MACD', labelKey: 'macd' },
    { id: 'STD;Stochastic', labelKey: 'stochastic' },
    { id: 'STD;Average_True_Range', labelKey: 'atr' },
] as const;

// Our ranges, each with the bars TradingView gives it. Bar sizes, styles and every other indicator are in its own toolbar.
const FRAMES = [
    { id: '1D', interval: '5', range: '1D' },
    { id: '5D', interval: '30', range: '5D' },
    { id: '1M', interval: '60', range: '1M' },
    { id: '3M', interval: '60', range: '3M' },
    { id: '1Y', interval: 'D', range: '12M' },
    { id: '5Y', interval: 'W', range: '60M' },
] as const;
type FrameId = (typeof FRAMES)[number]['id'];
// Exchanges TradingView serves end of day only in embeds: ranges under a year use hourly bars, whatever interval is
// asked for, and show "Only D, W, M intervals". Each checked on a live embed on 2026-12-20.
const EOD_EXCHANGES = new Set(['GPW', 'BSE', 'XETR', 'FWB', 'MIL', 'SIX', 'VIE', 'PSECZ', 'IDX', 'SSE', 'SZSE']);

const STUDIES_KEY = 'openstock:chart-indicators';
// Daily bars, so the chart's own change is the day's, as in the price strip. Shorter ranges draw hourly ones or less.
const FIRST_FRAME: FrameId = '1Y';
const DETAILS_FROM = 1100; // px of chart beside which TradingView's details panel (volume, 52-week range) leaves the candles room
const CHART_HEIGHT = 600;
const CARD = '#1f1e1a'; // components/shell/app-depth.css --card: the chart's ground is the raised card, edge to edge

type Settings = { frame: FrameId; studies: string[]; narrow: boolean; wide: boolean };

const read = (key: string): unknown => {
    try { return JSON.parse(localStorage.getItem(key) ?? 'null'); } catch { return null; }
};
const write = (key: string, value: unknown) => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode: still applies for this visit */ }
};

export default function StockChart({ tvSymbol, scriptUrl }: { tvSymbol: string; scriptUrl: string }) {
    const t = useTranslations('StockChart');
    const tw = useTranslations('TradingViewWidget');
    const locale = useLocale();
    const frames = EOD_EXCHANGES.has(tvSymbol.split(':')[0]) ? FRAMES.filter((f) => f.id === '1Y' || f.id === '5Y') : FRAMES;
    // null until the browser's saved settings are read, so the chart mounts once with them
    const [settings, setSettings] = useState<Settings | null>(null);
    const frameRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const studies = read(STUDIES_KEY);
        setSettings({
            frame: FIRST_FRAME,
            studies: Array.isArray(studies) ? INDICATORS.map((i) => i.id).filter((id) => studies.includes(id)) : [],
            narrow: window.innerWidth < 640, // phones: no drawing toolbar, the candles get the width
            wide: (frameRef.current?.clientWidth ?? 0) >= DETAILS_FROM,
        });
    }, []);

    const update = (patch: Partial<Settings>) => {
        if (!settings) return;
        const next = { ...settings, ...patch };
        setSettings(next);
        if (patch.studies) write(STUDIES_KEY, patch.studies);
    };
    const toggle = (id: string) => {
        const current = settings?.studies ?? [];
        update({ studies: INDICATORS.map((i) => i.id).filter((i) => (i === id ? !current.includes(id) : current.includes(i))) });
    };
    const frame = frames.find((f) => f.id === settings?.frame) ?? frames[0];

    const controls = (
        <div className="flex min-w-0 items-center justify-end gap-1.5 max-sm:w-full max-sm:justify-between">
            <div className="seg" role="group" aria-label={t('timeframe')}>
                {frames.map((f) => (
                    <button key={f.id} type="button" aria-pressed={settings?.frame === f.id} disabled={!settings} onClick={() => update({ frame: f.id })} className="num">
                        {f.id}
                    </button>
                ))}
            </div>
            <DropdownMenu>
                <DropdownMenuTrigger className={cn('btn btn-ghost h-[30px] px-2.5 text-[13px] max-sm:px-2', settings?.studies.length && 'is-on')} disabled={!settings}>
                    <SlidersHorizontal /> <span className="max-sm:sr-only">{t('indicatorsButton')}</span>{settings?.studies.length ? <span className="num text-[12px]">{settings.studies.length}</span> : null}
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel className="text-[12px] font-normal text-faint">{t('keptNote')}</DropdownMenuLabel>
                    {INDICATORS.map(({ id, labelKey }) => (
                        <DropdownMenuCheckboxItem key={id} checked={settings?.studies.includes(id) ?? false} onCheckedChange={() => toggle(id)} onSelect={(e) => e.preventDefault()}>
                            {t(`indicators.${labelKey}`)}
                        </DropdownMenuCheckboxItem>
                    ))}
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    );

    return (
        <Panel title={t('title')} action={controls} bodyClassName="tv-lighten overflow-hidden">
            {settings ? (
                <TradingViewWidget
                    scriptUrl={scriptUrl}
                    config={{
                        ...CANDLE_CHART_WIDGET_CONFIG(tvSymbol, locale),
                        interval: frame.interval,
                        range: frame.range,
                        studies: settings.studies,
                        details: settings.wide,
                        hotlist: false,
                        calendar: false,
                        ...(settings.narrow ? { hide_side_toolbar: true } : {}),
                        backgroundColor: CARD,
                        gridColor: 'rgba(239, 238, 234, 0.06)',
                    }}
                    height={CHART_HEIGHT}
                    allowExpand
                    labels={{ fullScreen: tw('fullScreen'), exitFullScreen: tw('exitFullScreen'), exitFullScreenHint: tw('exitFullScreenHint') }}
                />
            ) : (
                <div ref={frameRef} className="tv-frame" style={{ height: CHART_HEIGHT }}><div className="skeleton m-4 h-[calc(100%-32px)]" /></div>
            )}
        </Panel>
    );
}
