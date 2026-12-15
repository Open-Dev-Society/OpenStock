// Plain <img>: small sponsor logos at fixed sizes, nothing for next/image to gain.
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { Plus } from "lucide-react";
import SponsorLink from "@/components/sponsors/SponsorLink";
import { ACTIVE_SPONSORS, SPONSOR_TIERS, type Sponsor, type SponsorPlacement, type SponsorTierId } from "@/lib/sponsors";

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

/** A tier's open slots: its slot limit minus its current sponsors, or one when the tier has no limit. */
export const openSlots = (tier: SponsorTierId) => {
  const slots = SPONSOR_TIERS.find((t) => t.id === tier)?.slots;
  return slots ? Math.max(0, slots - sponsorsOf(tier).length) : 1;
};

/** An open slot, the same size as a sponsor tile (the parent sets it): a dashed hairline, a plus, "Your logo here". */
export function OpenSlotTile({ tier, named, className = "", label = "Your logo here" }: { tier: SponsorTierId; /** add a line naming the tier */ named?: boolean; className?: string; /** translated pages (the app sidebar) pass their own */ label?: string }) {
  return (
    <Link
      href={`/sponsor#tier-${tier}`}
      aria-label={`Open ${TIER_LABEL[tier]} slot: become a sponsor`}
      className={`flex flex-col items-center justify-center gap-[6px] rounded-[12px] border border-dashed border-[var(--hairline-strong)] text-center text-[var(--muted)] transition-colors duration-150 hover:border-[var(--accent)] hover:text-[var(--accent)] ${className}`}
    >
      <Plus aria-hidden strokeWidth={2} className="size-[18px]" />
      <span className="text-[13px] font-medium leading-[18px]">{label}</span>
      {named && <span className="ok-axis">Open {TIER_LABEL[tier]} slot</span>}
    </Link>
  );
}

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
      className={`flex items-center justify-center gap-[10px] rounded-[12px] border transition-colors duration-150 ${badge ? "border-white bg-white hover:border-[var(--accent)]" : "border-[var(--hairline-strong)] bg-[var(--bg)] hover:border-[var(--accent)]"} ${className}`}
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
