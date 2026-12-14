import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import JsonLd from '@/components/seo/JsonLd';
import Pair from '@/components/site/Pair';
import RailSection from '@/components/site/RailSection';
import { Button, Heading, Kicker, Lede, LinkArrow } from '@/components/site/primitives';
import { Closing, Crumbs, Faq } from '@/components/site-pages/stocks/parts';
import { findGuide, GUIDES } from '@/lib/seo/comparisons';
import { siteUrl } from '@/lib/seo/site';
import { findTicker, tickerPath } from '@/lib/seo/tickers';

const EXAMPLES = ['AAPL', 'MSFT', 'NVDA', 'AMZN', 'JPM', 'XOM'];

type Params = { slug: string };

const pad = (n: number) => String(n).padStart(2, '0');
const sectionId = (i: number) => `part-${i + 1}`;

// A handful of guides: built ahead, so a visit or a prefetch is never a function call.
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
    };
}

export default async function GuidePage({ params }: { params: Promise<Params> }) {
    const { slug } = await params;
    const guide = findGuide(slug);
    if (!guide) notFound();

    const origin = siteUrl();
    const url = `${origin}/compare/${guide.slug}`;
    const examples = EXAMPLES.map((symbol) => findTicker(symbol)).filter((ticker) => ticker !== undefined);
    const others = GUIDES.filter((other) => other.slug !== guide.slug);

    return (
        <>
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

            <RailSection line={false} streams className="pt-[24px] pb-[var(--sec-bottom)] md:pt-[32px]">
                <div className="ok-wrap">
                    <Crumbs items={[{ label: 'OpenStock', href: '/' }, { label: 'Guides', href: '/compare' }, { label: guide.title }]} />
                    <Pair
                        className="mt-[24px]"
                        split={[800, 399]}
                        lean="back"
                        fill="right"
                        tone={{ side: 'right', corner: 'bl' }}
                        left={
                            <div>
                                <Kicker live className="mb-[16px]">{guide.kicker}</Kicker>
                                <Heading as="h1" size="h1" className="max-w-[720px] [overflow-wrap:anywhere]">{guide.title}</Heading>
                                <Lede className="mt-[24px] max-w-[620px]">{guide.lede}</Lede>
                                <div className="mt-[32px] flex flex-wrap gap-[16px]">
                                    <Button href="/sign-up" variant="accent">Get started free</Button>
                                    <Button href="/s" variant="dark">Browse US stocks</Button>
                                </div>
                            </div>
                        }
                        right={
                            <nav aria-label="On this page" className="relative flex h-full flex-col">
                                <p className="ok-chip !text-[var(--muted)]">On this page</p>
                                <ol className="mt-[12px] border-t-2 border-[var(--line)]">
                                    {[...guide.sections.map((section, i) => ({ href: `#${sectionId(i)}`, label: section.heading })), { href: '#questions-h', label: 'Questions' }].map((item, i) => (
                                        <li key={item.href} className="border-b border-[var(--hairline-strong)]">
                                            <a href={item.href} className="st-co !mx-0 !justify-start !rounded-none !px-0">
                                                <span className="ok-chip shrink-0 !text-[var(--accent)]">{pad(i + 1)}</span>
                                                <span className="ok-ui !text-[var(--ink)]">{item.label}</span>
                                            </a>
                                        </li>
                                    ))}
                                </ol>
                            </nav>
                        }
                    />
                </div>
            </RailSection>

            <RailSection className="ok-section" aria-label={guide.title}>
                <div className="ok-wrap">
                    {guide.sections.map((section, i) => (
                        <section
                            key={section.heading}
                            id={sectionId(i)}
                            aria-labelledby={`${sectionId(i)}-h`}
                            className={`grid scroll-mt-[96px] gap-[16px] py-[32px] md:py-[40px] lg:grid-cols-[430fr_670fr] lg:gap-[24px] ${i ? 'border-t-2 border-[var(--line)]' : '!pt-0'}`}
                        >
                            <div>
                                <p className="ok-chip !text-[var(--accent)]">{pad(i + 1)}</p>
                                <h2 id={`${sectionId(i)}-h`} className="ok-title mt-[12px] max-w-[400px]">{section.heading}</h2>
                            </div>
                            <div className="flex max-w-[680px] flex-col gap-[16px]">
                                {section.paragraphs.map((paragraph) => (
                                    // Env var names are one long word; let them break instead of widening the page on phones
                                    <p key={paragraph} className="ok-body !text-[17px] !leading-[26px] [overflow-wrap:anywhere]">{paragraph}</p>
                                ))}
                            </div>
                        </section>
                    ))}
                </div>
            </RailSection>

            <Faq id="questions-h" title="Questions" items={guide.faqs.map((faq) => ({ q: faq.question, a: faq.answer }))} />

            {examples.length > 0 && (
                <RailSection className="ok-section" aria-labelledby="lookup-h">
                    <div className="ok-wrap">
                        <Heading id="lookup-h">Look up a company</Heading>
                        <ul className="st-cells mt-[32px] grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
                            {examples.map((ticker) => (
                                <li key={ticker.symbol}>
                                    <Link href={tickerPath(ticker.symbol)} className="st-cell">
                                        <span className="ok-chip !text-[var(--accent)]">{ticker.symbol}</span>
                                        <span className="ok-ui !text-[var(--ink)]">{ticker.name}</span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </RailSection>
            )}

            <RailSection className="ok-section" aria-labelledby="others-h">
                <div className="ok-wrap">
                    <h2 id="others-h" className="ok-chip !text-[var(--muted)]">Other guides</h2>
                    <ul className="mt-[16px] border-t-2 border-[var(--line)]">
                        {others.map((other) => (
                            <li key={other.slug} className="border-b-2 border-[var(--line)]">
                                <Link href={`/compare/${other.slug}`} className="st-row-link group flex min-h-[56px] items-center justify-between gap-[16px] py-[12px]">
                                    <span className="font-[family-name:var(--font-display)] text-[24px] uppercase leading-[26px] text-[var(--ink)] transition-colors duration-150 group-hover:text-[var(--accent)] md:text-[28px] md:leading-[30px]">
                                        {other.title}
                                    </span>
                                    <span className="ok-chip st-go shrink-0 !text-[var(--muted)] group-hover:!text-[var(--accent)]" aria-hidden="true">{other.kicker} <LinkArrow /></span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            </RailSection>

            <Closing
                title={<>Use OpenStock <span className="ok-accent">free</span></>}
                body="Charts, a watchlist and the US filing pages are free. OpenStock is not a broker and this is not investment advice."
                href="/sign-up"
                label="Create a free account"
                figure="$0"
                meta="to start, and to keep using. Sign up with an email."
            />
        </>
    );
}
