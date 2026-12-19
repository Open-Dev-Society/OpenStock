import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import en from '@/messages/en.json';
import JsonLd from '@/components/seo/JsonLd';
import TradingViewWidget from '@/components/TradingViewWidget';
import { Button, TextLink } from '@/components/site/controls';
import { Mark, SectionDivider, SectionHeading } from '@/components/site/frame';
import { LINKS } from '@/components/site/links';
import { AlertButton, WatchRow } from '@/components/site-pages/stocks/StockActions';
import StockChart, { Financials } from '@/components/site-pages/stocks/StockChart';
import '@/components/site-pages/stocks/stock-pages.css';
import CompanyLogo from '@/components/stocks/CompanyLogo';
import { COMPANY_PROFILE_WIDGET_CONFIG, symbolInfoConfig, TECHNICAL_ANALYSIS_WIDGET_CONFIG } from '@/lib/constants';
import { companyBrowseUrl, formatFilingDate, getEdgarCompany, type EdgarFiling } from '@/lib/seo/edgar';
import { GUIDES } from '@/lib/seo/comparisons';
import { siteUrl } from '@/lib/seo/site';
import { adjacentTickers, findTicker, indexLabel, relatedTickers, sectorAnchor, tickerIntro, tickerPath, type UsTicker } from '@/lib/seo/tickers';
import { formatSymbolForTradingView, isChartEmbeddable, isInternationalSymbol, qualifyTradingViewSymbol, tradingViewSymbolUrl } from '@/lib/utils';

const WIDGET = 'https://s3.tradingview.com/external-embedding/embed-widget-';

// Public stock page as a trader's view: the price, the facts and a big chart on the first screen, then technicals and
// news, the company, its filings, and the copy and links last.
// The signed-in stock page (/stocks/[symbol]) is a different route and is unchanged.
// Licence-safe by design (#136): every number here is a TradingView widget drawn in the browser, or SEC EDGAR. Quote
// provider data stays inside the signed-in app and is never republished on these public, crawlable, cached pages.
// ISR, rendered on first visit and kept a day: a crawl of all 518 pages is one render (and one EDGAR call) per
// company per day instead of a function call per hit. No session read, so the page is the same for everyone; the
// actions (StockActions) ask for the session only when used.
// US-list tickers are the indexed pages. A listing on another exchange TradingView knows (PKN.WA, 2222.SR) gets the
// same view, noindex.
export const revalidate = 86400;

// Empty list: nothing is built ahead (the build can't reach EDGAR), each page is cached on its first visit.
export function generateStaticParams(): Params[] {
    return [];
}

type Params = { ticker: string };

const symbolOf = (raw: string) => {
    try { return decodeURIComponent(raw).trim().toUpperCase(); } catch { return raw.trim().toUpperCase(); }
};

// The page's subject: a US-list company, or a ticker with a known exchange suffix (no data call to check it)
function subject(raw: string) {
    const ticker = findTicker(raw);
    if (ticker) return { ticker, symbol: ticker.symbol };
    const symbol = symbolOf(raw);
    return /^[A-Z0-9][A-Z0-9&-]{0,14}\.[A-Z]{1,3}$/.test(symbol) && isInternationalSymbol(symbol) ? { ticker: undefined, symbol } : null;
}

const exchangeOf = (tvSymbol: string) => (tvSymbol.includes(':') ? tvSymbol.split(':')[0] : '');

function listingIntro(symbol: string, tvSymbol: string) {
    return `${symbol} is listed on ${exchangeOf(tvSymbol) || 'an exchange outside the US'}. This page shows TradingView's chart, quote, technicals, news and financials for ${symbol}. OpenStock does not print a quote of its own here.`;
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
    const { ticker: raw } = await params;
    const found = subject(raw);
    if (!found) return { title: 'Stock not found | OpenStock', robots: { index: false, follow: false } };
    const { ticker, symbol } = found;

    const title = ticker ? `${ticker.name} (${ticker.symbol}) stock chart and SEC filings | OpenStock` : `${symbol} stock chart | OpenStock`;
    const description = ticker ? tickerIntro(ticker) : listingIntro(symbol, formatSymbolForTradingView(symbol));
    const url = `${siteUrl()}${tickerPath(symbol)}`;
    return {
        title,
        description,
        alternates: { canonical: url },
        openGraph: { title, description, url, siteName: 'OpenStock', type: 'website' },
        twitter: { card: 'summary', title, description },
        robots: ticker ? { index: true, follow: true } : { index: false, follow: true },
    };
}

