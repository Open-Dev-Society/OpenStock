import type { Metadata } from 'next';
import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { NextIntlClientProvider } from 'next-intl';
import JsonLd from '@/components/seo/JsonLd';
import TradingViewWidget from '@/components/TradingViewWidget';
import { concept, Crumbs, SeoPage } from '@/components/concept/redesign-seo/parts';
import TraderChart from '@/components/concept/redesign-seo/TraderChart';
import TraderActions from '@/components/concept/redesign-seo/TraderActions';
import { AlertList, Block, KeyStats, NewsList, QuoteHead, SentimentList, SmaTable, type AlertRow } from '@/components/concept/redesign-seo/trader';
import { getTraderQuote } from '@/components/concept/redesign-seo/trader-data';
import { getSession } from '@/lib/better-auth/auth';
import { getUserAlerts, } from '@/lib/actions/alert.actions';
import { isStockInWatchlist } from '@/lib/actions/watchlist.actions';
import { getCompanyProfile, getTradingViewExchange } from '@/lib/actions/finnhub.actions';
import { getAlphaiTickerNews } from '@/lib/actions/alphai.actions';
import { getStockSentimentInsights } from '@/lib/actions/adanos.actions';
import { COMPANY_FINANCIALS_WIDGET_CONFIG, COMPANY_PROFILE_WIDGET_CONFIG, TECHNICAL_ANALYSIS_WIDGET_CONFIG } from '@/lib/constants';
import { companyBrowseUrl, formatFilingDate, getEdgarCompany, type EdgarFiling } from '@/lib/seo/edgar';
import { GUIDES } from '@/lib/seo/comparisons';
import { siteUrl } from '@/lib/seo/site';
import { adjacentTickers, findTicker, relatedTickers, sectorAnchor, tickerIntro, tickerPath, type UsTicker } from '@/lib/seo/tickers';
import { formatSymbolForTradingView, isChartEmbeddable, qualifyTradingViewSymbol, tradingViewSymbolUrl } from '@/lib/utils';

// Concept of the stock page as a trader's view: the chart first, the key numbers beside it, watch and alert one click
// from the price, then technicals, alerts, news and the company lower down. It merges the app's /stocks/[symbol]
// (live data, actions, TradingView widgets) with the public /s/[ticker] (SEO copy, EDGAR, structured data, links),
// which sits below the fold. Any symbol the app prices works (AAPL, PKN.WA, 2222.SR); the SEO parts need a US ticker.
// Dynamic: the actions read the session. ponytail: a public build would fetch watchlist state client-side to keep ISR.

const WIDGET = 'https://s3.tradingview.com/external-embedding/embed-widget-';

type Params = { ticker: string };

const symbolOf = (raw: string) => {
    try { return decodeURIComponent(raw).trim().toUpperCase(); } catch { return raw.trim().toUpperCase(); }
};

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
    const { ticker: raw } = await params;
    const ticker = findTicker(raw);
    const symbol = ticker?.symbol ?? symbolOf(raw);
    const q = ticker ? null : await getTraderQuote(symbol);
    if (!ticker && !q) return { title: 'Stock not found | OpenStock', robots: { index: false, follow: false } };

    const title = ticker ? `${ticker.name} (${ticker.symbol}) stock chart and SEC filings | OpenStock` : `${q!.name} (${symbol}) stock chart | OpenStock`;
    const description = ticker ? tickerIntro(ticker) : `${q!.name} (${symbol}) on ${q!.exchange}: chart, price, day and 52-week range, volume and moving averages on OpenStock.`;
    const url = `${siteUrl()}${tickerPath(symbol)}`;
    return {
        title,
        description,
        alternates: { canonical: url },
        openGraph: { title, description, url, siteName: 'OpenStock', type: 'website' },
        twitter: { card: 'summary', title, description },
        robots: { index: false, follow: false },
    };
}

