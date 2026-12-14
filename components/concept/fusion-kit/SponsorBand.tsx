// Plain <img>, as the source page draws them: small logos at fixed sizes, nothing for next/image to gain.
/* eslint-disable @next/next/no-img-element */
import { Kicker } from "@/components/concept/fusion-kit/primitives";
import SponsorLink from "@/components/sponsors/SponsorLink";
import { ACTIVE_SPONSORS, SPONSOR_CONTACT_EMAIL, SPONSOR_TIERS, type Sponsor, type SponsorPlacement } from "@/lib/sponsors";

// Logos drawn white, so they sit on black; and each logo's own size, so its box is right before it loads.
const DARK = new Set(["byteful"]);
const SIZE: Record<string, [number, number]> = {
  swiftproxy: [504, 150],
  ipstar: [342, 150],
  byteful: [289, 71],
  orbit: [245, 160],
  "proxy-seller": [218, 42],
};

const cellBorder = (i: number) => (i > 0 ? "border-t border-[var(--line-strong)] sm:border-l sm:border-t-0" : "");

/** One sponsor's cell: its logo (a mark-only logo gets its name beside it, on a dark tile), and a "Visit" link. */
function SponsorCell({ sponsor, placement }: { sponsor: Sponsor; placement: SponsorPlacement }) {
  const dark = DARK.has(sponsor.slug);
  const [w, h] = SIZE[sponsor.slug] ?? [];
  return (
    <SponsorLink
      sponsor={sponsor}
      placement={placement}
      className={`group flex h-full min-h-[148px] flex-col justify-between gap-6 p-6 transition-colors duration-150 ${dark ? "ok-on-dark bg-[var(--dark)]" : "bg-[var(--surface)] hover:bg-[var(--tint-1)]"}`}
    >
      {sponsor.iconOnly ? (
        <span className="flex items-center gap-3 self-start">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[var(--r-track)] bg-[var(--dark)]">
            <img src={sponsor.logo} alt="" width={w} height={h} loading="lazy" decoding="async" className="h-auto w-8" />
          </span>
          <span className="ok-title">{sponsor.name}</span>
        </span>
      ) : (
        <img
          src={sponsor.logo}
          alt={`${sponsor.name} logo`}
          width={w}
          height={h}
          loading="lazy"
          decoding="async"
          className="h-12 w-auto max-w-[min(200px,100%)] self-start object-contain object-left"
        />
      )}
      <span className={`ok-ui underline decoration-1 underline-offset-4 ${dark ? "!text-[var(--dark-accent)]" : "!text-[var(--accent)]"}`}>Visit {sponsor.name} ↗</span>
    </SponsorLink>
  );
}

/** A free slot in a tier: real, each one is a placement someone can take today. */
function OpenSlot({ label }: { label: string }) {
  return (
    <a href="/sponsor#tiers" className="relative flex h-full min-h-[148px] flex-col justify-end overflow-hidden bg-[var(--surface-2)] p-6 transition-colors duration-150 hover:bg-[var(--tint-1)]">
      <span className="ok-guilloche absolute inset-0 opacity-25" aria-hidden="true" />
      <span className="ok-ui relative inline-flex w-fit items-center bg-[var(--surface-2)] px-2 underline decoration-1 underline-offset-4">{label} →</span>
    </a>
  );
}

/**
 * The sponsor band: a certificate sheet with ruled cells. Every sponsor comes from lib/sponsors.ts ACTIVE_SPONSORS and links
 * through SponsorLink with the given placement.
 * - variant "full" (default, what the footer shows): "Keep market data free for everyone", Become a sponsor and
 *   Talk with us, then the Partner tier (limited, with its open slots) and the Company tier (with an "Add yours"),
 *   as the site's own SponsorsBand does.
 * - variant "company": the Company tier alone with Become a sponsor, for a page that shows its partners elsewhere
 *   (the landing's partners section).
 */
export default function SponsorBand({
  placement,
  variant = "full",
  id = "sponsors",
  className = "",
}: {
  placement: SponsorPlacement;
  variant?: "full" | "company";
  /** the band's anchor; "Our sponsors" links point at #sponsors */
  id?: string;
  className?: string;
}) {
  if (variant === "company") {
    const company = ACTIVE_SPONSORS.filter((s) => s.tier === "company" && s.logo);
    return (
      <div id={id} className={`ok-panel grid scroll-mt-24 !p-[5px] lg:grid-cols-[260px_1fr] ${className}`}>
        <div className="flex flex-col justify-between gap-4 border-b border-[var(--line-strong)] p-6 lg:border-b-0 lg:border-r">
          <div>
            <p className="ok-chip text-[var(--muted)]">Sponsors · Company tier</p>
            <p className="ok-body mt-2">Paid placements that fund the servers.</p>
          </div>
          <a href="/sponsor" className="ok-btn ok-btn-light self-start">
            Become a sponsor →
          </a>
        </div>
        <ul className="grid sm:grid-cols-3" aria-label="Sponsors">
          {company.map((sponsor, i) => (
            <li key={sponsor.slug} className={cellBorder(i)}>
              <SponsorCell sponsor={sponsor} placement={placement} />
            </li>
          ))}
        </ul>
      </div>
    );
  }

  // Only the Partner and Company tiers include a logo here (see the placements on /sponsor). A limited tier shows
  // each free slot; an unlimited one a single invite.
  const tiers = (["partner", "company"] as const).map((id) => {
    const tier = SPONSOR_TIERS.find((t) => t.id === id)!;
    const sponsors = ACTIVE_SPONSORS.filter((s) => s.tier === id && s.logo);
    const open = tier.slots ? Math.max(0, tier.slots - sponsors.length) : 1;
    return { id, name: tier.name, limited: !!tier.slots, sponsors, open, openLabel: tier.slots ? "Slot open" : "Add yours" };
  });

  return (
    <section id={id} aria-labelledby={`${id}-h`} className={`ok-panel scroll-mt-24 !p-[5px] ${className}`}>
      <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Kicker live>Open for sponsors</Kicker>
          <h2 id={`${id}-h`} className="ok-title mt-2">
            Keep market data free for everyone.
          </h2>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          <a href="/sponsor" className="ok-btn ok-btn-accent">
            Become a sponsor →
          </a>
          <a href={`mailto:${SPONSOR_CONTACT_EMAIL}?subject=Sponsoring%20OpenStock`} className="ok-btn ok-btn-light">
            Talk with us
          </a>
        </div>
      </div>
      {tiers.map((t) => {
        const cells = t.sponsors.length + t.open;
        return (
          <div key={t.id} className="grid border-t border-[var(--line-strong)] lg:grid-cols-[260px_1fr]">
            <div className="border-b border-[var(--line-strong)] p-6 lg:border-b-0 lg:border-r">
              <p className="ok-chip text-[var(--muted)]">
                {t.name} tier{t.limited && " · limited"}
              </p>
              <p className="ok-body mt-2">{t.limited ? "The most visible spots in OpenStock." : "Paid placements that fund the servers."}</p>
            </div>
            <ul
              className="grid sm:[grid-template-columns:repeat(var(--n),minmax(0,1fr))]"
              style={{ ["--n" as string]: cells }}
              aria-label={`${t.name} sponsors`}
            >
              {t.sponsors.map((s, i) => (
                <li key={s.slug} className={cellBorder(i)}>
                  <SponsorCell sponsor={s} placement={placement} />
                </li>
              ))}
              {Array.from({ length: t.open }, (_, i) => (
                <li key={`open-${i}`} className={cellBorder(t.sponsors.length + i)}>
                  <OpenSlot label={t.openLabel} />
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </section>
  );
}
