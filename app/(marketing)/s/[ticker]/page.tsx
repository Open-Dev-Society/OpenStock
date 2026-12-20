import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import JsonLd from '@/components/seo/JsonLd';
import { TextLink } from '@/components/site/controls';
import { Mark, SectionDivider, SectionHeading } from '@/components/site/frame';
import { LINKS } from '@/components/site/links';
import { Locked, StarRow, StockLink } from '@/components/site-pages/stocks/Preview';
import CompanyLogo from '@/components/stocks/CompanyLogo';
import { alertsEnabled } from '@/lib/market-data';
import { companyBrowseUrl, getEdgarCompany } from '@/lib/seo/edgar';
import { GUIDES } from '@/lib/seo/comparisons';
import { siteUrl } from '@/lib/seo/site';
import { adjacentTickers, findTicker, indexLabel, relatedTickers, sectorAnchor, tickerIntro, tickerPath, type UsTicker } from '@/lib/seo/tickers';
import { formatSymbolForTradingView, isChartEmbeddable, isInternationalSymbol } from '@/lib/utils';

// Public stock page: a preview. It prints who the company is and when it last reported (SEC EDGAR); the chart, price,
// technicals, news, financials and filings are on the signed-in page (/stocks/[symbol]), and nothing of them is loaded
// or printed here, for people and search engines alike. Never print a quote provider's figures on this page (#136).
// ISR, rendered on first visit and kept a day: a crawl of all 518 pages is one render (and one EDGAR call) per
// company per day instead of a function call per hit. No session read, so the page is the same for everyone.
// US-list tickers are the indexed pages. A listing on another exchange TradingView knows (PKN.WA, 2222.SR) gets the
// same preview, noindex.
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
    return `${symbol} is listed on ${exchangeOf(tvSymbol) || 'an exchange outside the US'}. Its ${isChartEmbeddable(tvSymbol) ? 'chart, ' : ''}technicals, company profile and financials open with a free OpenStock account. This page does not include a price quote.`;
}

const pageTitle = (ticker: UsTicker | undefined, symbol: string, reports: boolean) =>
    ticker ? `${ticker.name} (${ticker.symbol}) stock: ${reports ? 'sector, index and latest SEC reports' : 'exchange, sector and index'}` : `${symbol} stock`;

