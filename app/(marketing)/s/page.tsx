import type { Metadata } from 'next';
import JsonLd from '@/components/seo/JsonLd';
import { Button, TextLink } from '@/components/site/controls';
import { Mark, SectionDivider } from '@/components/site/frame';
import { LINKS } from '@/components/site/links';
import { PageHead } from '@/components/site/page-head';
import type { Row, Sector } from '@/components/site-pages/stocks/CompanyTables';
import { Finder } from '@/components/site-pages/stocks/Finder';
import '@/components/site-pages/stocks/stock-pages.css';
import logos from '@/data/company-logos.json';
import { siteUrl } from '@/lib/seo/site';
import { indexLabel, sectorAnchor, tickersBySector, US_TICKERS, type UsTicker } from '@/lib/seo/tickers';

const title = 'US stocks: every S&P 500 and Nasdaq-100 company | OpenStock';
const description = `Find any of ${US_TICKERS.length} S&P 500 and Nasdaq-100 companies by name, ticker, industry or sector. Each page has the basics; a free account opens the chart, news, financials and filings.`;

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

const LOGOS: Record<string, { file: string; plate: string } | undefined> = logos;

const row = ({ symbol, name, subIndustry, exchange, indexes }: UsTicker): Row => {
    const index = indexes.map(indexLabel).join(', ');
    const logo = LOGOS[symbol];
    if (!logo) return [symbol, name, subIndustry, exchange, index];
    return logo.plate === 'light' ? [symbol, name, subIndustry, exchange, index, logo.file, 1] : [symbol, name, subIndustry, exchange, index, logo.file];
};

export default function StockDirectoryPage() {
    const sectors: Sector[] = tickersBySector().map(({ sector, tickers }) => ({
        sector,
        anchor: sectorAnchor(sector),
        rows: [...tickers].sort((a, b) => a.name.localeCompare(b.name)).map(row),
    }));
    const origin = siteUrl();

    return (
        <>
            <PageHead
                title="Find a"
                accent="company."
                lead={<><b>Every S&amp;P 500 and <span className="whitespace-nowrap">Nasdaq-100</span> company is here.</b> Open one for the basics. A free account opens its chart, news and filings.</>}
            />

            <section className="os-section -mt-px">
                <SectionDivider index={1} total={2} label="Companies" />
                <Finder sectors={sectors} total={US_TICKERS.length} />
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
