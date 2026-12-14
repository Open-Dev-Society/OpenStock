import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown } from 'lucide-react';
import en from '@/messages/en.json';
import JsonLd from '@/components/seo/JsonLd';
import TradingViewWidget from '@/components/TradingViewWidget';
import RailSection from '@/components/site/RailSection';
import { Heading } from '@/components/site/primitives';
import { Closing, Crumbs } from '@/components/site-pages/stocks/parts';
import TraderChart from '@/components/site-pages/stocks/TraderChart';
import TraderActions from '@/components/site-pages/stocks/TraderActions';
import { LiveQuote, LiveSma, LiveStats } from '@/components/site-pages/stocks/live';
import { getListing } from '@/components/site-pages/stocks/quote';
import { getCompanyProfile } from '@/lib/actions/finnhub.actions';
import { COMPANY_FINANCIALS_WIDGET_CONFIG, COMPANY_PROFILE_WIDGET_CONFIG, TECHNICAL_ANALYSIS_WIDGET_CONFIG } from '@/lib/constants';
import { companyBrowseUrl, formatFilingDate, getEdgarCompany, type EdgarFiling } from '@/lib/seo/edgar';
import { GUIDES } from '@/lib/seo/comparisons';
import { siteUrl } from '@/lib/seo/site';
import { adjacentTickers, findTicker, relatedTickers, sectorAnchor, tickerIntro, tickerPath, type UsTicker } from '@/lib/seo/tickers';
import { formatSymbolForTradingView, isChartEmbeddable, qualifyTradingViewSymbol, tradingViewSymbolUrl } from '@/lib/utils';

const WIDGET = 'https://s3.tradingview.com/external-embedding/embed-widget-';

// Public stock page as a trader's view: the chart first and big with its timeframe switch, the key numbers beside it,
// watch and alert one click from the price, then technicals, news and the company lower down, and the SEO copy last.
// The signed-in stock page (/stocks/[symbol]) is a different route and is unchanged.
// ISR, rendered on first visit and kept a day: a crawl of all 518 pages is one render (and one EDGAR call) per
// company per day instead of a function call per hit. No session read, so the page is the same for everyone; the live
// numbers come from /s/[ticker]/quote (hourly), and the actions ask for the session only when used.
// US-list tickers are the indexed pages. Any other listing the app prices (PKN.WA, 2222.SR) gets the same view, noindex.
export const revalidate = 86400;

// Empty list: nothing is built ahead (the build can't reach EDGAR), each page is cached on its first visit.
export function generateStaticParams(): Params[] {
    return [];
}

type Params = { ticker: string };

const symbolOf = (raw: string) => {
    try { return decodeURIComponent(raw).trim().toUpperCase(); } catch { return raw.trim().toUpperCase(); }
};

