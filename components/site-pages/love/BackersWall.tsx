// Everyone who pays for it, now and before, in one ruled wall that ends in an open slot.
// Plain <img>: GitHub avatars at a fixed size.
/* eslint-disable @next/next/no-img-element */
import type { CSSProperties } from "react";
import Link from "next/link";

import { Mark, SectionDivider, SectionHeading } from "@/components/site/frame";
import { LINKS } from "@/components/site/links";
import { SponsorMark, TIER_LABEL } from "@/components/site/sponsor-bits";
import SponsorLink from "@/components/sponsors/SponsorLink";
import { ACTIVE_SPONSORS, PREVIOUS_SPONSORS, PREVIOUS_SUPPORTERS, SPONSOR_TIERS, type Sponsor } from "@/lib/sponsors";
import styles from "./love.module.css";

const CELL = "min-w-0 bg-[var(--paper)]";
const TILE = "os-row-hover flex size-full min-h-36 flex-col justify-between gap-4 p-4 -outline-offset-2! active:bg-[var(--tint-strong)]";

const tier = (sponsor: Sponsor) => (sponsor.tier ? TIER_LABEL[sponsor.tier] : "Sponsor");
const PAST = [
  ...PREVIOUS_SPONSORS.map((each) => ({ name: each.name, url: each.url, rel: "noopener sponsored", label: [`Past ${tier(each).toLowerCase()}`, each.period].filter(Boolean).join(", "), avatar: undefined })),
  ...PREVIOUS_SUPPORTERS.map((each) => ({ name: each.name, url: `https://github.com/${each.login}`, rel: "noopener", label: "Past supporter", avatar: `https://github.com/${each.login}.png?size=64` })),
];

// Two, three, four or six to a row: the open slot takes what the last row has left, so there is never a gap.
const filled = ACTIVE_SPONSORS.length + PAST.length;
const SPANS = Object.fromEntries([2, 3, 4, 6].map((columns) => [`--s${columns}`, columns - (filled % columns)])) as CSSProperties;
const FROM = Math.min(...SPONSOR_TIERS.map((each) => each.monthly));

export function BackersWall({ index, total }: { readonly index: number; readonly total: number }) {
  return (
    <section className="os-section -mt-px">
      <SectionDivider index={index} total={total} label="Sponsors and supporters" />
      <div className="os-container">
        <div className="os-head">
          <SectionHeading accent="keeping it free." className="max-w-[760px] pb-2">
            The people and companies
          </SectionHeading>
        </div>
      </div>
      <div className="os-container os-rule-t os-rule-b">
        <Mark className="-left-1.5 -top-[7px]" />
        <Mark className="-right-1.5 -top-[7px]" />
        <Mark className="-bottom-[7px] -left-1.5" />
        <Mark className="-bottom-[7px] -right-1.5" />
        <ul className="mx-px grid grid-cols-2 gap-px bg-[var(--line)] min-[640px]:grid-cols-3 min-[768px]:grid-cols-4 min-[996px]:grid-cols-6">
          {ACTIVE_SPONSORS.map((sponsor) => (
            <li key={sponsor.slug} className={CELL}>
              <SponsorLink sponsor={sponsor} placement="love" className={TILE}>
                <span className="flex h-10 items-center">
                  <SponsorMark sponsor={sponsor} size={sponsor.logo === sponsor.banner ? "badge" : "sm"} />
                </span>
                <span className="os-mono text-[var(--accent)]">{tier(sponsor)}</span>
              </SponsorLink>
            </li>
          ))}
          {PAST.map((each) => (
            <li key={each.url} className={CELL}>
              <a href={each.url} rel={each.rel} className={TILE}>
                <span className="flex min-h-10 items-center gap-2">
                  {each.avatar && <img src={each.avatar} alt="" width={32} height={32} loading="lazy" decoding="async" className="size-8 shrink-0 rounded-[var(--radius-pill)]" />}
                  <span className="min-w-0 text-base font-medium leading-5">{each.name}</span>
                </span>
                <span className="os-mono text-[var(--muted)]">{each.label}</span>
              </a>
            </li>
          ))}
          <li className={`${CELL} ${styles.open}`} style={SPANS}>
            <Link href={LINKS.sponsorTiers} className={`${TILE} bg-[var(--tint)]`}>
              <span className="flex min-h-10 items-center text-base font-medium text-[var(--accent)]">Your name here</span>
              <span className="os-mono text-[var(--muted)]">From ${FROM} a month</span>
            </Link>
          </li>
        </ul>
      </div>
    </section>
  );
}
