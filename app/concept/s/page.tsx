import type { Metadata } from 'next';
import Link from 'next/link';
import JsonLd from '@/components/seo/JsonLd';
import Pair from '@/components/concept/fusion-kit/Pair';
import { Accent, DotFigure } from '@/components/concept/fusion-kit/primitives';
import { concept, Hero, LinkButton, SeoPage } from '@/components/concept/redesign-seo/parts';
import { siteUrl } from '@/lib/seo/site';
import { sectorAnchor, tickerPath, tickersBySector, US_TICKERS } from '@/lib/seo/tickers';

// Concept of /s (app/(marketing)/s/page.tsx) in the fusion UI: same copy, links and structured data; static, noindex.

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
        robots: { index: false, follow: false },
    };
}

export default function StockDirectoryConceptPage() {
    const groups = tickersBySector();
    const origin = siteUrl();
    const pad = (n: number) => String(n).padStart(2, '0');

    return (
        <SeoPage>
            <section className="ok-section pt-10 md:pt-14">
                <div className="ok-wrap">
                    <Pair
                        split={[760, 439]}
                        lean="fwd"
                        fill="right"
                        tone={{ side: 'right', corner: 'tr' }}
                        left={
                            <Hero
                                kicker="US stocks"
                                title={<>Charts and filings, <span className="whitespace-nowrap"><Accent>no account.</Accent></span></>}
                                sub={`${US_TICKERS.length} companies from the S&P 500 and the Nasdaq-100. Each page is a TradingView chart plus the latest annual and quarterly report on SEC EDGAR. The signed-in app is where watchlists and alerts live.`}
                            >
                                <LinkButton href="/sign-up" variant="dark">Track them free →</LinkButton>
                                <LinkButton href={concept('/compare')}>Read the guides</LinkButton>
                            </Hero>
                        }
                        right={
                            <div className="flex h-full flex-col justify-end gap-6 lg:pt-24">
                                <div>
                                    <DotFigure>{US_TICKERS.length}</DotFigure>
                                    <p className="ok-meta mt-2">public company pages, free to read</p>
                                </div>
                                <dl className="border-t-2 border-black">
                                    {[
                                        ['S&P 500', inIndex('SP500')],
                                        ['Nasdaq-100', inIndex('NDX100')],
                                        ['Sectors', groups.length],
                                    ].map(([label, count]) => (
                                        <div key={label} className="flex items-baseline justify-between gap-4 border-b border-black/15 py-2.5">
                                            <dt className="ok-chip">{label}</dt>
                                            <dd className="ok-ui po-num">{count}</dd>
                                        </div>
                                    ))}
                                </dl>
                            </div>
                        }
                    />
                </div>
            </section>

            <section className="ok-section !pt-0">
                <div className="ok-wrap">
                    <nav aria-label="Sectors">
                        <ul className="seo-cells grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
                            {groups.map(({ sector, tickers }, i) => (
                                <li key={sector}>
                                    <a href={`#${sectorAnchor(sector)}`} className="seo-cell">
                                        <span className="ok-chip text-[var(--muted)]">{pad(i + 1)}</span>
                                        <span>
                                            <span className="block font-[family-name:var(--font-display)] text-[22px] leading-[22px] text-black uppercase">{sector}</span>
                                            <span className="ok-meta mt-1 block po-num">{tickers.length} companies</span>
                                        </span>
                                    </a>
                                </li>
                            ))}
                            <li className="!bg-black">
                                <Link href="/sign-up" className="seo-cell !bg-black text-white hover:!bg-[#1a1a1a]">
                                    <span className="ok-chip text-white/60">Free account</span>
                                    <span className="block font-[family-name:var(--font-display)] text-[22px] leading-[22px] uppercase">Watchlists and alerts →</span>
                                </Link>
                            </li>
                        </ul>
                    </nav>
                </div>
            </section>

            <section className="ok-section !pt-0" aria-label="Companies by sector">
                <div className="ok-wrap flex flex-col gap-6">
                {groups.map(({ sector, tickers }, i) => (
                    <section key={sector} id={sectorAnchor(sector)} aria-labelledby={`${sectorAnchor(sector)}-h`} className="ok-panel scroll-mt-24">
                        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-b-2 border-black pb-4">
                            <h2 id={`${sectorAnchor(sector)}-h`} className="ok-title">{sector}</h2>
                            <p className="ok-chip text-[var(--muted)]">Sector {pad(i + 1)} · {tickers.length} companies</p>
                        </div>
                        <ul className="mt-3 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
                            {tickers.map((ticker) => (
                                <li key={ticker.symbol} className="border-b border-black/10">
                                    {/* No prefetch: 518 links in view as you scroll would each fetch a page */}
                                    <Link href={concept(tickerPath(ticker.symbol))} prefetch={false} className="seo-co">
                                        <span className="ok-ui truncate">{ticker.name}</span>
                                        <span className="ok-chip shrink-0 text-[var(--muted)]">{ticker.symbol}</span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </section>
                ))}
                </div>
            </section>

            <JsonLd data={{
                '@context': 'https://schema.org',
                '@type': 'CollectionPage',
                name: title,
                description,
                url: `${origin}/s`,
                isPartOf: { '@type': 'WebSite', name: 'OpenStock', url: origin },
            }} />
        </SeoPage>
    );
}