export default async function PublicTickerPage({ params }: { params: Promise<Params> }) {
    const { ticker: raw } = await params;
    const found = subject(raw);
    if (!found) notFound();
    const { ticker, symbol } = found;

    const edgar = ticker ? await getEdgarCompany(ticker.cik) : null;

    const origin = siteUrl();
    const url = `${origin}${tickerPath(symbol)}`;
    const tvSymbol = formatSymbolForTradingView(symbol);
    const tvHref = tradingViewSymbolUrl(tvSymbol);
    const embeddable = isChartEmbeddable(tvSymbol);
    const name = ticker?.name ?? symbol;
    const title = ticker ? `${ticker.name} (${ticker.symbol}) stock chart and SEC filings` : `${symbol} stock chart`;
    const intro = ticker ? tickerIntro(ticker) : listingIntro(symbol, tvSymbol);
    const exchange = ticker?.exchange || exchangeOf(tvSymbol);
    // The technical-analysis and quote widgets refuse bare US tickers: NASDAQ:AAPL, as the app's stock page passes it
    const qualified = qualifyTradingViewSymbol(tvSymbol, ticker?.exchange ? ticker.exchange.toUpperCase() : null);

    const facts: { name: string; value: ReactNode }[] = [
        { name: 'Exchange', value: exchange || 'Not listed' },
        ...(ticker ? [
            { name: 'Sector', value: <TextLink href={`/s#${sectorAnchor(ticker.sector)}`} tone="ink">{ticker.sector}</TextLink> },
            { name: 'Industry', value: ticker.subIndustry },
            { name: 'Index', value: ticker.indexes.map(indexLabel).join(', ') },
            { name: 'Annual report', value: <FilingLink filing={edgar?.annual} short /> },
            { name: 'Quarterly report', value: <FilingLink filing={edgar?.quarterly} short /> },
        ] : [{ name: 'Ticker', value: symbol }]),
    ];
    const total = ticker ? 5 : 3;

    return (
        <article>
            <JsonLd data={structuredData({ ticker, symbol, name, origin, url, title, description: intro })} />

            <div className="os-container flex flex-col gap-3 px-[var(--cell)] pb-4 pt-3">
                <nav aria-label="Breadcrumb">
                    <ol className="os-mono flex flex-wrap items-center gap-x-2 text-[var(--muted)]">
                        <li><TextLink href={LINKS.stocks} tone="ink">{ticker ? 'US stocks' : 'Stocks'}</TextLink></li>
                        {ticker && <><li aria-hidden="true">/</li><li><TextLink href={`/s#${sectorAnchor(ticker.sector)}`} tone="ink">{ticker.sector}</TextLink></li></>}
                        <li aria-hidden="true">/</li>
                        <li aria-current="page">{symbol}</li>
                    </ol>
                </nav>
                <div className="flex items-center justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-3">
                        <CompanyLogo ticker={symbol} name={name} size={44} />
                        <h1 className="os-h3 min-w-0 [overflow-wrap:anywhere]">
                            {ticker ? <>{name} <span className="os-accent">{symbol}</span></> : <span className="os-accent">{symbol}</span>}
                        </h1>
                    </div>
                    {/* Alerts run on US tickers only (the symbols the alert job prices) */}
                    {ticker && <AlertButton symbol={symbol} messages={{ CreateAlertModal: en.CreateAlertModal }} />}
                </div>
            </div>

            <section aria-label="Price and chart" className="os-container os-rule-t os-rule-b grid min-[996px]:grid-cols-12">
                <Mark className="-left-1.5 -top-[7px]" />
                <Mark className="-right-1.5 -top-[7px]" />
                <Mark className="-bottom-[7px] -left-1.5" />
                <Mark className="-bottom-[7px] -right-1.5" />
                <div className="flex min-w-0 flex-col max-[995px]:order-3 max-[995px]:border-t max-[995px]:border-[var(--line)] min-[996px]:col-span-4">
                    <dl className="flex flex-1 flex-col">
                        {facts.map((fact) => (
                            <div key={fact.name} className="flex min-h-12 flex-1 items-center justify-between gap-4 border-b border-[var(--line)] px-[var(--cell)] py-2">
                                <dt className="os-label shrink-0 text-[var(--muted)]">{fact.name}</dt>
                                <dd className="text-right text-[15px] leading-5">{fact.value}</dd>
                            </div>
                        ))}
                    </dl>
                    <div className="flex min-h-14 items-center gap-1 px-1 min-[768px]:px-3"><WatchRow symbol={symbol} name={name} /></div>
                </div>
                <div className="min-w-0 min-[996px]:col-span-8 min-[996px]:border-l min-[996px]:border-[var(--line)]">
                    {embeddable ? <StockChart tvSymbol={tvSymbol} tvHref={tvHref} /> : <ChartElsewhere tvSymbol={tvSymbol} tvHref={tvHref} />}
                </div>
                {/* Price, change, extended hours, next earnings, EPS, market cap, dividend yield and P/E, by TradingView */}
                <div className="sk-tv sk-figures min-w-0 border-t border-[var(--line)] max-[995px]:order-2 min-[996px]:col-span-12">
                    <TradingViewWidget scriptUrl={`${WIDGET}symbol-info.js`} config={symbolInfoConfig(qualified)} />
                </div>
            </section>

            <Section index={1} total={total} label="Technicals and news" title="What the market" accent="is saying">
                <Pair
                    left={<TradingViewWidget scriptUrl={`${WIDGET}technical-analysis.js`} config={TECHNICAL_ANALYSIS_WIDGET_CONFIG(qualified)} height={440} />}
                    right={<TradingViewWidget
                        scriptUrl={`${WIDGET}timeline.js`}
                        config={{ feedMode: 'symbol', symbol: qualified, colorTheme: 'dark', isTransparent: true, displayMode: 'regular', locale: 'en' }}
                        height={440}
                    />}
                />
            </Section>

            {/* TradingView refuses some exchanges' candles in embeds, never their profile or financials */}
            <Section index={2} total={total} label="Company" title="What it does," accent="what it earns">
                <Pair
                    left={<TradingViewWidget scriptUrl={`${WIDGET}symbol-profile.js`} config={COMPANY_PROFILE_WIDGET_CONFIG(tvSymbol)} height={464} />}
                    right={<Financials tvSymbol={tvSymbol} />}
                />
            </Section>

            {ticker && (
                <Section index={3} total={total} label="Filings" title="What it has" accent="filed">
                    <Filings ticker={ticker} edgar={edgar} />
                </Section>
            )}

            <Section index={ticker ? 4 : 3} total={total} label="About" title="About" accent={symbol}>
                <About ticker={ticker} symbol={symbol} intro={intro} />
            </Section>

            {ticker && (
                <Section index={5} total={total} label="Companies" title="More in" accent={ticker.sector}>
                    <Companies ticker={ticker} />
                </Section>
            )}
        </article>
    );
}

