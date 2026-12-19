import type { Metadata } from 'next';
import Link from 'next/link';
import JsonLd from '@/components/seo/JsonLd';
import { Button, TextLink } from '@/components/site/controls';
import { Mark, SectionDivider } from '@/components/site/frame';
import { LINKS } from '@/components/site/links';
import { PageHead } from '@/components/site/page-head';
import { searchText } from '@/components/site-pages/stocks/find';
import { Finder, RowStar } from '@/components/site-pages/stocks/Finder';
import '@/components/site-pages/stocks/stock-pages.css';
import CompanyLogo from '@/components/stocks/CompanyLogo';
import { siteUrl } from '@/lib/seo/site';
import { indexLabel, sectorAnchor, tickerPath, tickersBySector, US_TICKERS, type UsTicker } from '@/lib/seo/tickers';

const title = 'US stock charts and SEC filings | OpenStock';
const description = `Public pages for ${US_TICKERS.length} S&P 500 and Nasdaq-100 companies: a TradingView chart and links to recent SEC EDGAR filings. No account required.`;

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

function Row({ ticker }: { ticker: UsTicker }) {
    return (
        <tr className="sk-row" data-find={searchText(ticker)} data-symbol={ticker.symbol} data-name={ticker.name}>
            <th scope="row" className="sk-name">
                <div className="sk-co" data-fly>
                    <CompanyLogo ticker={ticker.symbol} name={ticker.name} size={32} />
                    <div className="min-w-0">
                        {/* No prefetch: 518 links in view as you scroll would each fetch a page */}
                        <Link href={tickerPath(ticker.symbol)} prefetch={false}>{ticker.name}</Link>
                        <span className="sk-under os-mono block text-[var(--muted)]">{ticker.symbol} · {ticker.exchange}</span>
                    </div>
                </div>
            </th>
            <td className="sk-ticker os-mono !text-[var(--ink)]">{ticker.symbol}</td>
            <td className="sk-industry">{ticker.subIndustry}</td>
            <td className="sk-exchange">{ticker.exchange}</td>
            <td className="sk-index">{ticker.indexes.map(indexLabel).join(', ')}</td>
            <td className="sk-star"><RowStar symbol={ticker.symbol} name={ticker.name} /></td>
        </tr>
    );
}

export default function StockDirectoryPage() {
    const groups = tickersBySector();
    const origin = siteUrl();

    return (
        <>
            <PageHead
                title="Find a"
                accent="company."
                lead={<><b>Every S&amp;P 500 and <span className="whitespace-nowrap">Nasdaq-100</span> company has a page.</b> A TradingView chart and the latest SEC filings. No account required.</>}
            />

            <section className="os-section -mt-px">
                <SectionDivider index={1} total={2} label="Companies" />
                <Finder sectors={groups.map(({ sector }) => sector)} total={US_TICKERS.length}>
                    <div className="os-container os-rule-b">
                        <Mark className="-bottom-[7px] -left-1.5" />
                        <Mark className="-bottom-[7px] -right-1.5" />
                        {groups.map(({ sector, tickers }) => (
                            <table key={sector} id={sectorAnchor(sector)} data-sector={sector} className="sk-table">
                                <colgroup>
                                    <col />
                                    <col className="sk-ticker" />
                                    <col className="sk-industry" />
                                    <col className="sk-exchange" />
                                    <col className="sk-index" />
                                    <col className="sk-star" />
                                </colgroup>
                                <thead>
                                    <tr>
                                        <th scope="col">
                                            <h2>{sector} <span className="os-mono">{tickers.length}<span className="sr-only"> companies</span></span></h2>
                                        </th>
                                        <th scope="col" className="sk-ticker">Ticker</th>
                                        <th scope="col" className="sk-industry">Industry</th>
                                        <th scope="col" className="sk-exchange">Exchange</th>
                                        <th scope="col" className="sk-index">Index</th>
                                        <th scope="col" className="sk-star"><span className="sr-only">Your list</span></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {[...tickers].sort((a, b) => a.name.localeCompare(b.name)).map((ticker) => <Row key={ticker.symbol} ticker={ticker} />)}
                                </tbody>
                            </table>
                        ))}
                    </div>
                </Finder>
            </section>

            <section className="os-section">
                <SectionDivider index={2} total={2} label="Beyond this list" />
                <div className="os-container os-rule-b grid min-[996px]:grid-cols-12">
                    <Mark className="-bottom-[7px] -left-1.5" />
                    <Mark className="-bottom-[7px] -right-1.5" />
                    <div className="os-cell flex flex-col items-start gap-6 !py-8 min-[996px]:col-span-7">
                        <p className="os-read max-w-[560px]">
                            <b>The app searches further.</b> Sign in, press ⌘K and type a name or a ticker. Watchlists and alerts live there too.
                        </p>
                        <Button href={LINKS.getStarted}>Get started free</Button>
                    </div>
                    <div className="os-cell flex flex-col items-start gap-6 !py-8 max-[995px]:border-t max-[995px]:border-[var(--line)] min-[996px]:col-span-5 min-[996px]:border-l min-[996px]:border-[var(--line)]">
                        <p className="os-read"><b>Choosing a tracker?</b> The guides compare OpenStock with the tools you may use now.</p>
                        <TextLink href={LINKS.guides} className="mt-auto">Read the guides</TextLink>
                    </div>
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
        </>
    );
}
