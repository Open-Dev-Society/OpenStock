import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import JsonLd from '@/components/seo/JsonLd';
import { Button, TextLink } from '@/components/site/controls';
import { Mark, SectionDivider, SectionHeading } from '@/components/site/frame';
import { PlusIcon } from '@/components/site/icons';
import { LINKS } from '@/components/site/links';
import { Reveal } from '@/components/site/reveal';
import { CellGrid } from '@/components/site-pages/info/cells';
import { GuideCell, GuideClosing, GuideTitle } from '@/components/site-pages/info/guides';
import { findGuide, GUIDES } from '@/lib/seo/comparisons';
import { siteUrl } from '@/lib/seo/site';

// Where a guide points in words to something with an address.
const READ_ON: Record<string, { label: string; href: string }> = {
    'free-tradingview-alternative': { label: 'Read the source on GitHub', href: LINKS.github },
    'self-hosted-stock-tracker': { label: 'Open the Self-hosting section of the README', href: `${LINKS.github}#self-hosting` },
};

type Params = { slug: string };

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
    const more = READ_ON[guide.slug];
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

            <nav aria-label="Breadcrumb" className="os-container os-rule-b">
                <ol className="os-mono flex flex-wrap gap-x-2 px-[var(--cell)] py-3 text-[var(--muted)]">
                    <li><TextLink href="/" tone="ink">OpenStock</TextLink></li>
                    <li className="before:mr-2 before:content-['/']"><TextLink href={LINKS.guides} tone="ink">Guides</TextLink></li>
                    <li aria-current="page" className="max-[767px]:sr-only before:mr-2 before:content-['/']">{guide.title}</li>
                </ol>
            </nav>

            <div className="os-container os-rule-b grid min-[996px]:grid-cols-2">
                <Mark className="-bottom-[7px] -left-1.5" />
                <Mark className="-bottom-[7px] -right-1.5" />
                <h1 className="os-h1 os-rise px-[var(--cell)] pb-4 pt-8 [overflow-wrap:anywhere] min-[996px]:self-center min-[996px]:py-14"><GuideTitle guide={guide} /></h1>
                <div className="os-rise flex flex-col justify-center gap-6 px-[var(--cell)] pb-8 [--delay:90ms] min-[996px]:border-l min-[996px]:border-[var(--line)] min-[996px]:py-14">
                    <p className="os-read">{guide.lede}</p>
                    <div className="flex flex-wrap gap-2">
                        <Button href={LINKS.getStarted}>Get started free</Button>
                        <Button href={LINKS.stocks} variant="secondary">Browse US stocks</Button>
                    </div>
                </div>
            </div>

            <nav aria-label="On this page" className="os-container">
                <ul className="flex flex-wrap gap-2 p-[var(--cell)]">
                    {[...guide.sections.map((section, i) => ({ href: `#${sectionId(i)}`, label: section.heading })), { href: '#questions', label: 'Questions' }].map((item) => (
                        <li key={item.href}>
                            <a href={item.href} className="os-chip !min-h-10 transition-[background-color,scale] duration-[var(--dur-short)] hover:bg-[var(--tint-strong)] active:scale-95 motion-reduce:transition-none">{item.label}</a>
                        </li>
                    ))}
                </ul>
            </nav>

            <section className="os-section" aria-label={guide.title}>
                <SectionDivider index={1} total={3} label={guide.kicker} />
                <div className="os-container">
                    {guide.sections.map((section, i) => (
                        <section key={section.heading} id={sectionId(i)} aria-labelledby={`${sectionId(i)}-h`} className="os-rule-b grid min-[996px]:grid-cols-12">
                            <h2 id={`${sectionId(i)}-h`} className="os-h4 px-[var(--cell)] pt-6 min-[996px]:col-span-4 min-[996px]:py-8">{section.heading}</h2>
                            <Reveal className="flex flex-col gap-4 px-[var(--cell)] pb-6 pt-3 min-[996px]:col-span-8 min-[996px]:border-l min-[996px]:border-[var(--line)] min-[996px]:py-8">
                                {section.paragraphs.map((paragraph) => (
                                    // Env var names are one long word; let them break instead of widening the page on phones
                                    <p key={paragraph} className="os-desc max-w-[640px] !leading-7 [overflow-wrap:anywhere]">{paragraph}</p>
                                ))}
                            </Reveal>
                        </section>
                    ))}
                </div>
            </section>

            <section id="questions" className="os-section" aria-labelledby="questions-h">
                <SectionDivider index={2} total={3} label="Questions" />
                <div className="os-container os-rule-b grid min-[996px]:grid-cols-12">
                    <div className="flex flex-col items-start gap-3 px-[var(--cell)] py-6 min-[996px]:col-span-4">
                        <h2 id="questions-h" className="os-h4">Questions</h2>
                        {more && <TextLink href={more.href} className="os-label">{more.label}</TextLink>}
                        <TextLink href={LINKS.guides} tone="ink" className="os-label">All guides</TextLink>
                    </div>
                    <div className="min-w-0 border-[var(--line)] max-[995px]:border-t min-[996px]:col-span-8 min-[996px]:border-l">
                        {guide.faqs.map((faq) => (
                            <details key={faq.question} className="group border-[var(--line)] [&+details]:border-t">
                                <summary className="os-row-hover flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-[var(--cell)] py-4 font-medium !-outline-offset-2 active:bg-[var(--tint-strong)] [&::-webkit-details-marker]:hidden">
                                    {faq.question}
                                    <PlusIcon className="size-4 shrink-0 text-[var(--accent)] transition-[rotate] duration-[var(--dur-base)] group-open:rotate-45 motion-reduce:transition-none" />
                                </summary>
                                <p className="os-desc max-w-[688px] px-[var(--cell)] pb-6 !leading-7 [overflow-wrap:anywhere]">{faq.answer}</p>
                            </details>
                        ))}
                    </div>
                </div>
            </section>

            <section className="os-section">
                <SectionDivider index={3} total={3} label="Guides" />
                <div className="os-container os-head"><SectionHeading accent="guides." className="pb-2">Other</SectionHeading></div>
                <CellGrid columns="min-[768px]:grid-cols-6">
                    {others.map((other, i) => (
                        <li key={other.slug} className={i < 3 ? 'min-[768px]:col-span-2' : 'min-[768px]:col-span-3'}>
                            <GuideCell guide={other}>
                                <h3 className="os-h4 underline-offset-4 group-hover:underline group-focus-visible:underline">{other.title}</h3>
                            </GuideCell>
                        </li>
                    ))}
                </CellGrid>
            </section>

            <GuideClosing />
        </>
    );
}
