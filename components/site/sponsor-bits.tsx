// Plain <img>: small sponsor logos at fixed sizes, nothing for next/image to gain.
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { LinkArrow } from "@/components/site/primitives";
import SponsorLink from "@/components/sponsors/SponsorLink";
import { ACTIVE_SPONSORS, type Sponsor, type SponsorPlacement, type SponsorTierId } from "@/lib/sponsors";

// Each logo's own size, so its box is right before it loads. Every logo in lib/sponsors.ts is drawn for dark grounds,
// except the white badges (logo === banner), which are shown whole as their own white tile.
const SIZE: Record<string, [number, number]> = {
  swiftproxy: [504, 150],
  ipstar: [342, 150],
  byteful: [289, 71],
  orbit: [245, 160],
  "proxy-seller": [218, 42],
};

export const TIER_LABEL: Record<SponsorTierId, string> = { partner: "Partner", company: "Company", supporter: "Supporter", backer: "Backer" };
export const sponsorsOf = (tier: SponsorTierId) => ACTIVE_SPONSORS.filter((s) => s.tier === tier);
const isBadge = (s: Sponsor) => !!s.logo && s.logo === s.banner;

/**
 * A sponsor's tile: every one the same size within a group (the parent sets it with className), the logo centred at
 * one optical height on a quiet black card with a hairline, emerald only on hover and focus. A white badge sits flush
 * as the tile. Links through /go/[slug] with the placement, so the click is counted.
 */
export function SponsorTile({ sponsor, placement, className = "" }: { sponsor: Sponsor; placement: SponsorPlacement; className?: string }) {
  const [w, h] = SIZE[sponsor.slug] ?? [];
  const badge = isBadge(sponsor);
  return (
    <SponsorLink
      sponsor={sponsor}
      placement={placement}
      title={`Visit ${sponsor.name}`}
      className={`flex items-center justify-center gap-[10px] border transition-colors duration-150 ${badge ? "border-white bg-white hover:border-[var(--accent)]" : "border-[var(--hairline-strong)] bg-[var(--bg)] hover:border-[var(--accent)]"} ${className}`}
    >
      {badge ? (
        <img src={sponsor.logo} alt={sponsor.name} width={w} height={h} loading="lazy" decoding="async" className="h-full max-h-[64px] w-auto max-w-full object-contain" />
      ) : sponsor.iconOnly || !sponsor.logo ? (
        <>
          {sponsor.logo && <img src={sponsor.logo} alt="" width={w} height={h} loading="lazy" decoding="async" className="h-[24px] w-auto" />}
          <span className="font-[family-name:var(--font-text)] text-[17px] font-semibold tracking-[-0.01em] text-[var(--ink)]">{sponsor.name}</span>
        </>
      ) : (
        <img src={sponsor.logo} alt={sponsor.name} width={w} height={h} loading="lazy" decoding="async" className="h-[24px] w-auto max-w-[78%] object-contain" />
      )}
    </SponsorLink>
  );
}

/** The one quiet way in for a group: "Become a sponsor" with its arrow, emerald on hover. */
export function BecomeLink({ className = "" }: { className?: string }) {
  return (
    <Link href="/sponsor#tiers" className={`ok-meta inline-flex min-h-[32px] items-center gap-[6px] transition-colors hover:!text-[var(--accent)] ${className}`}>
      Become a sponsor <LinkArrow />
    </Link>
  );
}

/** A sponsor's mark at feature size, left aligned (the landing's partner panels): the logo, or the mark and the name. */
export function SponsorMark({ sponsor, size = "md" }: { sponsor: Sponsor; size?: "sm" | "md" }) {
  const [w, h] = SIZE[sponsor.slug] ?? [];
  const sm = size === "sm";
  if (sponsor.iconOnly || !sponsor.logo) {
    return (
      <span className={`flex items-center ${sm ? "gap-[10px]" : "gap-[12px]"}`}>
        {sponsor.logo && <img src={sponsor.logo} alt="" width={w} height={h} loading="lazy" decoding="async" className={sm ? "h-[24px] w-auto" : "h-[32px] w-auto"} />}
        <span className={`font-[family-name:var(--font-text)] ${sm ? "text-[19px]" : "text-[26px]"} font-semibold tracking-[-0.02em] text-[var(--ink)]`}>{sponsor.name}</span>
      </span>
    );
  }
  return <img src={sponsor.logo} alt={sponsor.name} width={w} height={h} loading="lazy" decoding="async" className={`${sm ? "h-[24px]" : "h-[36px]"} w-auto max-w-full object-contain object-left`} />;
}
