import { Bell, CalendarClock, CalendarDays, Coins, Gauge, Landmark, MoveVertical, Percent, Scale } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import WatchlistButton from "@/components/WatchlistButton";
import CreateAlertModal from "@/components/watchlist/CreateAlertModal";
import StockLivePrice from "@/components/stocks/StockLivePrice";
import { isStockInWatchlist } from "@/lib/actions/watchlist.actions";
import { getCompanyProfile, getLiveQuotes, getNextEarningsDate, getStockMetrics } from "@/lib/actions/finnhub.actions";
import { cn, formatNumber, formatPrice, formatSymbolForTradingView, isChartEmbeddable } from "@/lib/utils";
import { hasFinnhubCompanyData, hasFinnhubQuotes } from "@/lib/markets";
import { findTicker } from "@/lib/seo/tickers";
import { dollarMarketCap, stockRatios } from "@/lib/stock-metrics";
import { symbolInfoConfig } from "@/lib/constants";
import TradingViewWidget from "@/components/TradingViewWidget";
import ChangePill from "@/components/ChangePill";
import CompanyLogo from "@/components/stocks/CompanyLogo";
import { getYahooDailyQuotes } from "@/lib/actions/yahoo.actions";
import { isYahooSymbol } from "@/lib/yahoo";

// Symbols Finnhub's free plan can't price (most non-US listings) use TradingView's quote panel instead.
// TradingView blocks Tadawul quotes in embeds and has Warsaw only end of day, so those show a delayed Yahoo price
// and skip TradingView's panel, which would show a second, older price for Warsaw. If Yahoo has no quote,
// Warsaw falls back to that panel; Tadawul's is blocked either way.
async function TradingViewHeader({ symbol }: { symbol: string }) {
    const yahooPriced = isYahooSymbol(symbol);
    const [isInWatchlist, yahoo, t, locale] = await Promise.all([
        isStockInWatchlist(symbol),
        yahooPriced ? getYahooDailyQuotes([symbol]) : null,
        getTranslations('StockHeader'),
        getLocale(),
    ]);
    const quote = yahoo?.[symbol];
    const tvSymbol = formatSymbolForTradingView(symbol);
    const hidePanel = quote || (yahooPriced && !isChartEmbeddable(tvSymbol));
    return (
        <section className="hatch">
            <div className="card flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-3.5">
                <div className="flex min-w-0 items-center gap-3">
                    <CompanyLogo ticker={symbol} name={quote?.name ?? symbol} size={40} />
                    <div className="min-w-0">
                    <h1 className="page-title truncate text-[20px]">{quote?.name ? <>{quote.name} <span className="accent">{symbol}</span></> : symbol.replace('BINANCE:', '')}</h1>
                    <p className="truncate text-[12.5px] text-faint">
                        {[tvSymbol.split(':')[0], yahooPriced ? t('quoteViaYahoo') : t('quoteViaTradingView')].filter(Boolean).join(' · ')}
                    </p>
                    </div>
                </div>
                {quote && (
                    <div className="flex items-center gap-3 lg:ms-auto">
                        <p className="bento-value text-[30px]">{formatPrice(quote.price, quote.currency)}</p>
                        <ChangePill value={quote.changePercent} />
                    </div>
                )}
                <div className="flex flex-wrap items-center gap-2">
                    <WatchlistButton symbol={symbol} company={symbol} isInWatchlist={isInWatchlist} />
                    <span className="inline-flex h-[34px] items-center gap-1.5 rounded-[6px] px-3 text-[12.5px] text-faint shadow-[inset_0_0_0_1px_var(--line)]" title={t('alertsHint')}>
                        <Bell className="size-3.5" /> {t('alertsScope')}
                    </span>
                </div>
            </div>
            {!hidePanel && (
                <div className="card mt-1 overflow-hidden">
                    <TradingViewWidget scriptUrl="https://s3.tradingview.com/external-embedding/embed-widget-symbol-info.js" config={symbolInfoConfig(tvSymbol, locale)} height={180} />
                </div>
            )}
        </section>
    );
}