// What the signed-in page holds (app/(root)/stocks/[symbol]): keep the two in step. Other exchanges get no headlines,
// filings or alerts there, and no chart where TradingView refuses it. Email alerts depend on the deployment.
const CHART = { name: 'Chart and indicators', what: 'Candles or a line, eight indicators' };
const TECHNICALS = { name: 'Technicals', what: 'Oscillators and moving averages' };
const FINANCIALS = { name: 'Financials', what: 'Income, margins and cash flow' };
const WATCHLIST = { name: 'Your watchlist', what: 'Up to 50 companies, in named lists' };
const INSIDE_US = [
    CHART,
    { name: 'Price and key figures', what: 'Market cap, P/E, EPS, dividend yield' },
    TECHNICALS,
    { name: 'News', what: 'Recent headlines' },
    FINANCIALS,
    WATCHLIST,
    { name: 'SEC filings', what: 'The latest reports, one click away' },
    { name: 'Price alerts', what: alertsEnabled ? 'By email, at your price or a moving average' : 'By email, when you self-host' },
];
const INSIDE_ELSEWHERE = [
    { name: 'Price', what: 'Delayed or end of day' },
    TECHNICALS,
    { name: 'Company profile', what: 'What the company does' },
    FINANCIALS,
    WATCHLIST,
];

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
    const { ticker: raw } = await params;
    const found = subject(raw);
    if (!found) return { title: 'Stock not found | OpenStock', robots: { index: false, follow: false } };
    const { ticker, symbol } = found;

    const reports = ticker ? (await getEdgarCompany(ticker.cik)) !== null : false;
    const title = `${pageTitle(ticker, symbol, reports)} | OpenStock`;
    const description = ticker ? tickerIntro(ticker, reports) : listingIntro(symbol, formatSymbolForTradingView(symbol));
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

    // Null when EDGAR did not answer: then nothing on the page mentions its reports, and the page is made again in ten minutes
    const edgar = ticker ? await getEdgarCompany(ticker.cik) : null;

    const origin = siteUrl();
    const url = `${origin}${tickerPath(symbol)}`;
    const tvSymbol = formatSymbolForTradingView(symbol);
    const name = ticker?.name ?? symbol;
    const title = pageTitle(ticker, symbol, edgar !== null);
    const intro = ticker ? tickerIntro(ticker, edgar !== null) : listingIntro(symbol, tvSymbol);
    const exchange = ticker?.exchange || exchangeOf(tvSymbol);
    const chart = isChartEmbeddable(tvSymbol); // TradingView refuses some exchanges (Tadawul, Tokyo, London) in embeds
    const inside = ticker ? INSIDE_US : chart ? [CHART, ...INSIDE_ELSEWHERE] : INSIDE_ELSEWHERE;
    const facts: { name: string; value: ReactNode }[] = [
        { name: 'Exchange', value: exchange || 'Not listed' },
        ...(ticker ? [
            { name: 'Sector', value: <TextLink href={`/s#${sectorAnchor(ticker.sector)}`} tone="ink">{ticker.sector}</TextLink> },
            { name: 'Industry', value: ticker.subIndustry },
            { name: 'Index', value: ticker.indexes.map(indexLabel).join(', ') },
            ...(edgar ? [
                { name: 'Annual report', value: edgar.annual ? `${edgar.annual.form}, ${shortDate(edgar.annual.filed)}` : 'Not listed' },
                { name: 'Quarterly report', value: edgar.quarterly ? `${edgar.quarterly.form}, ${shortDate(edgar.quarterly.filed)}` : 'Not listed' },
            ] : []),
        ] : [{ name: 'Ticker', value: symbol }]),
    ];
    const total = ticker ? 2 : 1;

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
                <div className="flex min-w-0 items-center gap-3">
                    <CompanyLogo ticker={symbol} name={name} size={44} />
                    <h1 className="os-h3 min-w-0 [overflow-wrap:anywhere]">
                        {ticker ? <>{name} <span className="os-accent">{symbol}</span></> : <span className="os-accent">{symbol}</span>}
                    </h1>
                </div>
            </div>

            <section aria-label="Company facts and the full page" className="os-container os-rule-t os-rule-b grid min-[996px]:grid-cols-12">
                <Mark className="-left-1.5 -top-[7px]" />
                <Mark className="-right-1.5 -top-[7px]" />
                <Mark className="-bottom-[7px] -left-1.5" />
                <Mark className="-bottom-[7px] -right-1.5" />
                <div className="flex min-w-0 flex-col min-[996px]:col-span-4">
                    <dl className="flex flex-1 flex-col">
                        {facts.map((fact) => (
                            <div key={fact.name} className="flex min-h-12 flex-1 items-center justify-between gap-4 border-b border-[var(--line)] px-[var(--cell)] py-2">
                                <dt className="os-label shrink-0 text-[var(--muted)]">{fact.name}</dt>
                                <dd className="text-right text-[15px] leading-5">{fact.value}</dd>
                            </div>
                        ))}
                    </dl>
                    <StarRow symbol={symbol} name={name} />
                </div>
                <div className="min-w-0 max-[995px]:border-t max-[995px]:border-[var(--line)] min-[996px]:col-span-8 min-[996px]:border-l min-[996px]:border-[var(--line)]">
                    <Locked symbol={symbol} inside={inside} />
                </div>
            </section>

            <Section index={1} total={total} label="About" title="About" accent={symbol}>
                <About ticker={ticker} symbol={symbol} intro={intro} chart={chart} reports={edgar !== null} />
            </Section>

            {ticker && (
                <Section index={2} total={total} label="Companies" title="More in" accent={ticker.sector}>
                    <Companies ticker={ticker} />
                </Section>
            )}
        </article>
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

const shortDate = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

// The page's copy and questions
function About({ ticker, symbol, intro, chart, reports }: { ticker: UsTicker | undefined; symbol: string; intro: string; chart: boolean; reports: boolean }) {
    const faq = [
        {
            q: `Where is the ${symbol} ${chart ? 'chart and ' : ''}price?`,
            a: `On its full page, inside the app. Sign in, or create a free account, and it opens there with the technicals, ${ticker ? 'news' : 'company profile'} and financials. This public page does not print a quote.`,
        },
        ...(ticker && reports
            ? [{
                q: 'Where do the report dates come from?',
                a: `From the SEC’s EDGAR submissions feed for CIK ${ticker.cik || 'this company'}. The annual report is a Form 10-K, or a 20-F or 40-F for a foreign issuer. OpenStock is not affiliated with the SEC.`,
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
                        <StockLink symbol={peer.symbol} className="os-row-hover flex h-full min-h-20 items-center gap-3 p-4 focus-visible:-outline-offset-2">
                            <CompanyLogo ticker={peer.symbol} name={peer.name} size={32} />
                            <span className="min-w-0">
                                <span className="block text-[15px] font-medium leading-5">{peer.name}</span>
                                <span className="os-mono text-[var(--muted)]">{peer.symbol}</span>
                            </span>
                        </StockLink>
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
