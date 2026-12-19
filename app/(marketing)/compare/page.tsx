import type { Metadata } from 'next';
import Link from 'next/link';
import PageTop from '@/components/site/legacy/PageTop';
import RailSection from '@/components/site/legacy/RailSection';
import { Accent, LinkArrow } from '@/components/site/legacy/primitives';
import '@/components/site-pages/stocks/stocks.css';
import { GUIDES } from '@/lib/seo/comparisons';
import { siteUrl } from '@/lib/seo/site';

const title = 'Guides | OpenStock';
const description = 'What OpenStock is and is not: an open-source stock tracker with TradingView charts, a watchlist, email alerts, and self-hosting. Honest comparisons, no account required.';

export function generateMetadata(): Metadata {
    const url = `${siteUrl()}/compare`;
    return {
        title,
        description,
        alternates: { canonical: url },
        openGraph: { title, description, url, siteName: 'OpenStock', type: 'website' },
        twitter: { card: 'summary', title, description },
    };
}

export default function GuideIndexPage() {
    return (
        <>
            <PageTop
                kicker="Guides"
                title={<>What OpenStock <Accent>is for.</Accent></>}
                lede="Short, factual pages for the questions people actually ask. Charts on this site are TradingView widgets. The signed-in app is free to try."
            />

            <RailSection className="ok-section" aria-label="All guides">
                <ul className="ok-wrap grid gap-[24px] md:grid-cols-2">
                    {GUIDES.map((guide) => (
                        <li key={guide.slug} className="st-card ok-panel flex flex-col gap-[12px]">
                            <p className="ok-chip !text-[var(--accent)]">{guide.kicker}</p>
                            <h2 className="ok-title">
                                <Link href={`/compare/${guide.slug}`} className="st-stretch">{guide.title}</Link>
                            </h2>
                            <p className="ok-body">{guide.description}</p>
                            <p className="ok-chip st-go mt-auto pt-[8px] !text-[var(--ink)]" aria-hidden="true">Read the guide <LinkArrow /></p>
                        </li>
                    ))}
                </ul>
            </RailSection>
        </>
    );
}
