import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import JsonLd from '@/components/seo/JsonLd';
import Pair from '@/components/concept/fusion-kit/Pair';
import { Closing, concept, Crumbs, Faq, Hero, LinkButton, SeoPage } from '@/components/concept/redesign-seo/parts';
import { findGuide, GUIDES } from '@/lib/seo/comparisons';
import { siteUrl } from '@/lib/seo/site';
import { findTicker, tickerPath } from '@/lib/seo/tickers';

// Concept of /compare/[slug] (app/(marketing)/compare/[slug]/page.tsx) in the fusion UI: same copy, links and structured
// data, noindex. Built ahead like the real guides, so a visit is never a function call.

const EXAMPLES = ['AAPL', 'MSFT', 'NVDA', 'AMZN', 'JPM', 'XOM'];

type Params = { slug: string };

export function generateStaticParams(): Params[] {
    return GUIDES.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
    const { slug } = await params;
    const guide = findGuide(slug);
    if (!guide) return { title: 'Guide not found | OpenStock', robots: { index: false, follow: false } };

    const title = `${guide.title} | OpenStock`;
    const url = `${siteUrl()}/compare/${guide.slug}`;
    return {
        title,
        description: guide.description,
        alternates: { canonical: url },
        openGraph: { title, description: guide.description, url, siteName: 'OpenStock', type: 'article' },
        twitter: { card: 'summary', title, description: guide.description },
        robots: { index: false, follow: false },
    };
}

const pad = (n: number) => String(n).padStart(2, '0');

