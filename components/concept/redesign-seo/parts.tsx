import type { ComponentProps, ReactNode } from "react";
import Link from "next/link";
import FusionRoot from "@/components/concept/fusion-kit/FusionRoot";
import Header from "@/components/concept/fusion-kit/Header";
import Footer from "@/components/concept/fusion-kit/Footer";
import { DotFigure, Halftone, Heading, Lede, Panel } from "@/components/concept/fusion-kit/primitives";
import "@/components/concept/redesign-seo/seo.css";

// Shared pieces of the public SEO pages (/s, /s/[ticker], /compare, /compare/[slug]) in the fusion UI. All server-rendered.

/** The concept twin of a real path: links between concept pages stay inside the concept. */
export const concept = (path: string) => `/concept${path}`;

export function SeoPage({ children }: { children: ReactNode }) {
  return (
    <FusionRoot>
      <Header />
      {children}
      <Footer />
    </FusionRoot>
  );
}

/** A page button on next/link (the kit's Button is a plain <a>). */
export function LinkButton({ variant = "light", className = "", ...rest }: ComponentProps<typeof Link> & { variant?: "dark" | "light" | "cobalt" }) {
  return <Link className={`ok-btn ok-btn-${variant} ${className}`} {...rest} />;
}

/** The page's opening: chip, Bebas h1, mono lede, buttons. */
export function Hero({ kicker, title, sub, children }: { kicker: ReactNode; title: ReactNode; sub: ReactNode; children?: ReactNode }) {
  return (
    <>
      <p className="ok-chip text-[var(--accent)]">{kicker}</p>
      <Heading as="h1" size="h1" className="mt-4 !max-w-[720px] [overflow-wrap:anywhere]">
        {title}
      </Heading>
      <Lede className="mt-6 max-w-[620px]">{sub}</Lede>
      {children && <div className="mt-8 flex flex-wrap gap-4">{children}</div>}
    </>
  );
}

/** A breadcrumb trail in mono chips. The last item is the current page. */
export function Crumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {items.map((item, i) => (
          <li key={item.label} className="ok-chip flex min-h-8 items-center gap-2 text-[var(--muted)]">
            {i > 0 && <span aria-hidden="true">/</span>}
            {item.href ? (
              <Link href={item.href} className="seo-link !text-[var(--muted)] hover:!text-[var(--accent)] !no-underline">
                {item.label}
              </Link>
            ) : (
              <span className="text-[var(--ink)]" aria-current="page">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Questions as the landing's bordered disclosure rows, under a heading on the left. */
export function Faq({ id, title, lede, items }: { id: string; title: ReactNode; lede?: ReactNode; items: { q: string; a: ReactNode }[] }) {
  return (
    <section className="ok-section" aria-labelledby={id}>
      <div className="ok-wrap grid gap-8 lg:grid-cols-[430fr_670fr] lg:gap-6">
        <div>
          <Heading id={id}>{title}</Heading>
          {lede && <Lede className="mt-6 max-w-[400px]">{lede}</Lede>}
        </div>
        <ul className="flex flex-col gap-3">
          {items.map((item) => (
            <li key={item.q}>
              <details className="ok-faq border-2 border-black bg-white">
                <summary className="flex min-h-[56px] items-center justify-between gap-4 px-5 py-4 sm:px-6">
                  <span className="font-[family-name:var(--font-display)] text-[24px] leading-[26px] text-black">{item.q}</span>
                  <span className="ok-plus font-[family-name:var(--font-display)] text-[32px] leading-[24px] text-black" aria-hidden="true">
                    +
                  </span>
                </summary>
                <p className="ok-body px-5 pb-5 sm:px-6 [overflow-wrap:anywhere]">{item.a}</p>
              </details>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** The closing call to sign up (the real pages' SignUpCta), with a Doto figure in a panel. */
export function Closing({ title, body, href, label, figure, meta }: { title: ReactNode; body: string; href: string; label: string; figure: string; meta: string }) {
  return (
    <section className="ok-section" aria-label="Sign up">
      <div className="ok-wrap">
        <div className="grid gap-10 border-t-2 border-black pt-12 md:pt-16 lg:grid-cols-[586fr_514fr] lg:items-center lg:gap-6">
          <div>
            <Heading size="close" className="max-w-[560px]">
              {title}
            </Heading>
            <Lede className="mt-6 max-w-[500px]">{body}</Lede>
            <div className="mt-8 flex flex-wrap gap-4">
              <LinkButton href={href} variant="dark">
                {label} →
              </LinkButton>
            </div>
          </div>
          <Panel className="min-h-[220px]">
            <Halftone corner="tr" />
            <div className="relative flex h-full min-h-[172px] flex-col justify-end">
              <DotFigure className="[overflow-wrap:anywhere]">{figure}</DotFigure>
              <p className="ok-meta mt-3 max-w-[340px]">{meta}</p>
            </div>
          </Panel>
        </div>
      </div>
    </section>
  );
}