// The page's subject: a US-list company, or another listing Yahoo prices
async function subject(raw: string) {
    const ticker = findTicker(raw);
    if (ticker) return { ticker, symbol: ticker.symbol, listing: null };
    const symbol = symbolOf(raw);
    const listing = await getListing(symbol);
    return listing ? { ticker: undefined, symbol, listing } : null;
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
    const { ticker: raw } = await params;
    const found = await subject(raw);
    if (!found) return { title: 'Stock not found | OpenStock', robots: { index: false, follow: false } };
    const { ticker, symbol, listing } = found;

    const title = ticker ? `${ticker.name} (${ticker.symbol}) stock chart and SEC filings | OpenStock` : `${listing!.name} (${symbol}) stock chart | OpenStock`;
    const description = ticker ? introOf(ticker) : listingIntro(symbol, listing!);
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

// The shared intro says the page has no quote; this one has
const introOf = (ticker: UsTicker) =>
    tickerIntro(ticker).replace(' It does not include a price quote.', ' It also shows the price, day and 52-week range, volume and moving averages.');

function listingIntro(symbol: string, listing: { name: string; exchange: string; currency: string }) {
    return `${listing.name} (${symbol}) trades on ${listing.exchange || 'its home exchange'} in ${listing.currency}. This page shows a chart, the price, day and 52-week range, volume and moving averages, from TradingView and Yahoo Finance.`;
}

export default async function PublicTickerPage({ params }: { params: Promise<Params> }) {
    const { ticker: raw } = await params;
    const found = await subject(raw);
    if (!found) notFound();
    const { ticker, symbol, listing } = found;

    const [edgar, profile] = await Promise.all([ticker ? getEdgarCompany(ticker.cik) : null, getCompanyProfile(symbol)]);

    const origin = siteUrl();
    const url = `${origin}${tickerPath(symbol)}`;
    const tvSymbol = formatSymbolForTradingView(symbol);
    const tvHref = tradingViewSymbolUrl(tvSymbol);
    const embeddable = isChartEmbeddable(tvSymbol);
    const name = ticker?.name ?? listing?.name ?? symbol;
    const title = ticker ? `${ticker.name} (${ticker.symbol}) stock chart and SEC filings` : `${name} (${symbol}) stock chart`;
    const intro = ticker ? introOf(ticker) : listingIntro(symbol, listing!);
    const exchange = ticker?.exchange || listing?.exchange || profile?.exchange;
    // The technical-analysis widget refuses bare US tickers: NASDAQ:AAPL, as the app's stock page passes it
    const technicalsSymbol = qualifyTradingViewSymbol(tvSymbol, ticker?.exchange ? ticker.exchange.toUpperCase() : null);

    return (
        <article className="st">
            <JsonLd data={structuredData({ ticker, symbol, name, origin, url, title, description: intro })} />

            {/* ---------- chart and key numbers ---------- */}
            <RailSection line={false} className="pt-[24px] pb-[var(--sec-bottom)] md:pt-[32px]" aria-labelledby="name-h">
                <div className="ok-wrap">
                    <Crumbs
                        items={ticker
                            ? [
                                { label: 'OpenStock', href: '/' },
                                { label: 'US stocks', href: '/s' },
                                { label: ticker.sector, href: `/s#${sectorAnchor(ticker.sector)}` },
                                { label: ticker.symbol },
                            ]
                            : [{ label: 'OpenStock', href: '/' }, { label: 'Stocks', href: '/s' }, { label: symbol }]}
                    />
                    <div className="st-id">
                        {profile?.logo && <img src={profile.logo} alt="" className="st-logo" width={32} height={32} />}
                        <h1 id="name-h" className="ok-title st-name">{name}</h1>
                        <p className="st-label">
                            {[symbol, exchange, profile?.finnhubIndustry || ticker?.sector].filter(Boolean).join(' · ')}
                        </p>
                    </div>

                    <div className="st-hero">
                        <div className="st-hero-chart">
                            <TraderChart symbol={symbol} tvSymbol={tvSymbol} embeddable={embeddable} tvHref={tvHref} />
                        </div>
                        <div className="st-hero-quote">
                            <LiveQuote symbol={symbol} actions={<TraderActions symbol={symbol} company={name} messages={{ CreateAlertModal: en.CreateAlertModal }} />} />
                        </div>
                        <div className="st-hero-stats"><LiveStats symbol={symbol} /></div>
                    </div>
                </div>
            </RailSection>

            {/* ---------- technicals and news ---------- */}
            <RailSection className="ok-section">
                <div className="ok-wrap st-grid">
                    <Block id="tech-h" title="Technicals" aside={<span className="st-label">Daily closes · Yahoo Finance</span>}>
                        <LiveSma symbol={symbol} />
                        <div className="mt-[16px]">
                            <TradingViewWidget scriptUrl={`${WIDGET}technical-analysis.js`} config={TECHNICAL_ANALYSIS_WIDGET_CONFIG(technicalsSymbol)} height={400} />
                        </div>
                    </Block>
                    <Block id="news-h" title="News" aside={<span className="st-label">TradingView headlines</span>}>
                        <TradingViewWidget
                            scriptUrl={`${WIDGET}timeline.js`}
                            config={{ feedMode: 'symbol', symbol: technicalsSymbol, colorTheme: 'dark', isTransparent: true, displayMode: 'regular', locale: 'en' }}
                            height={600}
                        />
                    </Block>
                </div>
            </RailSection>

            {/* ---------- the company ---------- */}
            <RailSection className="ok-section">
                <div className="ok-wrap st-grid">
                    {/* TradingView refuses some exchanges' candles in embeds, never their profile or financials */}
                    <Block id="company-h" title="Company" className="st-span" aside={<TvCredit href={tvHref} label={`${symbol} profile and financials by TradingView`} />}>
                        <div className="st-split">
                            <TradingViewWidget scriptUrl={`${WIDGET}symbol-profile.js`} config={COMPANY_PROFILE_WIDGET_CONFIG(tvSymbol)} height={440} />
                            <TradingViewWidget scriptUrl={`${WIDGET}financials.js`} config={COMPANY_FINANCIALS_WIDGET_CONFIG(tvSymbol)} height={464} />
                        </div>
                    </Block>
                    {ticker && <Filings ticker={ticker} edgar={edgar} />}
                </div>
            </RailSection>

            <About ticker={ticker} symbol={symbol} intro={intro} />

            <Closing
                title={<>Track {symbol} <span className="ok-accent">free</span> on OpenStock</>}
                body="Save it to a watchlist, keep the chart open in a tab, and read the filings from one place. OpenStock is not a broker, and nothing here is investment advice."
                href="/sign-up"
                label={`Track ${symbol} free`}
                figure="$0"
                meta="to start, and to keep using. Charts, watchlists and these pages are free."
            />
        </article>
    );
}

/** A quiet block: a small heading over a hairline, then its content. */
function Block({ id, title, aside, className = '', children }: { id: string; title: string; aside?: ReactNode; className?: string; children: ReactNode }) {
    return (
        <section className={`st-block ${className}`} aria-labelledby={id}>
            <header className="st-block-head">
                <h2 id={id} className="ok-title">{title}</h2>
                {aside}
            </header>
            {children}
        </section>
    );
}

function TvCredit({ href, label }: { href: string; label: string }) {
    return (
        <a href={href} target="_blank" rel="noopener nofollow" className="st-a !text-[12px] !text-[var(--muted)]">
            {label} <ArrowUpRight aria-hidden className="size-[12px]" />
        </a>
    );
}

function FilingCell({ label, filing }: { label: string; filing: EdgarFiling | null }) {
    return (
        <div className="st-stat">
            <dt className="st-label">{label}</dt>
            <dd>
                {filing ? (
                    <a href={filing.url} target="_blank" rel="noopener noreferrer" className="st-a !inline !text-[15px]">
                        <span className="st-num">{filing.form}</span> filed {formatFilingDate(filing.filed)} <ArrowUpRight aria-hidden className="inline size-[14px] align-[-2px]" />
                    </a>
                ) : (
                    <span className="st-dim">Not in the recent EDGAR index</span>
                )}
            </dd>
        </div>
    );
}

function Filings({ ticker, edgar }: { ticker: UsTicker; edgar: Awaited<ReturnType<typeof getEdgarCompany>> }) {
    const filingsUrl = edgar?.filingsUrl ?? (ticker.cik ? companyBrowseUrl(ticker.cik) : 'https://www.sec.gov/edgar/search/');
    return (
        <Block
            id="filings-h"
            title="SEC filings"
            className="st-span"
            aside={<a href={filingsUrl} target="_blank" rel="noopener noreferrer" className="st-a">{ticker.name} on EDGAR <ArrowUpRight aria-hidden className="size-[14px]" /></a>}
        >
            <p className="st-sub mt-[12px]">
                Industry code, fiscal year and filing dates come from the SEC’s EDGAR submissions feed for CIK {ticker.cik}.
                The annual report is a Form 10-K, or a 20-F or 40-F for a foreign issuer. The quarterly report is a Form 10-Q when the company files one.
            </p>
            {edgar ? (
                <dl className="st-stats st-stats-row">
                    <FilingCell label="Latest annual report" filing={edgar.annual} />
                    <FilingCell label="Latest quarterly report" filing={edgar.quarterly} />
                    <div className="st-stat"><dt className="st-label">SIC</dt><dd>{[edgar.sic, edgar.sicDescription].filter(Boolean).join(' · ') || 'Not listed'}</dd></div>
                    <div className="st-stat"><dt className="st-label">Fiscal year ends</dt><dd className="st-num">{edgar.fiscalYearEnd || 'Not listed'}</dd></div>
                    <div className="st-stat"><dt className="st-label">Incorporated</dt><dd>{edgar.stateOfIncorporation || 'Not listed'}</dd></div>
                </dl>
            ) : (
                <p className="st-empty">
                    EDGAR did not respond for this company just now. The chart above is unaffected.{' '}
                    <a href={filingsUrl} target="_blank" rel="noopener noreferrer" className="st-a">Open {ticker.symbol} on EDGAR</a>.
                </p>
            )}
        </Block>
    );
}

// The page's copy and links, below the data
function About({ ticker, symbol, intro }: { ticker: UsTicker | undefined; symbol: string; intro: string }) {
    const peers = ticker ? relatedTickers(ticker) : [];
    const { prev, next } = ticker ? adjacentTickers(ticker) : { prev: undefined, next: undefined };
    const faq = [
        {
            q: 'Where do the prices on this page come from?',
            a: `The price, ranges, volume and moving averages come from Yahoo Finance and refresh hourly, so they can lag the market. Market cap and P/E come from Finnhub for US listings. The chart is TradingView’s widget, rendered in your browser. A free account adds ${symbol} to a watchlist; email alerts, when that deployment has them, run inside the app.`,
        },
        ...(ticker
            ? [{
                q: 'Where do the filing dates come from?',
                a: `From the SEC’s EDGAR submissions feed for CIK ${ticker.cik || 'this company'}. The link opens the filing on sec.gov. OpenStock is not affiliated with the SEC.`,
            }]
            : []),
    ];
    return (
        <RailSection className="ok-section" aria-labelledby="about-h">
            <div className="ok-wrap grid gap-[40px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-[48px]">
                <div className="min-w-0">
                    <Heading id="about-h">About {symbol}</Heading>
                    <p className="st-prose !mt-[20px]">{intro}</p>

                    <h3 className="ok-title mt-[40px]">Questions about tracking {symbol}</h3>
                    <div className="st-faq mt-[8px]">
                        {faq.map((item) => (
                            <details key={item.q}>
                                <summary>{item.q}<ChevronDown aria-hidden /></summary>
                                <p className="st-prose">{item.a}</p>
                            </details>
                        ))}
                    </div>
                </div>

                <div className="min-w-0">
                    {ticker && (
                        <nav aria-labelledby="peers-h">
                            <h3 id="peers-h" className="ok-title">More in {ticker.sector}</h3>
                            <ul className="st-peers">
                                {peers.map((peer) => (
                                    <li key={peer.symbol}>
                                        <Link href={tickerPath(peer.symbol)} className="st-peer">
                                            <span className="st-num">{peer.symbol}</span>
                                            <span className="st-dim">{peer.name}</span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                            <p className="st-links">
                                {prev && <Link href={tickerPath(prev.symbol)} className="st-a"><ArrowLeft aria-hidden className="size-[14px]" /> Previous: {prev.symbol}</Link>}
                                {next && <Link href={tickerPath(next.symbol)} className="st-a">Next: {next.symbol} <ArrowRight aria-hidden className="size-[14px]" /></Link>}
                                <Link href="/s" className="st-a">All US stocks</Link>
                            </p>
                        </nav>
                    )}

                    <nav aria-labelledby="guides-h" className={ticker ? 'mt-[32px]' : ''}>
                        <h3 id="guides-h" className="ok-title">Guides</h3>
                        <ul className="mt-[6px]">
                            {GUIDES.slice(0, 4).map((guide) => (
                                <li key={guide.slug}>
                                    <Link href={`/compare/${guide.slug}`} className="st-a min-h-[40px]">{guide.title}</Link>
                                </li>
                            ))}
                        </ul>
                    </nav>
                </div>
            </div>
        </RailSection>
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
