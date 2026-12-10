import type { ReactNode } from "react";
import { Heading, Lede } from "@/components/concept/fusion-kit/primitives";
import "@/components/concept/redesign-community/community.css";

/** The small mono label over a heading. `live` adds the blinking cobalt light. */
export function Kicker({ live, className = "", children }: { live?: boolean; className?: string; children: ReactNode }) {
  return (
    <p className={`ok-chip flex items-center gap-2 ${live ? "text-[var(--accent)]" : "text-[var(--muted)]"} ${className}`}>
      {live && <span className="cm-live" aria-hidden="true" />}
      {children}
    </p>
  );
}

/** A page's opening row, as the landing's hero: kicker, Bebas h1 and mono lede on the left, page buttons on the right. */
export default function PageTop({ kicker, title, lede, children }: { kicker: ReactNode; title: ReactNode; lede: ReactNode; children?: ReactNode }) {
  return (
    <section className="bg-[var(--bg)] pb-[var(--sec-bottom)] pt-10 md:pt-14">
      <div className="ok-wrap flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <Kicker>{kicker}</Kicker>
          <Heading as="h1" size="h1" className="mt-4 !max-w-[640px]">
            {title}
          </Heading>
          <Lede className="mt-6 max-w-[560px]">{lede}</Lede>
        </div>
        {children && <div className="flex flex-wrap items-center gap-4 lg:shrink-0 lg:pb-[2px]">{children}</div>}
      </div>
    </section>
  );
}
