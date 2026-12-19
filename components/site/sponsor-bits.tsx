// Plain <img>: small sponsor logos at fixed sizes, nothing for next/image to gain.
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import SponsorLink from "@/components/sponsors/SponsorLink";
import { ACTIVE_SPONSORS, SPONSOR_TIERS, type Sponsor, type SponsorPlacement, type SponsorTierId } from "@/lib/sponsors";
import { PlusIcon } from "./icons";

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

const TILE = "flex items-center justify-center rounded-[var(--os-radius-control)] border transition-[border-color,color,transform] duration-[var(--os-dur-short)] hover:border-[var(--accent)] active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100";

/**
 * An open slot, the same size as a sponsor tile (the parent sets it): a dashed line, a plus, "Your logo here". It links
 * to its tier on /sponsor. The app's sidebar uses it too, so it leans only on names both sides have.
 */
export function OpenSlotTile({ tier, named, className = "", label = "Your logo here" }: { tier: SponsorTierId; /** add a line naming the tier */ named?: boolean; className?: string; /** translated pages (the app sidebar) pass their own */ label?: string }) {
  return (
    <Link
      href={`/sponsor#tier-${tier}`}
      aria-label={`Open ${TIER_LABEL[tier]} slot: become a sponsor`}
      className={`${TILE} flex-col gap-1 border-dashed border-[var(--line-strong)] text-center text-[var(--muted)] hover:text-[var(--accent)] ${className}`}
    >
      <PlusIcon className="size-4" />
      <span className="text-[13px] font-medium leading-[18px]">{label}</span>
      {named && <span className="text-[13px] leading-[18px]">Open {TIER_LABEL[tier]} slot</span>}
    </Link>
  );
}

/**
 * A sponsor's tile: every one the same size within a group (the parent sets it with className), the logo centred at one
 * optical height. A white badge is its own white tile. It is a SponsorLink, so the click is counted for `placement`.
 */
export function SponsorTile({ sponsor, placement, className = "" }: { sponsor: Sponsor; placement: SponsorPlacement; className?: string }) {
  const badge = isBadge(sponsor);
  return (
    <SponsorLink
      sponsor={sponsor}
      placement={placement}
      title={`Visit ${sponsor.name}`}
      className={`${TILE} ${badge ? "border-white bg-white" : "border-[var(--line)] bg-[var(--surface)]"} ${className}`}
    >
      <SponsorMark sponsor={sponsor} size={badge ? "badge" : "sm"} />
    </SponsorLink>
  );
}

/** A sponsor's mark: the logo, or the mark and the name. "md" is feature size. */
export function SponsorMark({ sponsor, size = "md" }: { sponsor: Sponsor; size?: "badge" | "sm" | "md" }) {
  const [w, h] = SIZE[sponsor.slug] ?? [];
  const img = { width: w, height: h, loading: "lazy", decoding: "async" } as const;
  const md = size === "md";
  if (sponsor.iconOnly || !sponsor.logo) {
    return (
      <span className={`flex items-center ${md ? "gap-3" : "gap-2"}`}>
        {sponsor.logo && <img src={sponsor.logo} alt="" {...img} className={md ? "h-8 w-auto" : "h-6 w-auto"} />}
        <span className={`font-medium tracking-[-0.012em] text-[var(--ink)] ${md ? "text-[24px] leading-8" : "text-[15px] leading-6"}`}>{sponsor.name}</span>
      </span>
    );
  }
  return <img src={sponsor.logo} alt={sponsor.name} {...img} className={`w-auto max-w-full object-contain ${size === "badge" ? "h-10" : md ? "h-9" : "h-6"}`} />;
}
