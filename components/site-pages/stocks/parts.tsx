import type { ReactNode } from 'react';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import RailSection from '@/components/site/RailSection';
import { Button, DotFigure, Halftone, Heading, Lede, Panel } from '@/components/site/primitives';
import './stocks.css';

// Pieces shared by the public stock and guide pages, on the site kit. All server-rendered.

/** A breadcrumb trail in mono chips. The last item is the current page. */
export function Crumbs({ items }: { items: { label: string; href?: string }[] }) {
    return (
        <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-x-[8px] gap-y-[4px]">
                {items.map((item, i) => (
                    <li key={`${i}-${item.label}`} className="ok-chip flex min-h-[32px] items-center gap-[8px] !text-[var(--muted)]">
                        {i > 0 && <span aria-hidden="true">/</span>}
                        {item.href ? (
                            <Link href={item.href} className="transition-colors duration-150 hover:text-[var(--accent)]">{item.label}</Link>
                        ) : (
                            <span className="text-[var(--ink)]" aria-current="page">{item.label}</span>
                        )}
                    </li>
                ))}
            </ol>
        </nav>
    );
}

/** Questions as bordered disclosure rows, under a heading on the left. */
export function Faq({ id, title, lede, items }: { id: string; title: ReactNode; lede?: ReactNode; items: { q: string; a: ReactNode }[] }) {
    return (
        <RailSection className="ok-section" aria-labelledby={id}>
            <div className="ok-wrap grid gap-[32px] lg:grid-cols-[430fr_670fr] lg:gap-[24px]">
                <div>
                    <Heading id={id} className="scroll-mt-[96px]">{title}</Heading>
                    {lede && <Lede className="mt-[24px] max-w-[400px]">{lede}</Lede>}
                </div>
                <ul className="flex flex-col gap-[12px]">
                    {items.map((item) => (
                        <li key={item.q}>
                            <details className="ok-faq border-2 border-[var(--line)] bg-[var(--bg)]">
                                <summary className="flex min-h-[56px] items-center justify-between gap-[16px] px-[20px] py-[16px] sm:px-[24px]">
                                    <span className="font-[family-name:var(--font-display)] text-[24px] uppercase leading-[26px] text-[var(--ink)]">{item.q}</span>
                                    <Plus className="ok-plus size-[24px] shrink-0 text-[var(--accent)]" aria-hidden />
                                </summary>
                                <p className="ok-body px-[20px] pb-[20px] sm:px-[24px] [overflow-wrap:anywhere]">{item.a}</p>
                            </details>
                        </li>
                    ))}
                </ul>
            </div>
        </RailSection>
    );
}

/** The closing call to sign up (the old pages' SignUpCta), with a Doto figure in a panel. */
export function Closing({ title, body, href, label, figure, meta }: { title: ReactNode; body: string; href: string; label: string; figure: string; meta: string }) {
    return (
        <RailSection className="ok-section" aria-label="Sign up">
            <div className="ok-wrap grid gap-[40px] lg:grid-cols-[586fr_514fr] lg:items-center lg:gap-[24px]">
                <div>
                    <Heading className="max-w-[560px]">{title}</Heading>
                    <Lede className="mt-[24px] max-w-[500px]">{body}</Lede>
                    <div className="mt-[32px] flex flex-wrap gap-[16px]">
                        <Button href={href} variant="accent">{label}</Button>
                    </div>
                </div>
                <Panel fill className="relative min-h-[220px]">
                    <Halftone corner="tr" />
                    <div className="relative flex h-full min-h-[172px] flex-col justify-end">
                        <DotFigure className="[overflow-wrap:anywhere]">{figure}</DotFigure>
                        <p className="ok-meta mt-[12px] max-w-[340px]">{meta}</p>
                    </div>
                </Panel>
            </div>
        </RailSection>
    );
}
