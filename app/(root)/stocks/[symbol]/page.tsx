import { Suspense } from "react";
import { CandlestickChart } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import TradingViewWidget from "@/components/TradingViewWidget";
import StockHeader, { StockHeaderSkeleton } from "@/components/stocks/StockHeader";
import StockSentimentCard from "@/components/stocks/StockSentimentCard";
import AlphaiNewsCard from "@/components/stocks/AlphaiNewsCard";
import StockChart from "@/components/stocks/StockChart";
import Panel from "@/components/Panel";
import {
    TECHNICAL_ANALYSIS_WIDGET_CONFIG,
    COMPANY_PROFILE_WIDGET_CONFIG,
    COMPANY_FINANCIALS_WIDGET_CONFIG,
} from "@/lib/constants";
import { getStockSentimentInsights } from '@/lib/actions/adanos.actions';
import { getAlphaiTickerNews } from '@/lib/actions/alphai.actions';
import { CompanyFacts, MoreInSector, TopStories } from '@/components/stocks/StockSections';
import { findTicker } from '@/lib/seo/tickers';
import { getCompanyProfile, getTradingViewExchange } from '@/lib/actions/finnhub.actions';
import { formatSymbolForTradingView, isChartEmbeddable, qualifyTradingViewSymbol, tradingViewSymbolUrl } from '@/lib/utils';
import type { Locale } from '@/i18n/config';

const scriptUrl = `https://s3.tradingview.com/external-embedding/embed-widget-`;
const TECHNICALS_HEIGHT = 440;

async function Sentiment({ symbol }: { symbol: string }) {
    const [insight, t] = await Promise.all([getStockSentimentInsights(symbol), getTranslations('StockPage')]);
    if (!insight) return null;
    return (
        <Panel title={t('sentimentTitle')} sub={t('sentimentSub')} bodyClassName="overflow-hidden">
            <StockSentimentCard insight={insight} />
        </Panel>
    );
}

async function AlphaiNews({ symbol }: { symbol: string }) {
    const [news, t] = await Promise.all([getAlphaiTickerNews(symbol), getTranslations('StockPage')]);
    if (!news) return null;
    return (
        <Panel title={t('alphaiNewsTitle')} sub={t('alphaiNewsSub')}>
            <AlphaiNewsCard news={news} />
        </Panel>
    );
}

// The technical-analysis widget refuses bare US tickers ("Permission denied"), so it gets NASDAQ:AAPL, AMEX:SPY, ...
async function Technicals({ symbol, tvSymbol, locale }: { symbol: string; tvSymbol: string; locale: Locale }) {
    const qualified = qualifyTradingViewSymbol(tvSymbol, await getTradingViewExchange(symbol));
    // A bare US ticker gets TradingView's "Permission denied" ghost here: no box is better, and the next panel moves up
    if (!qualified.includes(':')) return null;
    return <TechnicalsPanel tvSymbol={qualified} locale={locale} />;
}

function TechnicalsPanel({ tvSymbol, locale, loading }: { tvSymbol: string; locale: Locale; loading?: boolean }) {
    return (
        // TradingView's widget carries its own "Technical analysis for …" heading, so the shell has none
        <Panel bodyClassName="overflow-hidden">
            {loading ? (
                <div className="tv-frame" style={{ height: TECHNICALS_HEIGHT }}><div className="skeleton m-4 h-[calc(100%-32px)]" /></div>
            ) : (
                <TradingViewWidget
                    scriptUrl={`${scriptUrl}technical-analysis.js`}
                    config={TECHNICAL_ANALYSIS_WIDGET_CONFIG(tvSymbol, locale)}
                    height={TECHNICALS_HEIGHT}
                />
            )}
        </Panel>
    );
}

// TradingView has headlines for the large US companies and for coins; elsewhere the box only says "No data here yet"
async function Headlines({ symbol, tvSymbol }: { symbol: string; tvSymbol: string }) {
    const qualified = qualifyTradingViewSymbol(tvSymbol, await getTradingViewExchange(symbol));
    return qualified.includes(':') ? <TopStories tvSymbol={qualified} height={TECHNICALS_HEIGHT} /> : null;
}

