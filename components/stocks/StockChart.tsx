'use client';

import { useEffect, useState } from "react";
import { CandlestickChart, LineChart, SlidersHorizontal } from "lucide-react";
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

// TradingView's own top toolbar is hidden so there is one Indicators control (this one); timeframe and style move here.
// Each range with the bar size TradingView uses for it anyway. Same keys as the public chart, so picks carry over.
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
const STYLES = [{ id: 1, labelKey: 'candles', Icon: CandlestickChart }, { id: 2, labelKey: 'line', Icon: LineChart }] as const;
type StyleId = (typeof STYLES)[number]['id'];

const STUDIES_KEY = 'openstock:chart-indicators';
const FRAME_KEY = 'openstock:trader-frame';
const STYLE_KEY = 'openstock:chart-style';
const CHART_HEIGHT = 600;
const CARD = '#1f1e1a'; // components/shell/app-depth.css --card: the chart's ground is the raised card, edge to edge

type Settings = { frame: FrameId; style: StyleId; studies: string[]; narrow: boolean };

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
    useEffect(() => {
        const studies = read(STUDIES_KEY);
        const frame = frames.find((f) => f.id === read(FRAME_KEY))?.id ?? (frames.some((f) => f.id === '3M') ? '3M' : frames[0].id);
        setSettings({
            frame,
            style: read(STYLE_KEY) === 2 ? 2 : 1,
            studies: Array.isArray(studies) ? INDICATORS.map((i) => i.id).filter((id) => studies.includes(id)) : [],
            narrow: window.innerWidth < 640, // phones: no drawing toolbar, the candles get the width
        });
        // frames only changes with the symbol, which remounts this component
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const update = (patch: Partial<Settings>) => {
        if (!settings) return;
        const next = { ...settings, ...patch };
        setSettings(next);
        write(FRAME_KEY, next.frame);
        write(STYLE_KEY, next.style);
        write(STUDIES_KEY, next.studies);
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
            <div className="seg" role="group" aria-label={t('chartStyle')}>
                {STYLES.map(({ id, labelKey, Icon }) => (
                    <button key={id} type="button" aria-pressed={settings?.style === id} disabled={!settings} onClick={() => update({ style: id })} aria-label={t(labelKey)} title={t(labelKey)}>
                        <Icon />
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
                        style: settings.style,
                        studies: settings.studies,
                        hide_top_toolbar: true,
                        details: false, // the price strip above already has these numbers; the candles get the width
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
                <div className="tv-frame" style={{ height: CHART_HEIGHT }}><div className="skeleton m-4 h-[calc(100%-32px)]" /></div>
            )}
        </Panel>
    );
}