export default async function GuideConceptPage({ params }: { params: Promise<Params> }) {
    const { slug } = await params;
    const guide = findGuide(slug);
    if (!guide) notFound();

    const origin = siteUrl();
    const url = `${origin}/compare/${guide.slug}`;
    const examples = EXAMPLES.map((symbol) => findTicker(symbol)).filter((ticker) => ticker !== undefined);
    const others = GUIDES.filter((other) => other.slug !== guide.slug);
    const sectionId = (i: number) => `part-${i + 1}`;

    return (
        <SeoPage>
            <JsonLd data={{
                '@context': 'https://schema.org',
                '@graph': [
                    {
                        '@type': 'BreadcrumbList',
                        itemListElement: [
                            { '@type': 'ListItem', position: 1, name: 'OpenStock', item: `${origin}/` },
                            { '@type': 'ListItem', position: 2, name: 'Guides', item: `${origin}/compare` },
                            { '@type': 'ListItem', position: 3, name: guide.title, item: url },
                        ],
                    },
                    {
                        '@type': 'FAQPage',
                        mainEntity: guide.faqs.map((faq) => ({
                            '@type': 'Question',
                            name: faq.question,
                            acceptedAnswer: { '@type': 'Answer', text: faq.answer },
                        })),
                    },
                    {
                        '@type': 'Article',
                        headline: guide.title,
                        description: guide.description,
                        url,
                        author: { '@type': 'Organization', name: 'Open Dev Society', url: 'https://github.com/Open-Dev-Society' },
                        publisher: { '@type': 'Organization', name: 'OpenStock', url: origin },
                    },
                ],
            }} />

            <section className="ok-section pt-8 md:pt-10">
                <div className="ok-wrap">
                    <Crumbs items={[{ label: 'OpenStock', href: '/' }, { label: 'Guides', href: concept('/compare') }, { label: guide.title }]} />
                    <Pair
                        className="mt-6"
                        split={[800, 399]}
                        lean="back"
                        fill="right"
                        tone={{ side: 'right', corner: 'bl' }}
                        left={
                            <Hero kicker={guide.kicker} title={guide.title} sub={guide.lede}>
                                <LinkButton href="/sign-up" variant="dark">Get started free →</LinkButton>
                                <LinkButton href={concept('/s')}>Browse US stocks</LinkButton>
                            </Hero>
                        }
                        right={
                            <nav aria-label="On this page" className="relative flex h-full flex-col">
                                <p className="ok-chip text-[var(--muted)]">On this page</p>
                                <ol className="mt-3 border-t-2 border-black">
                                    {guide.sections.map((section, i) => (
                                        <li key={section.heading} className="border-b border-black/15">
                                            <a href={`#${sectionId(i)}`} className="seo-co !mx-0 !rounded-none !px-0 !justify-start">
                                                <span className="ok-chip shrink-0 text-[var(--accent)]">{pad(i + 1)}</span>
                                                <span className="ok-ui">{section.heading}</span>
                                            </a>
                                        </li>
                                    ))}
                                    <li>
                                        <a href="#questions-h" className="seo-co !mx-0 !rounded-none !px-0 !justify-start">
                                            <span className="ok-chip shrink-0 text-[var(--accent)]">{pad(guide.sections.length + 1)}</span>
                                            <span className="ok-ui">Questions</span>
                                        </a>
                                    </li>
                                </ol>
                            </nav>
                        }
                    />
                </div>
            </section>

            <section className="ok-section" aria-label={guide.title}>
                <div className="ok-wrap">
                    {guide.sections.map((section, i) => (
                        <section
                            key={section.heading}
                            id={sectionId(i)}
                            aria-labelledby={`${sectionId(i)}-h`}
                            className="grid scroll-mt-24 gap-4 border-t-2 border-black py-8 md:py-10 lg:grid-cols-[430fr_670fr] lg:gap-6"
                        >
                            <div>
                                <p className="ok-chip text-[var(--accent)]">{pad(i + 1)}</p>
                                <h2 id={`${sectionId(i)}-h`} className="ok-title mt-3 max-w-[400px]">{section.heading}</h2>
                            </div>
                            <div className="flex max-w-[680px] flex-col gap-4">
                                {section.paragraphs.map((paragraph) => (
                                    // Env var names are one long word; let them break instead of widening the page on phones
                                    <p key={paragraph} className="ok-body text-[17px] leading-[26px] [overflow-wrap:anywhere]">{paragraph}</p>
                                ))}
                            </div>
                        </section>
                    ))}
                </div>
            </section>

            <Faq id="questions-h" title="Questions" items={guide.faqs.map((faq) => ({ q: faq.question, a: faq.answer }))} />

            {examples.length > 0 && (
                <section className="ok-section" aria-labelledby="lookup-h">
                    <div className="ok-wrap">
                        <h2 id="lookup-h" className="ok-h2">Look up a company</h2>
                        <ul className="seo-cells mt-8 grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
                            {examples.map((ticker) => (
                                <li key={ticker.symbol}>
                                    <Link href={concept(tickerPath(ticker.symbol))} className="seo-cell">
                                        <span className="ok-chip text-[var(--accent)]">{ticker.symbol}</span>
                                        <span className="ok-ui">{ticker.name}</span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>
            )}

            <section className="ok-section" aria-labelledby="others-h">
                <div className="ok-wrap">
                    <h2 id="others-h" className="ok-chip text-[var(--muted)]">Other guides</h2>
                    <ul className="mt-4 border-t-2 border-black">
                        {others.map((other) => (
                            <li key={other.slug} className="border-b-2 border-black">
                                <Link href={concept(`/compare/${other.slug}`)} className="group flex min-h-14 items-center justify-between gap-4 py-3 transition-colors duration-150 hover:text-[var(--accent)]">
                                    <span className="font-[family-name:var(--font-display)] text-[24px] leading-[26px] text-black transition-colors duration-150 group-hover:text-[var(--accent)] md:text-[28px] md:leading-[30px]">
                                        {other.title}
                                    </span>
                                    <span className="ok-chip seo-go shrink-0 group-hover:translate-x-1 group-hover:text-[var(--accent)]" aria-hidden="true">{other.kicker} →</span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            <Closing
                title={<>Use OpenStock <span className="ok-accent">free</span></>}
                body="Charts, a watchlist and the US filing pages are free. OpenStock is not a broker and this is not investment advice."
                href="/sign-up"
                label="Create a free account"
                figure="$0"
                meta="to start, and to keep using. Sign up with an email."
            />
        </SeoPage>
    );
}