// Coins and funds file no statements: TradingView would show a page of dashes. Finnhub gives funds an empty profile.
async function Financials({ symbol, tvSymbol, locale }: { symbol: string; tvSymbol: string; locale: Locale }) {
    if (symbol.startsWith('BINANCE:')) return null;
    const profile = await getCompanyProfile(symbol);
    if (profile && !profile.name) return null;
    return (
        <Panel bodyClassName="tv-fade fin-tv">
            <TradingViewWidget
                scriptUrl={`${scriptUrl}financials.js`}
                // compact: one column of figures under section tabs, so labels stay whole at any width
                config={{ ...COMPANY_FINANCIALS_WIDGET_CONFIG(tvSymbol, locale), displayMode: 'compact' }}
                height={472}
            />
        </Panel>
    );
}

// Charts come straight from TradingView (live, no quota); only the header waits on Finnhub, and it streams.
export default async function StockDetails({ params }: StockDetailsPageProps) {
    const { symbol: rawSymbol } = await params;
    const symbol = decodeURIComponent(rawSymbol).toUpperCase();
    const tvSymbol = formatSymbolForTradingView(symbol);
    const hasFacts = !!findTicker(symbol)?.cik;
    const [t, locale] = await Promise.all([getTranslations('StockPage'), getLocale()]);

    return (
        <>
            <Suspense fallback={<StockHeaderSkeleton />}>
                <StockHeader symbol={symbol} />
            </Suspense>

            {/* The chart with the company's facts beside it, then the reading: technicals, headlines, profile, sentiment, figures */}
            <div className={hasFacts ? 'grid gap-4 xl:grid-cols-[320px_minmax(0,1fr)]' : 'contents'}>
                {isChartEmbeddable(tvSymbol) ? (
                    <StockChart tvSymbol={tvSymbol} scriptUrl={`${scriptUrl}advanced-chart.js`} />
                ) : (
                    // TradingView refuses this exchange's chart in embeds; say so instead of showing its error
                    <Panel title={t('chartTitle')} sub={t('chartUnavailableSub')}>
                        <div className="empty-state py-14">
                            <span className="empty-icon"><CandlestickChart className="size-5" /></span>
                            <h3>{t('chartUnavailableTitle')}</h3>
                            <p className="max-w-80 text-[13px]">
                                {t('chartUnavailableBody', { exchange: tvSymbol.split(':')[0] })}
                            </p>
                            <a href={tradingViewSymbolUrl(tvSymbol)} target="_blank" rel="noopener noreferrer" className="btn btn-ghost mt-2">
                                {t('openOnTradingView')}
                            </a>
                        </div>
                    </Panel>
                )}
                {hasFacts && (
                    <Suspense fallback={<Panel className="flex flex-col xl:order-first" bodyClassName="flex-1"><div className="skeleton m-4 h-[calc(100%-32px)] min-h-60" /></Panel>}>
                        <CompanyFacts symbol={symbol} className="xl:order-first" />
                    </Suspense>
                )}
            </div>

            <div className="flex flex-wrap gap-4 *:min-w-0 *:flex-[1_1_340px]">
                <Suspense fallback={<TechnicalsPanel tvSymbol={tvSymbol} locale={locale} loading />}>
                    <Technicals symbol={symbol} tvSymbol={tvSymbol} locale={locale} />
                </Suspense>
                <Panel bodyClassName="tv-fade">
                    <TradingViewWidget
                        scriptUrl={`${scriptUrl}symbol-profile.js`}
                        config={COMPANY_PROFILE_WIDGET_CONFIG(tvSymbol, locale)}
                        height={TECHNICALS_HEIGHT}
                    />
                </Panel>
                {(hasFacts || symbol.startsWith('BINANCE:')) && (
                    <Suspense fallback={null}>
                        <Headlines symbol={symbol} tvSymbol={tvSymbol} />
                    </Suspense>
                )}
            </div>

            <div className="flex flex-wrap items-start gap-4 empty:hidden *:min-w-0 *:flex-[1_1_440px]">
                <Suspense fallback={null}>
                    <Sentiment symbol={symbol} />
                </Suspense>
                <Suspense fallback={null}>
                    <AlphaiNews symbol={symbol} />
                </Suspense>
            </div>

            <Suspense fallback={null}>
                <Financials symbol={symbol} tvSymbol={tvSymbol} locale={locale} />
            </Suspense>

            <MoreInSector symbol={symbol} />
        </>
    );
}