// Exchanges TradingView doesn't license for embedded charts (Tadawul, Tokyo, Hong Kong, London, ...): say so and link out
function ChartElsewhere({ tvSymbol, tvHref }: { tvSymbol: string; tvHref: string }) {
    return (
        <div className="os-cell flex h-full min-h-[320px] flex-col items-start justify-center gap-6">
            <p className="os-read max-w-[560px]">
                <b>The chart can&apos;t be shown here.</b> TradingView doesn&apos;t license {exchangeOf(tvSymbol) || 'this exchange'}&apos;s charts for other sites. The technicals, news and company profile below still work.
            </p>
            <Button href={tvHref}>Open the chart on TradingView</Button>
        </div>
    );
}

/** A numbered section: the divider, its heading, then cells between two ruled lines. */
function Section({ index, total, label, title, accent, children }: { index: number; total: number; label: string; title: string; accent: string; children: ReactNode }) {
    return (
        <section className={`os-section ${index === 1 ? 'pt-8' : ''}`}>
            <SectionDivider index={index} total={total} label={label} />
            <div className="os-container os-cell !pb-4 !pt-6 min-[996px]:!pb-6 min-[996px]:!pt-8"><SectionHeading accent={accent} className="pb-2">{title}</SectionHeading></div>
            <div className="os-container os-rule-t os-rule-b">
                <Mark className="-left-1.5 -top-[7px]" />
                <Mark className="-right-1.5 -top-[7px]" />
                <Mark className="-bottom-[7px] -left-1.5" />
                <Mark className="-bottom-[7px] -right-1.5" />
                {children}
            </div>
        </section>
    );
}

