// Plain <img>, as the source page draws them: small logos at fixed sizes, nothing for next/image to gain.
/* eslint-disable @next/next/no-img-element */
import SponsorLink from "@/components/sponsors/SponsorLink";
import { ACTIVE_SPONSORS, type SponsorPlacement } from "@/lib/sponsors";

// Logos drawn white, so they sit on black; and each logo's own size, so its box is right before it loads.
const DARK = new Set(["byteful"]);
const SIZE: Record<string, [number, number]> = { swiftproxy: [504, 150], ipstar: [342, 150], byteful: [289, 71] };

/**
 * The company-tier sponsor band: a square black-ruled panel, "Become a sponsor" on the left, one cell per sponsor
 * (from lib/sponsors.ts ACTIVE_SPONSORS) linked through SponsorLink with the given placement.
 */
export default function SponsorBand({ placement, className = "" }: { placement: SponsorPlacement; className?: string }) {
  const company = ACTIVE_SPONSORS.filter((s) => s.tier === "company" && s.logo);
  return (
    <div id="sponsors" className={`grid scroll-mt-24 border-2 border-black lg:grid-cols-[260px_1fr] ${className}`}>
      <div className="flex flex-col justify-between gap-4 border-b-2 border-black p-6 lg:border-b-0 lg:border-r-2">
        <div>
          <p className="ok-chip text-[var(--muted)]">Sponsors · Company tier</p>
          <p className="ok-body mt-2">Paid placements that fund the servers.</p>
        </div>
        <a href="/sponsor" className="ok-btn ok-btn-light self-start">
          Become a sponsor →
        </a>
      </div>
      <ul className="grid sm:grid-cols-3" aria-label="Sponsors">
        {company.map((sponsor, i) => {
          const dark = DARK.has(sponsor.slug);
          const [w, h] = SIZE[sponsor.slug] ?? [];
          return (
            <li key={sponsor.slug} className={i > 0 ? "border-t-2 border-black sm:border-l-2 sm:border-t-0" : ""}>
              <SponsorLink
                sponsor={sponsor}
                placement={placement}
                className={`flex h-full min-h-[148px] flex-col justify-between gap-6 p-6 ${dark ? "bg-black" : "bg-white"}`}
              >
                <img
                  src={sponsor.logo}
                  alt={`${sponsor.name} logo`}
                  width={w}
                  height={h}
                  loading="lazy"
                  decoding="async"
                  className="h-12 w-auto max-w-[200px] self-start object-contain object-left"
                />
                <span className={`ok-ui underline underline-offset-4 ${dark ? "text-white" : "text-[var(--accent)]"}`}>
                  Visit {sponsor.name} ↗
                </span>
              </SponsorLink>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
