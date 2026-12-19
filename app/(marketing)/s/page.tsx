import type { Metadata } from 'next';
import Link from 'next/link';
import JsonLd from '@/components/seo/JsonLd';
import PageTop from '@/components/site/legacy/PageTop';
import RailSection from '@/components/site/legacy/RailSection';
import { Accent, Button, DotFigure, LinkArrow, Panel } from '@/components/site/legacy/primitives';
import '@/components/site-pages/stocks/stocks.css';
import { siteUrl } from '@/lib/seo/site';
import { sectorAnchor, tickerPath, tickersBySector, US_TICKERS } from '@/lib/seo/tickers';

const title = 'US stock charts and SEC filings | OpenStock';
const description = `Public pages for ${US_TICKERS.length} S&P 500 and Nasdaq-100 companies: a TradingView chart and links to recent SEC EDGAR filings. No account required.`;

const inIndex = (id: 'SP500' | 'NDX100') => US_TICKERS.filter((ticker) => ticker.indexes.includes(id)).length;

export function generateMetadata(): Metadata {
    const url = `${siteUrl()}/s`;
    return {
        title,
        description,
        alternates: { canonical: url },
        openGraph: { title, description, url, siteName: 'OpenStock', type: 'website' },
        twitter: { card: 'summary', title, description },
    };
}

export default function StockDirectoryPage() {
    const groups = tickersBySector();
    const origin = siteUrl();

    return (
        <>
            <PageTop
                kicker="US stocks"
                title={<>Charts and filings, <span className="whitespace-nowrap"><Accent>no account.</Accent></span></>}
                lede={`${US_TICKERS.length} companies from the S&P 500 and the Nasdaq-100. Each page is a TradingView chart plus the latest annual and quarterly report on SEC EDGAR. The signed-in app is where watchlists and alerts live.`}
            >
                <Button href="/sign-up" variant="accent">Track them free</Button>
                <Button href="/compare" variant="outline">Read the guides</Button>
            </PageTop>

            <RailSection className="ok-section" aria-label="Sectors">
                <div className="ok-wrap grid gap-[24px] lg:grid-cols-[300px_minmax(0,1fr)]">
                    <Panel fill className="flex flex-col justify-between gap-[24px]">
                        <div>
                            <DotFigure>{US_TICKERS.length}</DotFigure>
                            <p className="ok-meta mt-[8px]">public company pages, free to read</p>
                        </div>
                        <dl>
                            {[
                                ['S&P 500', inIndex('SP500')],
                                ['Nasdaq-100', inIndex('NDX100')],
                                ['Sectors', groups.length],
                            ].map(([label, count]) => (
                                <div key={label} className="flex items-baseline justify-between gap-[16px] border-t border-[var(--hairline-strong)] py-[10px]">
                                    <dt className="ok-chip">{label}</dt>
                                    <dd className="st-num text-[15px] text-[var(--ink)]">{count}</dd>
                                </div>
                            ))}
                        </dl>
                    </Panel>
                    <nav aria-label="Jump to a sector">
                        <ul className="st-cells grid-cols-2 sm:grid-cols-3">
                            {groups.map(({ sector, tickers }) => (
                                <li key={sector}>
                                    <a href={`#${sectorAnchor(sector)}`} className="st-cell">
                                        <span className="text-[16px] font-semibold leading-[22px] text-[var(--ink)] [overflow-wrap:anywhere]">{sector}</span>
                                        <span className="ok-meta">{tickers.length} companies</span>
                                    </a>
                                </li>
                            ))}
                            <li className="!bg-[var(--accent)]">
                                <Link href="/sign-up" className="st-cell !bg-[var(--accent)] text-[var(--accent-ink)] hover:!bg-[var(--accent-hover)]">
                                    <span className="flex items-center justify-between gap-[8px] text-[16px] font-semibold leading-[22px]">
                                        Watchlists and alerts <LinkArrow className="size-[18px]" />
                                    </span>
                                    <span className="text-[14px] leading-[20px] opacity-80">Free account</span>
                                </Link>
                            </li>
                        </ul>
                    </nav>
                </div>
            </RailSection>

            <RailSection className="ok-section" aria-label="Companies by sector">
                <div className="ok-wrap flex flex-col gap-[24px]">
                    {groups.map(({ sector, tickers }) => (
                        <section key={sector} id={sectorAnchor(sector)} aria-labelledby={`${sectorAnchor(sector)}-h`} className="ok-panel scroll-mt-[96px]">
                            <div className="flex flex-wrap items-end justify-between gap-x-[24px] gap-y-[8px] border-b border-[var(--hairline-strong)] pb-[16px]">
                                <h2 id={`${sectorAnchor(sector)}-h`} className="ok-title">{sector}</h2>
                                <p className="ok-chip">{tickers.length} companies</p>
                            </div>
                            <ul className="mt-[12px] grid gap-x-[32px] sm:grid-cols-2 lg:grid-cols-3">
                                {tickers.map((ticker) => (
                                    <li key={ticker.symbol} className="border-b border-[var(--hairline)]">
                                        {/* No prefetch: 518 links in view as you scroll would each fetch a page */}
                                        <Link href={tickerPath(ticker.symbol)} prefetch={false} className="st-co">
                                            <span className="ok-ui truncate">{ticker.name}</span>
                                            <span className="st-sym shrink-0">{ticker.symbol}</span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    ))}
                </div>
            </RailSection>

            <JsonLd data={{
                '@context': 'https://schema.org',
                '@type': 'CollectionPage',
                name: title,
                description,
                url: `${origin}/s`,
                isPartOf: { '@type': 'WebSite', name: 'OpenStock', url: origin },
            }} />
        </>
    );
}