async function viewer(symbol: string) {
    try {
        const session = await getSession();
        if (!session?.user) return { signedIn: false, watching: false, alerts: [] as AlertRow[] };
        const [watching, alerts] = await Promise.all([isStockInWatchlist(symbol), getUserAlerts() as Promise<(AlertRow & { symbol: string })[]>]);
        return { signedIn: true, watching, alerts: alerts.filter((a) => a.symbol === symbol) };
    } catch {
        return { signedIn: false, watching: false, alerts: [] as AlertRow[] };
    }
}

export default async function TraderStockPage({ params }: { params: Promise<Params> }) {
    const { ticker: raw } = await params;
    const ticker = findTicker(raw);
    const symbol = ticker?.symbol ?? symbolOf(raw);
    const [q, profile, me] = await Promise.all([getTraderQuote(symbol), getCompanyProfile(symbol), viewer(symbol)]);
    if (!ticker && !q) notFound();

    const origin = siteUrl();
    const url = `${origin}${tickerPath(symbol)}`;
    const tvSymbol = formatSymbolForTradingView(symbol);
    const tvHref = tradingViewSymbolUrl(tvSymbol);
    const embeddable = isChartEmbeddable(tvSymbol);
    const name = ticker?.name ?? profile?.name ?? q?.name ?? symbol;
    const currency = q?.currency ?? profile?.currency ?? 'USD';
    const title = ticker ? `${ticker.name} (${ticker.symbol}) stock chart and SEC filings` : `${name} (${symbol}) stock chart`;
    // The public page's intro says it has no quote; this one does
    const intro = ticker
        ? tickerIntro(ticker).replace(' It does not include a price quote.', ' It also shows the price, day and 52-week range, volume and moving averages.')
        : `${name} (${symbol}) trades on ${q?.exchange || tvSymbol.split(':')[0]} in ${currency}. Prices come from Yahoo Finance and refresh with the app's quote cache.`;

    const actions = (
        <NextIntlClientProvider>
            <TraderActions symbol={symbol} company={name} price={q?.price ?? 0} currency={currency} signedIn={me.signedIn} watching={me.watching} />
        </NextIntlClientProvider>
    );

    return (
        <SeoPage>
            <article className="tr">
                <JsonLd data={structuredData({ ticker, symbol, name, origin, url, title, description: intro })} />

                <div className="tr-wrap">
                    <div className="tr-top">
                        <Crumbs
                            items={ticker
                                ? [
                                    { label: 'OpenStock', href: '/' },
                                    { label: 'US stocks', href: concept('/s') },
                                    { label: ticker.sector, href: `${concept('/s')}#${sectorAnchor(ticker.sector)}` },
                                    { label: ticker.symbol },
                                ]
                                : [{ label: 'OpenStock', href: '/' }, { label: symbol }]}
                        />
                        <div className="tr-id">
                            {profile?.logo && <img src={profile.logo} alt="" className="tr-logo" width={32} height={32} />}
                            <h1 className="tr-name">{name}</h1>
                            <p className="tr-label">
                                {[symbol, q?.exchange || profile?.exchange || ticker?.exchange, profile?.finnhubIndustry || ticker?.sector].filter(Boolean).join(' · ')}
                            </p>
                        </div>
                    </div>

                    <div className="tr-hero">
                        <div className="tr-hero-chart">
                            <TraderChart tvSymbol={tvSymbol} embeddable={embeddable} candles={q?.candles ?? []} tvHref={tvHref} />
                        </div>
                        {q ? (
                            <>
                                <div className="tr-hero-quote"><QuoteHead q={q} actions={actions} /></div>
                                <div className="tr-hero-stats"><KeyStats q={q} /></div>
                            </>
                        ) : (
                            <div className="tr-hero-quote">
                                <p className="tr-empty">No quote from Yahoo Finance right now. The chart is unaffected.</p>
                                {actions}
                            </div>
                        )}
                    </div>

                    <div className="tr-grid">
                        {q && (
                            <Block id="tech-h" title="Technicals" className="tr-span">
                                <div className="tr-split">
                                    <SmaTable q={q} />
                                    {embeddable && (
                                        <Suspense fallback={<div style={{ height: 380 }} />}>
                                            <Technicals symbol={symbol} tvSymbol={tvSymbol} />
                                        </Suspense>
                                    )}
                                </div>
                            </Block>
                        )}

                        <Block id="alerts-h" title="Your alerts">
                            {me.signedIn ? (
                                <AlertList alerts={me.alerts} currency={currency} />
                            ) : (
                                <p className="tr-empty">
                                    Price and moving-average alerts by email. <Link href="/sign-up" className="tr-link">Create a free account</Link> to set one on {symbol}.
                                </p>
                            )}
                        </Block>

                        <Suspense fallback={null}>
                            <Sentiment symbol={symbol} />
                        </Suspense>

                        <Suspense fallback={null}>
                            <News symbol={symbol} />
                        </Suspense>

                        {embeddable && (
                            <Block id="company-h" title="Company" className="tr-span">
                                <div className="tr-split">
                                    <TradingViewWidget scriptUrl={`${WIDGET}symbol-profile.js`} config={{ ...COMPANY_PROFILE_WIDGET_CONFIG(tvSymbol), colorTheme: 'light' }} height={420} />
                                    <TradingViewWidget scriptUrl={`${WIDGET}financials.js`} config={{ ...COMPANY_FINANCIALS_WIDGET_CONFIG(tvSymbol), colorTheme: 'light' }} height={420} />
                                </div>
                            </Block>
                        )}

                        {ticker && (
                            <Suspense fallback={null}>
                                <Filings ticker={ticker} />
                            </Suspense>
                        )}
                    </div>

                    <About ticker={ticker} symbol={symbol} intro={intro} />
                </div>
            </article>
        </SeoPage>
    );
}

