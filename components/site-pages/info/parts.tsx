import type { ReactNode } from "react";
import { Plus as PlusIcon } from "lucide-react";
import { Heading, Kicker, Lede } from "@/components/site/legacy/primitives";

// Shared pieces of the info pages (changelog, help, api-docs, terms), on the dark site kit.
// Long-form reading: a measure near 68 characters, 1.65 leading, body grey (12:1 on black); anchors land below the
// sticky header.

/** Running text. */
export const PROSE = "font-[family-name:var(--font-text)] text-[16px] leading-[1.65] text-[var(--body)] max-w-[68ch] [&_strong]:font-semibold [&_strong]:text-[var(--ink)]";
/** An inline link in running text: ink with an emerald underline. */
export const LINK = "font-medium text-[var(--ink)] underline decoration-[var(--accent)] underline-offset-[4px] transition-colors hover:text-[var(--accent)]";
/** Anchored blocks land below the sticky header. */
export const ANCHOR = "scroll-mt-[96px]";
/** Rows inside a ruled list share the panel rule. */
export const RULE = "border-[var(--hairline-strong)]";
/** A card: hairline and the site radius. */
export const CARD = "rounded-[var(--r-card)] border border-[var(--hairline-strong)]";

export const ext = { target: "_blank", rel: "noreferrer" } as const;

/** The left panel of a page's hero pair: kicker, the Bebas title (h1) and the mono lede, then any actions. */
export function HeroText({ kicker, title, lede, children }: { kicker: string; title: ReactNode; lede: string; children?: ReactNode }) {
  return (
    <div className="flex h-full flex-col">
      <Kicker>{kicker}</Kicker>
      <Heading as="h1" size="h1" className="mt-[16px] max-w-[560px]">
        {title}
      </Heading>
      <Lede className="mt-[24px] max-w-[480px]">{lede}</Lede>
      {children && <div className="mt-[32px] flex flex-wrap gap-[16px] lg:mt-auto lg:pt-[32px]">{children}</div>}
    </div>
  );
}

/** A section's head: kicker, Bebas h2, optional lede. `id` goes on the h2 for aria-labelledby. */
export function SectionHead({ id, kicker, title, lede, className = "" }: { id: string; kicker: string; title: ReactNode; lede?: string; className?: string }) {
  return (
    <div className={className}>
      <Kicker>{kicker}</Kicker>
      <Heading id={id} className="mt-[12px]">
        {title}
      </Heading>
      {lede && <p className={`${PROSE} mt-[16px]`}>{lede}</p>}
    </div>
  );
}

/** Long-form layout: the contents rail beside the text from 1024px, above it below that. */
export function WithToc({ toc, children }: { toc: ReactNode; children: ReactNode }) {
  return (
    <div className="grid gap-[32px] lg:grid-cols-[232px_minmax(0,1fr)] lg:gap-[48px]">
      <div>{toc}</div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/** The plus of a <details> row: inside an .ok-faq details it turns into a cross when open. */
export function Plus({ className = "" }: { className?: string }) {
  return <PlusIcon aria-hidden="true" strokeWidth={2.25} className={`ok-plus flex-none text-[var(--ink)] ${className}`} />;
}
