import type { ReactNode } from "react";
import { Heading, Kicker, Lede } from "@/components/site/primitives";
import RailSection from "@/components/site/RailSection";

/**
 * A page's opening block, as the landing's hero: kicker, Bebas h1 and mono lede on the left, page buttons (children)
 * on the right. It is the page's first RailSection (no hairline above it); `streams` adds the dot streams.
 */
export default function PageTop({
  kicker,
  live,
  title,
  lede,
  streams,
  children,
}: {
  kicker?: ReactNode;
  live?: boolean;
  title: ReactNode;
  lede?: ReactNode;
  streams?: boolean;
  children?: ReactNode;
}) {
  return (
    <RailSection line={false} streams={streams} className="pb-[var(--sec-bottom)] pt-[40px] md:pt-[56px]">
      <div className="ok-wrap flex flex-col gap-[24px] lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          {kicker && <Kicker live={live} className="mb-[16px]">{kicker}</Kicker>}
          <Heading as="h1" size="h1" className="max-w-[760px]">
            {title}
          </Heading>
          {lede && <Lede className="mt-[24px] max-w-[560px]">{lede}</Lede>}
        </div>
        {children && <div className="flex flex-wrap items-center gap-[16px] lg:shrink-0 lg:pb-[2px]">{children}</div>}
      </div>
    </RailSection>
  );
}