// The technical-analysis widget refuses bare US tickers, so it gets NASDAQ:AAPL (as the app's stock page does)
async function Technicals({ symbol, tvSymbol }: { symbol: string; tvSymbol: string }) {
    const exchange = await getTradingViewExchange(symbol);
    return (
        <TradingViewWidget
            scriptUrl={`${WIDGET}technical-analysis.js`}
            config={{ ...TECHNICAL_ANALYSIS_WIDGET_CONFIG(qualifyTradingViewSymbol(tvSymbol, exchange)), colorTheme: 'light' }}
            height={380}
        />
    );
}

async function Sentiment({ symbol }: { symbol: string }) {
    const insight = await getStockSentimentInsights(symbol);
    if (!insight) return null;
    return (
        <Block id="sent-h" title="Sentiment" aside={<span className="tr-label">Reddit, X, news, Polymarket · Adanos</span>}>
            <SentimentList insight={insight} />
        </Block>
    );
}

async function News({ symbol }: { symbol: string }) {
    const news = await getAlphaiTickerNews(symbol);
    if (!news?.items.length) return null;
    return (
        <Block id="news-h" title="News" aside={<span className="tr-label">Rated by AlphAI</span>}>
            <NewsList news={news} />
        </Block>
    );
}

function FilingCell({ label, filing }: { label: string; filing: EdgarFiling | null }) {
    return (
        <div className="tr-stat">
            <dt className="tr-label">{label}</dt>
            <dd>
                {filing ? (
                    <a href={filing.url} target="_blank" rel="noopener noreferrer" className="tr-link">
                        <span className="tr-num">{filing.form}</span> filed {formatFilingDate(filing.filed)} ↗
                    </a>
                ) : (
                    <span className="tr-dim">Not in the recent EDGAR index</span>
                )}
            </dd>
        </div>
    );
}