/** Two TradingView widgets side by side, the wide one on the right. */
function Pair({ left, right }: { left: ReactNode; right: ReactNode }) {
    return (
        <div className="sk-tv grid min-[996px]:grid-cols-12">
            <div className="min-w-0 min-[996px]:col-span-5">{left}</div>
            <div className="min-w-0 max-[995px]:border-t max-[995px]:border-[var(--line)] min-[996px]:col-span-7 min-[996px]:border-l min-[996px]:border-[var(--line)]">{right}</div>
        </div>
    );
}

const shortDate = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

function FilingLink({ filing, short = false }: { filing: EdgarFiling | null | undefined; short?: boolean }) {
    if (!filing) return <span className="text-[var(--muted)]">Not found on EDGAR</span>;
    return <TextLink href={filing.url} tone="ink">{filing.form}, {short ? shortDate(filing.filed) : formatFilingDate(filing.filed)}</TextLink>;
}

function Filings({ ticker, edgar }: { ticker: UsTicker; edgar: Awaited<ReturnType<typeof getEdgarCompany>> }) {
    const filingsUrl = edgar?.filingsUrl ?? (ticker.cik ? companyBrowseUrl(ticker.cik) : 'https://www.sec.gov/edgar/search/');
    const facts = edgar ? [
        { name: 'Latest annual report', value: <FilingLink filing={edgar.annual} /> },
        { name: 'Latest quarterly report', value: <FilingLink filing={edgar.quarterly} /> },
        { name: 'Fiscal year ends', value: edgar.fiscalYearEnd || 'Not listed' },
        { name: 'Incorporated in', value: edgar.stateOfIncorporation || 'Not listed' },
        { name: 'Industry code (SIC)', value: [edgar.sic, edgar.sicDescription].filter(Boolean).join(', ') || 'Not listed' },
        { name: 'SEC company number (CIK)', value: ticker.cik },
    ] : [];
    return (
        <>
            {edgar ? (
                <dl className="mx-px grid grid-cols-2 gap-px bg-[var(--line)] min-[996px]:grid-cols-3">
                    {facts.map((fact) => (
                        <div key={fact.name} className="os-cell flex flex-col justify-between gap-3 bg-[var(--paper)] min-[768px]:min-h-28">
                            <dt className="os-label text-[var(--muted)]">{fact.name}</dt>
                            <dd className="text-[16px] leading-6 tracking-[-0.012em] [overflow-wrap:anywhere] min-[768px]:text-[18px] min-[768px]:leading-[26px]">{fact.value}</dd>
                        </div>
                    ))}
                </dl>
            ) : (
                <p className="os-read os-cell"><b>EDGAR did not answer just now.</b> The chart above is unaffected, and the filings are one step away on sec.gov.</p>
            )}
            <div className="os-cell flex flex-col items-start gap-4 border-t border-[var(--line)] min-[768px]:flex-row min-[768px]:items-center min-[768px]:justify-between">
                <p className="os-desc max-w-[680px]">
                    From the SEC’s EDGAR submissions feed for CIK {ticker.cik}. The annual report is a Form 10-K, or a 20-F or 40-F for a foreign issuer. The quarterly report is a Form 10-Q when the company files one.
                </p>
                <Button href={filingsUrl} variant="secondary">All filings on EDGAR</Button>
            </div>
        </>
    );
}

