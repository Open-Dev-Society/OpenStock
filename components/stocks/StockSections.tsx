import Link from 'next/link';
import { getLocale, getTranslations } from 'next-intl/server';
import Panel from '@/components/Panel';
import TradingViewWidget from '@/components/TradingViewWidget';
import CompanyLogo from '@/components/stocks/CompanyLogo';
import { symbolInfoConfig } from '@/lib/constants';
import { companyBrowseUrl, formatFilingDate, getEdgarCompany, type EdgarFiling } from '@/lib/seo/edgar';
import { cn } from '@/lib/utils';
import { findTicker, indexLabel, relatedTickers } from '@/lib/seo/tickers';

// Sections of the signed-in stock page that were on the public one: TradingView's headlines, the company's facts and
// SEC filings, and more companies in its sector. Each is a whole panel. The last two know the S&P 500
// and Nasdaq-100 companies (lib/seo/tickers.ts) and show nothing for any other symbol.

const WIDGET = 'https://s3.tradingview.com/external-embedding/embed-widget-';

/** TradingView's headlines for one symbol, which needs its exchange: NASDAQ:AAPL. */
export async function TopStories({ tvSymbol, height = 440 }: { tvSymbol: string; height?: number }) {
    const locale = await getLocale();
    return (
        <Panel bodyClassName="overflow-hidden">
            <TradingViewWidget
                scriptUrl={`${WIDGET}timeline.js`}
                config={{ feedMode: 'symbol', symbol: tvSymbol, colorTheme: 'dark', isTransparent: true, displayMode: 'regular', locale: symbolInfoConfig(tvSymbol, locale).locale }}
                height={height}
            />
        </Panel>
    );
}

/** The company's sector and index, its latest reports and its SEC facts, as the column beside the chart. Waits on EDGAR (cached a day): put it in Suspense. */
export async function CompanyFacts({ symbol, className }: { symbol: string; className?: string }) {
    const ticker = findTicker(symbol);
    if (!ticker?.cik) return null;
    const [edgar, t, locale] = await Promise.all([getEdgarCompany(ticker.cik), getTranslations('StockSections'), getLocale()]);
    const report = (filing: EdgarFiling | null) => filing
        ? <a href={filing.url} target="_blank" rel="noopener noreferrer" className="underline decoration-[var(--os-line-strong)] underline-offset-4 hover:decoration-current"><bdi>{filing.form}</bdi>, <bdi>{reportDate(filing.filed, locale)}</bdi></a>
        : t('none');
    const facts = [
        [t('sector'), ticker.sector],
        [t('industry'), ticker.subIndustry],
        [t('index'), ticker.indexes.map(indexLabel).join(', ') || t('none')],
        ...(edgar ? [
            [t('annual'), report(edgar.annual)],
            [t('quarterly'), report(edgar.quarterly)],
            [t('fiscalYear'), edgar.fiscalYearEnd ? new Date(`${edgar.fiscalYearEnd} 2000 UTC`).toLocaleDateString(locale, { month: 'long', day: 'numeric', timeZone: 'UTC' }) : t('none')],
            [t('incorporated'), edgar.stateOfIncorporation || t('none')],
            [t('industryCode'), [edgar.sic, edgar.sicDescription].filter(Boolean).join(', ') || t('none')],
        ] as const : []),
        [t('cik'), ticker.cik],
    ] as const;
    return (
        <Panel
            title={t('factsTitle')}
            action={<a href={edgar?.filingsUrl ?? companyBrowseUrl(ticker.cik)} target="_blank" rel="noopener noreferrer" className="btn btn-ghost h-[30px] shrink-0 px-2.5 text-[13px]">{t('allFilings')}</a>}
            className={cn('flex flex-col', className)}
            bodyClassName="flex flex-1 flex-col overflow-hidden"
        >
            <dl className="flex flex-1 flex-col divide-y divide-[var(--os-line)]">
                {facts.map(([name, value]) => (
                    <div key={name} className="flex flex-1 items-center justify-between gap-4 px-4 py-2.5 text-[13px]">
                        <dt className="shrink-0 text-muted-foreground">{name}</dt>
                        <dd className="text-end text-foreground [overflow-wrap:anywhere]"><bdi>{value}</bdi></dd>
                    </div>
                ))}
            </dl>
            {!edgar && <p className="border-t border-[var(--os-line)] px-4 py-3 text-[13px] text-faint">{t('edgarDown')}</p>}
        </Panel>
    );
}

/** A filing's date in the reader's language. */
const reportDate = (iso: string, locale: string) =>
    locale === 'en' ? formatFilingDate(iso) : new Date(`${iso}T00:00:00Z`).toLocaleDateString(locale, { dateStyle: 'long', timeZone: 'UTC' });

/** Eight companies in the same sector, each opening its signed-in page. */
export async function MoreInSector({ symbol }: { symbol: string }) {
    const ticker = findTicker(symbol);
    if (!ticker) return null;
    const t = await getTranslations('StockSections');
    return (
        <Panel title={t('moreTitle')} sub={ticker.sector} bodyClassName="overflow-hidden">
            <ul className="grid grid-cols-2 gap-px bg-[var(--os-line)] lg:grid-cols-4">
                {relatedTickers(ticker).map((peer) => (
                    <li key={peer.symbol} className="bg-card">
                        <Link href={`/stocks/${encodeURIComponent(peer.symbol)}`} prefetch={false} className="flex h-full items-center gap-3 p-4 transition-colors hover:bg-hover focus-visible:-outline-offset-2">
                            <CompanyLogo ticker={peer.symbol} name={peer.name} size={32} />
                            <span className="min-w-0">
                                <span className="block text-[15px] font-medium leading-5"><bdi>{peer.name}</bdi></span>
                                <span className="num text-[13px] text-faint">{peer.symbol}</span>
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
        </Panel>
    );
}
