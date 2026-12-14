// Plain <img>: sponsor logos and GitHub avatars at fixed sizes, nothing for next/image to gain.
/* eslint-disable @next/next/no-img-element */
import type { ReactNode } from "react";
import { Heading, Kicker, Lede, cx } from "@/components/site/primitives";
import { SPONSOR_CONTACT_EMAIL, SPONSOR_TIERS, type Sponsor, type SponsorTierId } from "@/lib/sponsors";

export const MAILTO = `mailto:${SPONSOR_CONTACT_EMAIL}?subject=Sponsoring%20OpenStock`;

/** "Partner", "Company", …, or "Sponsor" when no tier is recorded. */
export const tierName = (id?: SponsorTierId) => SPONSOR_TIERS.find((t) => t.id === id)?.name ?? "Sponsor";

/** A section's opening: kicker, Bebas heading with its emerald words, the mono lede under it (as the landing's). */
export function Head({ id, kicker, title, lede, className }: { id: string; kicker: string; title: ReactNode; lede?: ReactNode; className?: string }) {
  return (
    <div className={cx("mb-[40px] max-w-[760px]", className)}>
      <Kicker>{kicker}</Kicker>
      <Heading id={id} className="mt-[14px]">
        {title}
      </Heading>
      {lede && <Lede className="mt-[18px] max-w-[640px]">{lede}</Lede>}
    </div>
  );
}

// A white badge (logo === banner) is shown whole; every other logo is drawn for dark grounds.
const isBadge = (s: Sponsor) => !!s.logo && s.logo === s.banner;

/** A sponsor's logo, centred: the badge, the wordmark, or the icon with the name beside it. `past` greys it out. */
export function SponsorLogo({ sponsor, size = "md", past }: { sponsor: Sponsor; size?: "sm" | "md"; past?: boolean }) {
  const sm = size === "sm";
  const quiet = past ? "opacity-60 grayscale" : "";
  if (isBadge(sponsor))
    return <img src={sponsor.logo} alt={sponsor.name} loading="lazy" decoding="async" className={cx(sm ? "h-[36px]" : "h-[60px]", "w-auto max-w-full object-contain", quiet)} />;
  if (sponsor.iconOnly || !sponsor.logo)
    return (
      <span className={cx("flex min-w-0 items-center gap-[10px]", quiet)}>
        {sponsor.logo && <img src={sponsor.logo} alt="" loading="lazy" decoding="async" className={sm ? "h-[20px] w-auto" : "h-[28px] w-auto"} />}
        <span className={cx("truncate font-[family-name:var(--font-text)] font-semibold tracking-[-0.01em] text-[var(--ink)]", sm ? "text-[16px]" : "text-[20px]")}>{sponsor.name}</span>
      </span>
    );
  return <img src={sponsor.logo} alt={sponsor.name} loading="lazy" decoding="async" className={cx(sm ? "h-[20px]" : "h-[28px]", "w-auto max-w-[80%] object-contain", quiet)} />;
}

/** A GitHub avatar, round, greyed for a past supporter. */
export function Avatar({ login, size = 28 }: { login: string; size?: number }) {
  return <img src={`https://github.com/${login}.png?size=64`} alt="" width={size} height={size} loading="lazy" decoding="async" className="shrink-0 rounded-full opacity-80 grayscale" style={{ width: size, height: size }} />;
}
