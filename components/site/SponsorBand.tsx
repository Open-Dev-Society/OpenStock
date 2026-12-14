import { BecomeLink, SponsorTile, TIER_LABEL, sponsorsOf } from "@/components/site/sponsor-bits";
import { SPONSOR_CONTACT_EMAIL, type SponsorPlacement } from "@/lib/sponsors";

/**
 * The sponsors, from lib/sponsors.ts, as rows of equal tiles: one small label per tier, then "Become a sponsor" and
 * "Talk with us". `tiers` picks the groups: the footer shows Partner and Company; the landing's partners section,
 * which features the partners above it, shows Company alone. Every tile links through /go/[slug] with `placement`.
 */
export default function SponsorBand({
  placement,
  tiers = ["partner", "company"],
  id = "sponsors",
  className = "",
}: {
  placement: SponsorPlacement;
  tiers?: ("partner" | "company")[];
  /** the band's anchor */
  id?: string;
  className?: string;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className={`relative z-[2] flex scroll-mt-[96px] flex-col gap-[28px] ${className}`}>
      <h2 id={`${id}-h`} className="sr-only">Sponsors</h2>
      {tiers.map((tier) => (
        <div key={tier} className="grid gap-[14px] lg:grid-cols-[140px_minmax(0,1fr)] lg:items-center lg:gap-[24px]">
          <p className="ok-chip !text-[var(--muted)]">{TIER_LABEL[tier]}</p>
          <ul className="grid grid-cols-2 gap-[12px] sm:grid-cols-3 lg:grid-cols-4" aria-label={`${TIER_LABEL[tier]} sponsors`}>
            {sponsorsOf(tier).map((s) => (
              <li key={s.slug}>
                <SponsorTile sponsor={s} placement={placement} className="h-[88px] w-full px-[16px]" />
              </li>
            ))}
          </ul>
        </div>
      ))}
      <div className="flex flex-wrap items-center gap-x-[20px] lg:pl-[164px]">
        <BecomeLink />
        <a href={`mailto:${SPONSOR_CONTACT_EMAIL}?subject=Sponsoring%20OpenStock`} className="ok-meta inline-flex min-h-[32px] items-center transition-colors hover:!text-[var(--accent)]">
          Talk with us
        </a>
      </div>
    </section>
  );
}
