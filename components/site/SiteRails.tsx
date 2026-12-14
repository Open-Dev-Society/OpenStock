import SponsorLink from "@/components/sponsors/SponsorLink";
import { Button, LinkArrow } from "@/components/site/primitives";
import { SponsorMark, sponsorsOf } from "@/components/site/sponsor-bits";
import { SPONSOR_TIERS, type Sponsor } from "@/lib/sponsors";

/** One Partner, given room: the mark, its line, its code if it has one, and the way through (/go/[slug], "landing"). */
function PartnerCard({ sponsor }: { sponsor: Sponsor }) {
  return (
    <SponsorLink
      sponsor={sponsor}
      placement="landing"
      className="group flex min-h-[236px] flex-col gap-[14px] rounded-[var(--r-card)] border border-[var(--hairline-strong)] bg-[var(--bg)] p-[18px] transition-colors duration-150 hover:border-[var(--accent)]"
    >
      <SponsorMark sponsor={sponsor} size="sm" />
      {sponsor.blurb && <p className="ok-ui line-clamp-5 !text-[13px] !leading-[1.5] text-[var(--body)]">{sponsor.blurb}</p>}
      {sponsor.perk && (
        <p className="flex items-center justify-between gap-[8px] rounded-[8px] border border-dashed border-[var(--hairline-strong)] px-[10px] py-[6px] font-[family-name:var(--font-mono)] text-[12px] text-[var(--muted)]">
          {sponsor.perk.discount}
          <span className="tracking-[0.12em] text-[var(--ink)]">{sponsor.perk.code}</span>
        </p>
      )}
      <span className="ok-meta mt-auto flex items-center gap-[6px] transition-colors group-hover:!text-[var(--accent)]">
        Visit {sponsor.name}
        <LinkArrow external />
      </span>
    </SponsorLink>
  );
}

/**
 * The Partner tier, and only it, in the side gutters outside the rails: the most visible sponsor spot on the site.
 * Partners alternate left and right; each side's card is sticky under the header. Absolute columns as tall as the
 * page's main block, so they never reach the header or footer; from 1680px only, where the gutters fit them
 * (site.css .os-gutter). Narrower, and for the Company tier, the footer's sponsor band carries them.
 */
export default function SiteRails() {
  const partners = sponsorsOf("partner");
  const slots = SPONSOR_TIERS.find((t) => t.id === "partner")?.slots ?? 0;
  const open = Math.max(0, slots - partners.length);
  const sides = [partners.filter((_, i) => i % 2 === 0), partners.filter((_, i) => i % 2 === 1)];
  // The one way in (a button, with the open slots counted from the data) sits under the shorter side, the right on a tie.
  const linkSide = sides[0].length < sides[1].length ? 0 : 1;
  return (
    <>
      {sides.map((list, side) =>
        list.length || side === linkSide ? (
          <aside key={side} aria-label={side === 0 ? "Partners" : "More partners"} className={`os-gutter ${side === 0 ? "os-gutter-l" : "os-gutter-r"}`}>
            <div className="sticky top-[96px] flex flex-col gap-[10px] pt-[48px]">
              {list.length > 0 && <p className="ok-chip !text-[var(--muted)]">Partner</p>}
              {list.map((s) => (
                <PartnerCard key={s.slug} sponsor={s} />
              ))}
              {side === linkSide && (
                <div className="mt-[6px] flex flex-col gap-[8px]">
                  <Button href="/sponsor#tiers" variant="accent" size="sm" className="w-full">
                    {open > 0 ? "Become a Partner" : "Become a sponsor"}
                  </Button>
                  {open > 0 && <p className="ok-axis text-center">{open} {open > 1 ? "slots" : "slot"} left</p>}
                </div>
              )}
            </div>
          </aside>
        ) : null,
      )}
    </>
  );
}
