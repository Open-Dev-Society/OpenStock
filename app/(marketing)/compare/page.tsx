import type { Metadata } from 'next';
import { Button } from '@/components/site/controls';
import { LINKS } from '@/components/site/links';
import { PageHead } from '@/components/site/page-head';
import { CellGrid } from '@/components/site-pages/info/cells';
import { GuideCell, GuideClosing } from '@/components/site-pages/info/guides';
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
            <PageHead
                title="What OpenStock is"
                accent="for."
                lead={<><b>Short, factual pages for the questions people actually ask.</b> Charts on this site are TradingView widgets. The signed-in app is free to try.</>}
            >
                <Button href={LINKS.getStarted}>Get started free</Button>
                <Button href={LINKS.stocks} variant="secondary">Browse US stocks</Button>
            </PageHead>

            <CellGrid label="All guides" flush columns="min-[640px]:grid-cols-2 min-[996px]:grid-cols-3" className="mb-[var(--space-section-phone)] min-[996px]:mb-[var(--space-section)]">
                {GUIDES.map((guide) => (
                    <li key={guide.slug}>
                        <GuideCell guide={guide}>
                            <h2 className="os-h4 underline-offset-4 group-hover:underline group-focus-visible:underline">{guide.title}</h2>
                            <span className="os-desc">{guide.description}</span>
                        </GuideCell>
                    </li>
                ))}
            </CellGrid>

            <GuideClosing />
        </>
    );
}
