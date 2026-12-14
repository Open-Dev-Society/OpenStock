import type { ReactNode } from "react";
import { Heading, Kicker, Lede } from "@/components/concept/fusion-kit/primitives";
import RailSection from "@/components/concept/fusion-kit/RailSection";

/**
 * A page's opening block, as the landing's hero: kicker, display h1 and lede on the left, page buttons (children)
 * on the right. It is the page's first RailSection (no hairline above it); `streams` lays the guilloche field behind it.
 */
export default function PageTop({
  kicker,
  live,
  title,
  lede,
  streams,
  children,
}: {
  kicker: ReactNode;
  live?: boolean;
  title: ReactNode;
  lede: ReactNode;
  streams?: boolean;
  children?: ReactNode;
}) {
  return (
    <RailSection line={false} streams={streams} className="bg-[var(--bg)] pb-[var(--sec-bottom)] pt-10 md:pt-14">
      <div className="ok-wrap flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <Kicker live={live}>{kicker}</Kicker>
          <Heading as="h1" size="h1" className="mt-4 !max-w-[640px]">
            {title}
          </Heading>
          <Lede className="mt-6 max-w-[560px]">{lede}</Lede>
        </div>
        {children && <div className="flex flex-wrap items-center gap-4 lg:shrink-0 lg:pb-[2px]">{children}</div>}
      </div>
    </RailSection>
  );
}
