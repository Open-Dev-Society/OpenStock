import type { Metadata } from 'next';
import Link from 'next/link';
import Pair from '@/components/concept/fusion-kit/Pair';
import { Accent, DotFigure } from '@/components/concept/fusion-kit/primitives';
import { concept, Hero, SeoPage } from '@/components/concept/redesign-seo/parts';
import { GUIDES } from '@/lib/seo/comparisons';
import { siteUrl } from '@/lib/seo/site';

// Concept of /compare (app/(marketing)/compare/page.tsx) in the fusion UI: same copy and links; static, noindex.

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
        robots: { index: false, follow: false },
    };
}

export default function GuideIndexConceptPage() {
    return (
        <SeoPage>
            <section className="ok-section pt-10 md:pt-14">
                <div className="ok-wrap">
                    <Pair
                        split={[800, 399]}
                        lean="fwd"
                        fill="right"
                        tone={{ side: 'right', corner: 'tr' }}
                        left={
                            <Hero
                                kicker="Guides"
                                title={<>What OpenStock <Accent>is for.</Accent></>}
                                sub="Short, factual pages for the questions people actually ask. Charts on this site are TradingView widgets. The signed-in app is free to try."
                            />
                        }
                        right={
                            <div className="flex h-full flex-col justify-end gap-4">
                                <DotFigure>{String(GUIDES.length).padStart(2, '0')}</DotFigure>
                                <ul className="flex flex-wrap gap-2" aria-label="Topics">
                                    {[...new Set(GUIDES.map((guide) => guide.kicker))].map((kicker) => (
                                        <li key={kicker} className="ok-pill">{kicker}</li>
                                    ))}
                                </ul>
                            </div>
                        }
                    />
                </div>
            </section>

            <section className="ok-section !pt-0" aria-label="All guides">
                <ul className="ok-wrap grid gap-6 md:grid-cols-2">
                    {GUIDES.map((guide, i) => (
                        <li key={guide.slug} className={`seo-card ok-panel flex flex-col gap-4 ${i % 4 === 1 || i % 4 === 2 ? 'ok-panel-fill' : ''}`}>
                            <div className="relative flex items-center justify-between gap-4">
                                <p className="ok-chip text-[var(--accent)]">{guide.kicker}</p>
                                <p className="ok-chip text-[var(--muted)]">{String(i + 1).padStart(2, '0')}</p>
                            </div>
                            <h2 className="ok-title relative transition-colors duration-150">
                                <Link href={concept(`/compare/${guide.slug}`)} className="seo-stretch">{guide.title}</Link>
                            </h2>
                            <p className="ok-body relative">{guide.description}</p>
                            <p className="ok-chip seo-go relative mt-auto pt-2" aria-hidden="true">Read the guide →</p>
                        </li>
                    ))}
                </ul>
            </section>
        </SeoPage>
    );
}