export default async function StockHeader({ symbol }: { symbol: string }) {
    if (!hasFinnhubQuotes(symbol)) return <TradingViewHeader symbol={symbol} />;

    const [isInWatchlist, quotes, profile, metric, earnings, t, locale] = await Promise.all([
        isStockInWatchlist(symbol),
        getLiveQuotes([symbol]),
        getCompanyProfile(symbol),
        getStockMetrics(symbol),
        getNextEarningsDate(symbol),
        getTranslations('StockHeader'),
        getLocale(),
    ]);
    const quote = quotes[symbol];

    const currency = 'USD'; // Finnhub quotes US listings in dollars; profile.currency is the one the company reports in
    const marketCap = dollarMarketCap(profile, quote?.c);
    const ratios = stockRatios(metric ?? undefined, quote?.c, { country: profile?.country, currency: profile?.currency });
    // Crypto and funds (an empty profile) have no company figures: those tiles are left out, not filled with dashes
    const isCompany = hasFinnhubCompanyData(symbol) && (!profile || !!profile.name);
    const company = profile?.name || findTicker(symbol)?.name || symbol;
    const money = (value?: number) => (value ? formatPrice(value, currency) : '—');

    const stats = [
        { label: t('open'), icon: CalendarClock, value: money(quote?.o) },
        { label: t('dayRange'), icon: MoveVertical, value: quote?.l && quote?.h ? `${money(quote.l)} – ${money(quote.h)}` : '—' },
        { label: t('prevClose'), icon: Gauge, value: money(quote?.pc) },
        ...(isCompany ? [
            { label: t('marketCap'), icon: Landmark, value: marketCap ? `${formatNumber(marketCap)} USD` : '—' },
            { label: t('eps'), icon: Coins, value: ratios.eps !== null ? formatPrice(ratios.eps, currency) : '—' },
            { label: t('pe'), icon: Scale, value: ratios.pe !== null ? ratios.pe.toFixed(1) : '—' },
            { label: t('dividendYield'), icon: Percent, value: ratios.dividendYield !== null ? `${ratios.dividendYield.toFixed(2)}%` : '—' },
            { label: t('nextEarnings'), icon: CalendarDays, value: earnings ? new Date(`${earnings}T00:00:00Z`).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '—' },
        ] : []),
    ];

    return (
        <section className="hatch">
            <div className="card flex flex-wrap items-center gap-x-8 gap-y-3 px-4 py-3.5">
                <div className="flex min-w-0 flex-1 basis-64 items-center gap-3">
                    {profile?.logo ? (
                        <span className="logo-well size-10"><img src={profile.logo} alt="" className="size-full object-contain" /></span>
                    ) : (
                        <CompanyLogo ticker={symbol} name={company} size={40} />
                    )}
                    <div className="min-w-0">
                        <h1 dir="auto" className="page-title truncate text-[20px] rtl:text-right">{company}{company !== symbol && <> <span className="accent">{symbol.replace('BINANCE:', '')}</span></>}</h1>
                        <p className="truncate text-[12.5px] text-faint">
                            {[profile?.exchange, profile?.finnhubIndustry].filter(Boolean).join(' · ')}
                        </p>
                    </div>
                </div>

                <StockLivePrice symbol={symbol} initial={quote} currency={currency} />

                <div className="flex flex-wrap items-center gap-2">
                    <WatchlistButton symbol={symbol} company={company} isInWatchlist={isInWatchlist} />
                    <CreateAlertModal symbol={symbol} currentPrice={quote?.c} currency={currency}>
                        <button type="button" className="btn btn-primary"><Bell /> {t('setAlert')}</button>
                    </CreateAlertModal>
                </div>
            </div>

            <dl className={cn('stat-grid mt-1', isCompany && 'is-company')}>
                {stats.map(({ label, icon: Icon, value }) => (
                    <div key={label} className="bento-tile">
                        <dt className="bento-head"><span className="bento-ico"><Icon /></span>{label}</dt>
                        <dd className="num">{value}</dd>
                    </div>
                ))}
            </dl>
        </section>
    );
}

export function StockHeaderSkeleton() {
    return (
        <section className="hatch" aria-busy="true">
            <div className="card flex items-center gap-3 px-4 py-3.5">
                <span className="skeleton size-10" />
                <span className="flex flex-col gap-2">
                    <span className="skeleton h-5 w-44" />
                    <span className="skeleton h-3 w-28" />
                </span>
                <span className="skeleton ms-auto h-8 w-40" />
            </div>
            <div className="stat-grid is-company mt-1">
                {Array.from({ length: 8 }, (_, i) => (
                    <div key={i} className="bento-tile h-[84px]"><span className="skeleton h-4 w-24" /><span className="skeleton h-4 w-20" /></div>
                ))}
            </div>
        </section>
    );
}
