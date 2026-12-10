import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import JsonLd from '@/components/seo/JsonLd';
import TradingViewEmbed from '@/components/seo/TradingViewEmbed';
import Pair from '@/components/concept/fusion-kit/Pair';
import { Heading, Lede, Panel, ProductCard } from '@/components/concept/fusion-kit/primitives';
import { Closing, concept, Crumbs, Faq, LinkButton, SeoPage } from '@/components/concept/redesign-seo/parts';
import { CANDLE_CHART_WIDGET_CONFIG, symbolInfoConfig } from '@/lib/constants';
import { companyBrowseUrl, formatFilingDate, getEdgarCompany, type EdgarFiling } from '@/lib/seo/edgar';
import { GUIDES } from '@/lib/seo/comparisons';
import { siteUrl } from '@/lib/seo/site';
import { adjacentTickers, findTicker, relatedTickers, sectorAnchor, tickerIntro, tickerPath, type UsTicker } from '@/lib/seo/tickers';
import { formatSymbolForTradingView, tradingViewSymbolUrl } from '@/lib/utils';

// Concept of /s/[ticker] (app/(marketing)/s/[ticker]/page.tsx) in the fusion UI: same copy, links, EDGAR data and
// structured data, noindex. Same caching as the real page: ISR for a day, one EDGAR call per company per day.

const WIDGET = 'https://s3.tradingview.com/external-embedding/embed-widget-';

export const revalidate = 86400;

export function generateStaticParams(): Params[] {
    return [];
}

type Params = { ticker: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
    const { ticker: raw } = await params;
    const ticker = findTicker(raw);
    if (!ticker) return { title: 'Stock not found | OpenStock', robots: { index: false, follow: false } };

    const title = `${ticker.name} (${ticker.symbol}) stock chart and SEC filings | OpenStock`;
    const description = tickerIntro(ticker);
    const url = `${siteUrl()}${tickerPath(ticker.symbol)}`;
    return {
        title,
        description,
        alternates: { canonical: url },
        openGraph: { title, description, url, siteName: 'OpenStock', type: 'website' },
        twitter: { card: 'summary', title, description },
        robots: { index: false, follow: false },
    };
}

function FilingRow({ label, filing }: { label: string; filing: EdgarFiling | null }) {
    return (
        <div className="flex flex-col gap-1.5 bg-white p-5">
            <dt className="ok-axis">{label}</dt>
            <dd>
                {filing ? (
                    <a href={filing.url} target="_blank" rel="noopener noreferrer" className="group inline-flex flex-col">
                        <span className="font-[family-name:var(--font-data)] text-[32px] font-black leading-[34px] tracking-[-1px] text-[var(--accent)]">{filing.form}</span>
                        <span className="ok-ui seo-link seo-link-accent">filed {formatFilingDate(filing.filed)} ↗</span>
                    </a>
                ) : (
                    <span className="ok-ui text-[var(--muted)]">Not in the recent EDGAR index</span>
                )}
            </dd>
        </div>
    );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div className="flex flex-col gap-1.5 bg-white p-5">
            <dt className="ok-axis">{label}</dt>
            <dd className="ok-ui">{children}</dd>
        </div>
    );
}

