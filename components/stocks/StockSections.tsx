import Link from 'next/link';
import { getLocale, getTranslations } from 'next-intl/server';
import Panel from '@/components/Panel';
import TradingViewWidget from '@/components/TradingViewWidget';
import CompanyLogo from '@/components/stocks/CompanyLogo';
import { symbolInfoConfig } from '@/lib/constants';
import { companyBrowseUrl, formatFilingDate, getEdgarCompany, type EdgarFiling } from '@/lib/seo/edgar';
import { findTicker, relatedTickers } from '@/lib/seo/tickers';

// Sections of the signed-in stock page that were on the public one: TradingView's key figures and headlines, what the
// company filed with the SEC, and more companies in its sector. Each is a whole panel. The last two know the S&P 500
// and Nasdaq-100 companies (lib/seo/tickers.ts) and show nothing for any other symbol.

const WIDGET = 'https://s3.tradingview.com/external-embedding/embed-widget-';

/** Price, change, extended hours, next earnings, EPS, market cap, dividend yield, P/E. `tvSymbol` with its exchange: NASDAQ:AAPL. */
export async function KeyFigures({ tvSymbol }: { tvSymbol: string }) {
    const locale = await getLocale();
    return (
        // The widget wraps its rows on narrow screens, and a long name takes two lines: the height for that
        <Panel bodyClassName="overflow-hidden [&_.tv-frame]:!h-[290px] min-[640px]:[&_.tv-frame]:!h-[236px] min-[1024px]:[&_.tv-frame]:!h-[216px]">
            <TradingViewWidget scriptUrl={`${WIDGET}symbol-info.js`} config={symbolInfoConfig(tvSymbol, locale)} height={216} />
        </Panel>
    );
}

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

/** The latest annual and quarterly report and the company's SEC facts. Waits on EDGAR (cached a day): put it in Suspense. */
export async function Filings({ symbol }: { symbol: string }) {
    const ticker = findTicker(symbol);
    if (!ticker?.cik) return null;
    const [edgar, t, locale] = await Promise.all([getEdgarCompany(ticker.cik), getTranslations('StockSections'), getLocale()]);
    const report = (filing: EdgarFiling | null) => filing
        ? <a href={filing.url} target="_blank" rel="noopener noreferrer" className="underline decoration-[var(--os-line-strong)] underline-offset-4 hover:decoration-current"><bdi>{filing.form}</bdi>, <bdi>{reportDate(filing.filed, locale)}</bdi></a>
        : t('none');
    const facts = edgar ? [
        [t('annual'), report(edgar.annual)],
        [t('quarterly'), report(edgar.quarterly)],
        [t('fiscalYear'), edgar.fiscalYearEnd || t('none')],
        [t('incorporated'), edgar.stateOfIncorporation || t('none')],
        [t('industryCode'), [edgar.sic, edgar.sicDescription].filter(Boolean).join(', ') || t('none')],
        [t('cik'), ticker.cik],
    ] as const : [];
    return (
        <Panel
            title={t('filingsTitle')}
            sub={t('filingsSub')}
            action={<a href={edgar?.filingsUrl ?? companyBrowseUrl(ticker.cik)} target="_blank" rel="noopener noreferrer" className="btn btn-ghost shrink-0">{t('allFilings')}</a>}
            bodyClassName="overflow-hidden"
        >
            {edgar ? (
                <dl className="grid grid-cols-2 gap-px bg-[var(--os-line)] lg:grid-cols-3">
                    {facts.map(([name, value]) => (
                        <div key={name} className="flex flex-col justify-between gap-2 bg-card p-4">
                            <dt className="text-[13px] text-faint">{name}</dt>
                            <dd className="text-[16px] leading-6 [overflow-wrap:anywhere]"><bdi>{value}</bdi></dd>
                        </div>
                    ))}
                </dl>
            ) : (
                <p className="p-4 text-[14px] text-faint">{t('edgarDown')}</p>
            )}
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
