import type { Metadata } from 'next';
import Link from 'next/link';
import JsonLd from '@/components/seo/JsonLd';
import PageTop from '@/components/site/PageTop';
import RailSection from '@/components/site/RailSection';
import { Accent, Button, DotFigure, LinkArrow } from '@/components/site/primitives';
import '@/components/site-pages/stocks/stocks.css';
import { siteUrl } from '@/lib/seo/site';
import { sectorAnchor, tickerPath, tickersBySector, US_TICKERS } from '@/lib/seo/tickers';

const title = 'US stock charts and SEC filings | OpenStock';
const description = `Public pages for ${US_TICKERS.length} S&P 500 and Nasdaq-100 companies: a TradingView chart, the price and key numbers, and links to recent SEC EDGAR filings. No account required.`;

const inIndex = (id: 'SP500' | 'NDX100') => US_TICKERS.filter((ticker) => ticker.indexes.includes(id)).length;
const pad = (n: number) => String(n).padStart(2, '0');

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
                lede={`${US_TICKERS.length} companies from the S&P 500 and the Nasdaq-100. Each page is a TradingView chart with the price, ranges and volume, plus the latest annual and quarterly report on SEC EDGAR. The signed-in app is where watchlists and alerts live.`}
                streams
            >
                <Button href="/sign-up" variant="accent">Track them free</Button>
                <Button href="/compare" variant="dark">Read the guides</Button>
            </PageTop>

            <RailSection className="ok-section" aria-label="Sectors">
                <div className="ok-wrap grid gap-[24px] lg:grid-cols-[300px_minmax(0,1fr)]">
                    <div className="ok-panel ok-panel-fill flex flex-col justify-between gap-[24px]">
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
                    </div>
                    <nav aria-label="Jump to a sector">
                        <ul className="st-cells grid-cols-2 sm:grid-cols-3">
                            {groups.map(({ sector, tickers }, i) => (
                                <li key={sector}>
                                    <a href={`#${sectorAnchor(sector)}`} className="st-cell">
                                        <span className="ok-chip !text-[var(--muted)]">{pad(i + 1)}</span>
                                        <span>
                                            <span className="block font-[family-name:var(--font-display)] text-[22px] uppercase leading-[22px] text-[var(--ink)] [overflow-wrap:anywhere]">{sector}</span>
                                            <span className="ok-meta st-num mt-[4px] block">{tickers.length} companies</span>
                                        </span>
                                    </a>
                                </li>
                            ))}
                            <li className="!bg-[var(--accent)]">
                                <Link href="/sign-up" className="st-cell !bg-[var(--accent)] text-[var(--accent-ink)] hover:!bg-[var(--accent-hover)]">
                                    <span className="ok-chip !text-[var(--accent-ink)]">Free account</span>
                                    <span className="flex items-end justify-between gap-[8px] font-[family-name:var(--font-display)] text-[22px] uppercase leading-[22px]">
                                        Watchlists and alerts <LinkArrow className="size-[18px]" />
                                    </span>
                                </Link>
                            </li>
                        </ul>
                    </nav>
                </div>
            </RailSection>

            <RailSection className="ok-section" aria-label="Companies by sector">
                <div className="ok-wrap flex flex-col gap-[24px]">
                    {groups.map(({ sector, tickers }, i) => (
                        <section key={sector} id={sectorAnchor(sector)} aria-labelledby={`${sectorAnchor(sector)}-h`} className="ok-panel scroll-mt-[96px]">
                            <div className="flex flex-wrap items-end justify-between gap-x-[24px] gap-y-[8px] border-b-2 border-[var(--line)] pb-[16px]">
                                <h2 id={`${sectorAnchor(sector)}-h`} className="ok-title">{sector}</h2>
                                <p className="ok-chip !text-[var(--muted)]">Sector {pad(i + 1)} · {tickers.length} companies</p>
                            </div>
                            <ul className="mt-[12px] grid gap-x-[32px] sm:grid-cols-2 lg:grid-cols-3">
                                {tickers.map((ticker) => (
                                    <li key={ticker.symbol} className="border-b border-[var(--hairline)]">
                                        {/* No prefetch: 518 links in view as you scroll would each fetch a page */}
                                        <Link href={tickerPath(ticker.symbol)} prefetch={false} className="st-co">
                                            <span className="ok-ui truncate">{ticker.name}</span>
                                            <span className="ok-chip shrink-0">{ticker.symbol}</span>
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