async function Filings({ ticker }: { ticker: UsTicker }) {
    const edgar = await getEdgarCompany(ticker.cik);
    const filingsUrl = edgar?.filingsUrl ?? (ticker.cik ? companyBrowseUrl(ticker.cik) : 'https://www.sec.gov/edgar/search/');
    return (
        <Block id="filings-h" title="SEC filings" className="tr-span" aside={<a href={filingsUrl} target="_blank" rel="noopener noreferrer" className="tr-link">{ticker.name} on EDGAR ↗</a>}>
            <p className="tr-sub">
                Industry code, fiscal year and filing dates come from the SEC’s EDGAR submissions feed for CIK {ticker.cik}.
                The annual report is a Form 10-K, or a 20-F or 40-F for a foreign issuer. The quarterly report is a Form 10-Q when the company files one.
            </p>
            {edgar ? (
                <dl className="tr-stats tr-stats-row">
                    <FilingCell label="Latest annual report" filing={edgar.annual} />
                    <FilingCell label="Latest quarterly report" filing={edgar.quarterly} />
                    <div className="tr-stat"><dt className="tr-label">SIC</dt><dd>{[edgar.sic, edgar.sicDescription].filter(Boolean).join(' · ') || 'Not listed'}</dd></div>
                    <div className="tr-stat"><dt className="tr-label">Fiscal year ends</dt><dd className="tr-num">{edgar.fiscalYearEnd || 'Not listed'}</dd></div>
                    <div className="tr-stat"><dt className="tr-label">Incorporated</dt><dd>{edgar.stateOfIncorporation || 'Not listed'}</dd></div>
                </dl>
            ) : (
                <p className="tr-empty">
                    EDGAR did not respond for this company just now. <a href={filingsUrl} target="_blank" rel="noopener noreferrer" className="tr-link">Open {ticker.symbol} on EDGAR</a>.
                </p>
            )}
        </Block>
    );
}

// The public page's copy and links, below the data
function About({ ticker, symbol, intro }: { ticker: UsTicker | undefined; symbol: string; intro: string }) {
    const peers = ticker ? relatedTickers(ticker) : [];
    const { prev, next } = ticker ? adjacentTickers(ticker) : { prev: undefined, next: undefined };
    const faq = [
        {
            q: 'Where do the prices on this page come from?',
            a: `The price, ranges, volume and moving averages come from Yahoo Finance and refresh with the app's shared quote cache, so they can lag the market. Market cap and P/E come from Finnhub for US listings. The chart is TradingView's widget, rendered in your browser. A free account adds ${symbol} to a watchlist; email alerts, when that deployment has them, run inside the app.`,
        },
        ...(ticker
            ? [{
                q: 'Where do the filing dates come from?',
                a: `From the SEC’s EDGAR submissions feed for CIK ${ticker.cik || 'this company'}. The link opens the filing on sec.gov. OpenStock is not affiliated with the SEC.`,
            }]
            : []),
    ];
    return (
        <section className="tr-about" aria-labelledby="about-h">
            <h2 id="about-h" className="tr-block-title">About {symbol}</h2>
            <p className="tr-prose">{intro}</p>
            <p className="tr-prose">
                Save it to a watchlist, keep the chart open in a tab, and read the filings from one place. OpenStock is not a broker, and nothing here is investment advice.
            </p>

            <h3 className="tr-block-title tr-mt">Questions about tracking {symbol}</h3>
            <div className="tr-faq">
                {faq.map((item) => (
                    <details key={item.q}>
                        <summary>{item.q}</summary>
                        <p className="tr-prose">{item.a}</p>
                    </details>
                ))}
            </div>

            {ticker && (
                <nav aria-labelledby="peers-h" className="tr-mt">
                    <h3 id="peers-h" className="tr-block-title">More in {ticker.sector}</h3>
                    <ul className="tr-peers">
                        {peers.map((peer) => (
                            <li key={peer.symbol}>
                                <Link href={concept(tickerPath(peer.symbol))} className="tr-peer">
                                    <span className="tr-num">{peer.symbol}</span>
                                    <span className="tr-dim">{peer.name}</span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                    <p className="tr-links">
                        {prev && <Link href={concept(tickerPath(prev.symbol))} className="tr-link">← Previous: {prev.symbol}</Link>}
                        {next && <Link href={concept(tickerPath(next.symbol))} className="tr-link">Next: {next.symbol} →</Link>}
                        <Link href={concept('/s')} className="tr-link">All US stocks</Link>
                    </p>
                </nav>
            )}

            <nav aria-label="Related guides" className="tr-mt">
                <h3 className="tr-block-title">Guides</h3>
                <p className="tr-links">
                    {GUIDES.slice(0, 4).map((guide) => (
                        <Link key={guide.slug} href={concept(`/compare/${guide.slug}`)} className="tr-link">{guide.title}</Link>
                    ))}
                </p>
            </nav>
        </section>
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