// The page's copy and questions, below the data
function About({ ticker, symbol, intro }: { ticker: UsTicker | undefined; symbol: string; intro: string }) {
    const faq = [
        {
            q: 'Does this page show a live price?',
            a: `The numbers you see in the chart and the quote are rendered by TradingView’s widgets in your browser. OpenStock does not print a quote of its own on this page. A free account adds ${symbol} to a watchlist; email alerts, when that deployment has them, run inside the app.`,
        },
        ...(ticker
            ? [{
                q: 'Where do the filing dates come from?',
                a: `From the SEC’s EDGAR submissions feed for CIK ${ticker.cik || 'this company'}. The link opens the filing on sec.gov. OpenStock is not affiliated with the SEC.`,
            }]
            : []),
    ];
    return (
        <div className="grid min-[996px]:grid-cols-12">
            <div className="os-cell min-[996px]:col-span-5">
                <p className="os-desc">{intro}</p>
                <h3 className="os-label mt-8">Guides</h3>
                <ul className="mt-2">
                    {GUIDES.slice(0, 4).map((guide) => (
                        <li key={guide.slug} className="py-2"><TextLink href={`/compare/${guide.slug}`}>{guide.title}</TextLink></li>
                    ))}
                </ul>
            </div>
            <dl className="max-[995px]:border-t max-[995px]:border-[var(--line)] min-[996px]:col-span-7 min-[996px]:border-l min-[996px]:border-[var(--line)]">
                {faq.map((item, index) => (
                    <div key={item.q} className={`os-cell ${index === 0 ? '' : 'border-t border-[var(--line)]'}`}>
                        <dt className="text-[18px] font-medium leading-[26px] tracking-[-0.012em]">{item.q}</dt>
                        <dd className="os-desc mt-2">{item.a}</dd>
                    </div>
                ))}
            </dl>
        </div>
    );
}

function Companies({ ticker }: { ticker: UsTicker }) {
    const { prev, next } = adjacentTickers(ticker);
    return (
        <nav aria-label={`Companies in ${ticker.sector}`}>
            <ul className="mx-px grid grid-cols-2 gap-px bg-[var(--line)] min-[996px]:grid-cols-4">
                {relatedTickers(ticker).map((peer) => (
                    <li key={peer.symbol} className="bg-[var(--paper)]">
                        <Link href={tickerPath(peer.symbol)} prefetch={false} className="os-row-hover flex h-full min-h-20 items-center gap-3 p-4 focus-visible:-outline-offset-2">
                            <CompanyLogo ticker={peer.symbol} name={peer.name} size={32} />
                            <span className="min-w-0">
                                <span className="block text-[15px] font-medium leading-5">{peer.name}</span>
                                <span className="os-mono text-[var(--muted)]">{peer.symbol}</span>
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
            <p className="os-cell flex flex-wrap gap-x-6 gap-y-3 border-t border-[var(--line)]">
                {prev && <TextLink href={tickerPath(prev.symbol)}>Previous: {prev.symbol}</TextLink>}
                {next && <TextLink href={tickerPath(next.symbol)}>Next: {next.symbol}</TextLink>}
                <TextLink href={LINKS.stocks}>All US stocks</TextLink>
            </p>
        </nav>
    );
}

function structuredData({ ticker, symbol, name, origin, url, title, description }: { ticker: UsTicker | undefined; symbol: string; name: string; origin: string; url: string; title: string; description: string }) {
    return {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'BreadcrumbList',
                itemListElement: ticker
                    ? [
                        { '@type': 'ListItem', position: 1, name: 'OpenStock', item: `${origin}/` },
                        { '@type': 'ListItem', position: 2, name: 'US stocks', item: `${origin}/s` },
                        { '@type': 'ListItem', position: 3, name: ticker.sector, item: `${origin}/s#${sectorAnchor(ticker.sector)}` },
                        { '@type': 'ListItem', position: 4, name: `${ticker.name} (${ticker.symbol})`, item: url },
                    ]
                    : [
                        { '@type': 'ListItem', position: 1, name: 'OpenStock', item: `${origin}/` },
                        { '@type': 'ListItem', position: 2, name: `${name} (${symbol})`, item: url },
                    ],
            },
            {
                '@type': 'Corporation',
                name,
                tickerSymbol: symbol,
                url: ticker?.cik ? companyBrowseUrl(ticker.cik) : url,
                ...(ticker?.sector ? { industry: ticker.sector } : {}),
            },
            {
                '@type': 'WebPage',
                name: title,
                description,
                url,
                isPartOf: { '@type': 'WebSite', name: 'OpenStock', url: origin },
            },
        ],
    };
}