export default async function PublicTickerConceptPage({ params }: { params: Promise<Params> }) {
    const { ticker: raw } = await params;
    const ticker = findTicker(raw);
    if (!ticker) notFound();

    const edgar = await getEdgarCompany(ticker.cik);

    const origin = siteUrl();
    const path = tickerPath(ticker.symbol);
    const url = `${origin}${path}`;
    const tvSymbol = formatSymbolForTradingView(ticker.symbol);
    const tvHref = tradingViewSymbolUrl(tvSymbol);
    const peers = relatedTickers(ticker);
    const { prev, next } = adjacentTickers(ticker);
    const title = `${ticker.name} (${ticker.symbol}) stock chart and SEC filings`;
    const filingsUrl = edgar?.filingsUrl ?? (ticker.cik ? companyBrowseUrl(ticker.cik) : 'https://www.sec.gov/edgar/search/');

    return (
        <SeoPage>
            <article>
                <JsonLd data={structuredData({ ticker, origin, url, title, description: tickerIntro(ticker) })} />

                <section className="ok-section pt-8 md:pt-10">
                    <div className="ok-wrap">
                        <Crumbs
                            items={[
                                { label: 'OpenStock', href: '/' },
                                { label: 'US stocks', href: concept('/s') },
                                { label: ticker.sector, href: `${concept('/s')}#${sectorAnchor(ticker.sector)}` },
                                { label: ticker.symbol },
                            ]}
                        />

                        <Pair
                            className="mt-6 max-lg:[&_.sp-r>.sp-in]:!p-3"
                            split={[640, 559]}
                            lean="fwd"
                            fill="right"
                            tone={{ side: 'right', corner: 'tr' }}
                            left={
                                <header className="flex h-full flex-col">
                                    <p className="ok-chip text-[var(--accent)]">{ticker.exchange || 'US'} · {ticker.symbol}</p>
                                    <Heading as="h1" size="h1" className="mt-4 !max-w-none [overflow-wrap:anywhere]">{ticker.name}</Heading>
                                    <p className="ok-body mt-5 max-w-[520px]">{tickerIntro(ticker)}</p>
                                    <div className="mt-8 flex flex-wrap gap-4 lg:mt-auto lg:pt-8">
                                        <LinkButton href="/sign-up" variant="dark">{`Track ${ticker.symbol} free`} →</LinkButton>
                                        <a href={tvHref} target="_blank" rel="noopener nofollow" className="ok-btn ok-btn-light">View on TradingView ↗</a>
                                    </div>
                                </header>
                            }
                            right={
                                <div className="flex h-full flex-col justify-center gap-3">
                                    <p className="ok-chip px-1 pt-1 text-[var(--muted)] lg:p-0">Quote · TradingView</p>
                                    <ProductCard cardClassName="seo-tv p-1 sm:p-2">
                                        <TradingViewEmbed
                                            scriptUrl={`${WIDGET}symbol-info.js`}
                                            config={{ ...symbolInfoConfig(tvSymbol), colorTheme: 'light' }}
                                            height={180}
                                            creditHref={tvHref}
                                            creditLabel={`${ticker.symbol} quote by TradingView`}
                                        />
                                    </ProductCard>
                                </div>
                            }
                        />

                        <Panel fill className="mt-6 !p-3 sm:!p-6">
                            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1 sm:mb-4">
                                <p className="ok-chip">{ticker.symbol} · Daily candles</p>
                                <p className="ok-chip text-[var(--muted)]">Chart · TradingView</p>
                            </div>
                            <ProductCard cardClassName="seo-tv p-1.5">
                                <TradingViewEmbed
                                    scriptUrl={`${WIDGET}advanced-chart.js`}
                                    config={{ ...CANDLE_CHART_WIDGET_CONFIG(tvSymbol), theme: 'light', backgroundColor: '#ffffff', gridColor: 'rgba(0, 0, 0, 0.05)' }}
                                    height={560}
                                    creditHref={tvHref}
                                    creditLabel={`${ticker.symbol} chart by TradingView`}
                                />
                            </ProductCard>
                        </Panel>
                    </div>
                </section>

                <section className="ok-section" aria-labelledby="filings-h">
                    <div className="ok-wrap">
                        <Heading id="filings-h">SEC filings</Heading>
                        <Lede className="mt-4 max-w-[760px]">
                            Industry code, fiscal year and filing dates come from the SEC’s EDGAR submissions feed for CIK {ticker.cik}.
                            The annual report is a Form 10-K, or a 20-F or 40-F for a foreign issuer. The quarterly report is a Form 10-Q when the company files one.
                        </Lede>
                        <Panel fill className="mt-8 !p-3 sm:!p-6">
                            <ProductCard cardClassName="overflow-hidden">
                                {edgar ? (
                                    <dl className="grid gap-px bg-black/[0.08] sm:grid-cols-2 lg:grid-cols-3">
                                        <FilingRow label="Latest annual report" filing={edgar.annual} />
                                        <FilingRow label="Latest quarterly report" filing={edgar.quarterly} />
                                        <div className="flex flex-col gap-1.5 bg-white p-5">
                                            <dt className="ok-axis">All filings</dt>
                                            <dd className="flex flex-1 flex-col justify-end">
                                                <a href={edgar.filingsUrl} target="_blank" rel="noopener noreferrer" className="ok-ui seo-link seo-link-accent">
                                                    {ticker.name} on EDGAR ↗
                                                </a>
                                            </dd>
                                        </div>
                                        <Fact label="SIC">{[edgar.sic, edgar.sicDescription].filter(Boolean).join(' · ') || 'Not listed'}</Fact>
                                        <Fact label="Fiscal year ends">{edgar.fiscalYearEnd || 'Not listed'}</Fact>
                                        <Fact label="Incorporated">{edgar.stateOfIncorporation || 'Not listed'}</Fact>
                                    </dl>
                                ) : (
                                    <p className="ok-ui p-5">
                                        EDGAR did not respond for this company just now. The chart above is unaffected.{' '}
                                        <a href={filingsUrl} target="_blank" rel="noopener noreferrer" className="seo-link seo-link-accent">
                                            Open {ticker.symbol} on EDGAR
                                        </a>
                                        .
                                    </p>
                                )}
                            </ProductCard>
                        </Panel>
                    </div>
                </section>

                <section className="ok-section" aria-labelledby="peers-h">
                    <div className="ok-wrap">
                        <Heading id="peers-h">More in {ticker.sector}</Heading>
                        <ul className="seo-cells mt-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
                            {peers.map((peer) => (
                                <li key={peer.symbol}>
                                    <Link href={concept(tickerPath(peer.symbol))} className="seo-cell">
                                        <span className="ok-chip text-[var(--accent)]">{peer.symbol}</span>
                                        <span className="ok-ui">{peer.name}</span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                        <p className="mt-6 flex flex-wrap gap-3">
                            {prev && <LinkButton href={concept(tickerPath(prev.symbol))}>← Previous: {prev.symbol}</LinkButton>}
                            {next && <LinkButton href={concept(tickerPath(next.symbol))}>Next: {next.symbol} →</LinkButton>}
                            <LinkButton href={concept('/s')}>All US stocks</LinkButton>
                        </p>
                    </div>
                </section>

                <Faq
                    id="faq-h"
                    title={<>Questions about tracking {ticker.symbol}</>}
                    items={[
                        {
                            q: 'Does this page show a live price?',
                            a: `The number you see in the chart is rendered by TradingView’s widget in your browser. OpenStock does not print a quote of its own on this page. A free account adds ${ticker.symbol} to a watchlist; email alerts, when that deployment has them, run inside the app.`,
                        },
                        {
                            q: 'Where do the filing dates come from?',
                            a: `From the SEC’s EDGAR submissions feed for CIK ${ticker.cik || 'this company'}. The link opens the filing on sec.gov. OpenStock is not affiliated with the SEC.`,
                        },
                    ]}
                />

                <div className="ok-wrap">
                    <nav aria-label="Related guides" className="border-t-2 border-black pt-6">
                        <p className="ok-chip text-[var(--muted)]">Guides</p>
                        <ul className="mt-2 flex flex-wrap gap-x-6">
                            {GUIDES.slice(0, 4).map((guide) => (
                                <li key={guide.slug}>
                                    <Link href={concept(`/compare/${guide.slug}`)} className="ok-ui seo-link inline-flex min-h-11 items-center">{guide.title}</Link>
                                </li>
                            ))}
                        </ul>
                    </nav>
                </div>

                <Closing
                    title={<>Track {ticker.symbol} <span className="ok-accent">free</span> on OpenStock</>}
                    body="Save it to a watchlist, keep the chart open in a tab, and read the filings from one place. OpenStock is not a broker, and nothing here is investment advice."
                    href="/sign-up"
                    label={`Track ${ticker.symbol} free`}
                    figure="$0"
                    meta={`to add ${ticker.symbol} to a watchlist, and to keep using it.`}
                />
            </article>
        </SeoPage>
    );
}

function structuredData({ ticker, origin, url, title, description }: { ticker: UsTicker; origin: string; url: string; title: string; description: string }) {
    return {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'BreadcrumbList',
                itemListElement: [
                    { '@type': 'ListItem', position: 1, name: 'OpenStock', item: `${origin}/` },
                    { '@type': 'ListItem', position: 2, name: 'US stocks', item: `${origin}/s` },
                    { '@type': 'ListItem', position: 3, name: ticker.sector, item: `${origin}/s#${sectorAnchor(ticker.sector)}` },
                    { '@type': 'ListItem', position: 4, name: `${ticker.name} (${ticker.symbol})`, item: url },
                ],
            },
            {
                '@type': 'Corporation',
                name: ticker.name,
                tickerSymbol: ticker.symbol,
                url: ticker.cik ? companyBrowseUrl(ticker.cik) : url,
                ...(ticker.sector ? { industry: ticker.sector } : {}),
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
