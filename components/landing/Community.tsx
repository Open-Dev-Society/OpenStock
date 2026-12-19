// Why it is free: the manifesto inks itself in as it scrolls, then everyone who wrote the code, one plus per merged
// pull request, and the companies that pay for the servers. Both grids end in a cell kept for the visitor.

import type { CSSProperties } from "react";

/* eslint-disable @next/next/no-img-element -- an SVG mark and small GitHub avatars at fixed sizes */
import { Button, TextLink } from "@/components/site/controls";
import { Mark, SectionDivider, SectionHeading } from "@/components/site/frame";
import { HeartIcon } from "@/components/site/icons";
import { LINKS } from "@/components/site/links";
import { Reveal } from "@/components/site/reveal";
import { OpenSlotTile, SponsorTile, TIER_LABEL, openSlots, sponsorsOf } from "@/components/site/sponsor-bits";
import { CONTRIBUTORS } from "@/lib/changelog";
import { GOOD_FIRST_ISSUES_URL } from "@/lib/constants";
import styles from "./community.module.css";

const MANIFESTO =
  "Following your own money, or your coursework, should not need a subscription. So every page here is open. The code is public: check what it does, change it, or run it yourself. It stays free because people build it and back it.".split(" ");

/** Everyone with a merged pull request in the changelog's credits, the most first. */
const CODERS = CONTRIBUTORS.filter(({ prs }) => prs.length > 0);
// The founder's double cell sits second, so it lands on the manifesto's column line.
const [founder, first, ...others] = CODERS;
const PEOPLE = [first, founder, ...others];

const TIERS = ["partner", "company"] as const;
const SPONSORS = TIERS.flatMap(sponsorsOf);

const CELL = "bg-[var(--paper)]";
// The last of an odd row takes the space left, so no bare gap shows
const SPONSOR_CELL = `${CELL} flex flex-col gap-3 p-3 max-[995px]:last:col-span-2`;
const LINK_CELL = "os-row-hover flex size-full p-4 focus-visible:-outline-offset-2";

function Person({ handle, pulls, lead, column }: { readonly handle: string; readonly pulls: number; readonly lead: boolean; readonly column: number }) {
  return (
    <li className={`${CELL} ${lead ? "col-span-2 row-span-2 max-sm:aspect-[2/1] sm:aspect-square" : "max-sm:grid max-sm:min-h-20 sm:aspect-square"}`}>
      <a href={`https://github.com/${handle}`} rel="noopener" aria-label={`${handle}, ${pulls} merged pull request${pulls === 1 ? "" : "s"}`} className={`${LINK_CELL} ${styles.person}`}>
        <Reveal as="span" kind="fade" delay={column * 80} className="flex size-full flex-col justify-between gap-2">
          <span aria-hidden="true" className={`os-read !leading-5 ${lead ? "grid flex-1 grid-cols-[repeat(18,1fr)] content-evenly justify-items-center sm:grid-cols-9 sm:pb-4" : "flex gap-1.5"}`}>
            {Array.from({ length: pulls }, (_, index) => (
              <span key={index} className={styles.plus} style={{ "--n": index } as CSSProperties}>
                +
              </span>
            ))}
          </span>
          {/* Beside the handle on a phone, above it from 640px. The square stays if the picture doesn't load. */}
          <span className="flex items-center gap-2.5 sm:flex-col sm:items-start">
            <span className={`block shrink-0 overflow-hidden rounded-[6px] bg-[var(--surface)] ring-1 ring-[var(--line-strong)] ${lead ? "size-8 sm:size-14" : "size-7 sm:size-10"}`}>
              <img src={`https://github.com/${handle}.png?size=${lead ? 112 : 80}`} alt="" width={lead ? 56 : 40} height={lead ? 56 : 40} loading="lazy" decoding="async" className="size-full object-cover" />
            </span>
            <span className="flex w-full min-w-0 flex-wrap items-baseline justify-between gap-x-4">
              <span className="os-mono min-w-0 [overflow-wrap:anywhere]">{handle}</span>
              {lead && <span className="os-mono text-[var(--muted)]">Maintainer, {pulls} merged</span>}
            </span>
          </span>
        </Reveal>
      </a>
    </li>
  );
}

export default function Community() {
  return (
    <section id="community" aria-label="Community" className="os-section">
      <SectionDivider index={5} total={7} label="Community" />

      <div className="os-container">
        <div className="os-head">
          <SectionHeading accent="locked" className="pb-2 min-[996px]:w-2/3">
            Why nothing here is
          </SectionHeading>
        </div>

        {/* Every line below is the 1px gap between cells, so none is ever drawn twice. */}
        <div className="relative mx-px flex flex-col gap-px bg-[var(--line)] py-px">
          <Mark className="-left-[7px] -top-1.5" />
          <Mark className="-right-[7px] -top-1.5" />

          <div className="relative grid grid-cols-2 gap-px min-[996px]:grid-cols-6">
            <div className={`${CELL} flex items-end p-4`}>
              <p className="os-mono text-[var(--muted)]">[ AGPL-3.0 ]</p>
            </div>
            <div className={`${CELL} col-span-2 px-[var(--cell)] py-10 max-[995px]:-order-1 min-[996px]:col-span-4 min-[996px]:py-12`}>
              <p className={`os-h4 !text-pretty ${styles.manifesto}`}>
                {MANIFESTO.map((word, index) => {
                  const from = 18 + (index / MANIFESTO.length) * 32;
                  return (
                    <span key={index} className={styles.word} style={{ "--from": `${from.toFixed(1)}%`, "--to": `${(from + 6).toFixed(1)}%` } as CSSProperties}>
                      {word}{" "}
                    </span>
                  );
                })}
              </p>
            </div>
            <div className={`${CELL} flex flex-col justify-end gap-3 p-4`}>
              <Reveal kind="wipe-up">
                <img src="/assets/icons/odsLogo.svg" width={48} height={48} alt="Open Dev Society" loading="lazy" decoding="async" className="size-12" />
              </Reveal>
              <p>
                <TextLink href={LINKS.manifesto} className="os-label">
                  Read the manifesto
                </TextLink>
              </p>
            </div>
            <Mark className="-bottom-[7px] left-1/6 -ml-1.5 max-[995px]:hidden" />
            <Mark className="-bottom-[7px] right-1/6 -mr-1.5 max-[995px]:hidden" />
          </div>

          <div className={`${CELL} flex flex-wrap items-center justify-between gap-x-10 gap-y-4 p-[var(--cell)]`}>
            <Reveal as="p" className="os-read">
              <b>{CODERS.length} people have written the code.</b> Each <span className="os-accent">+</span> is one merged pull request.
            </Reveal>
            <TextLink href={LINKS.discord} className="os-label">
              Join the Discord
            </TextLink>
          </div>

          <ul className="grid grid-flow-dense grid-cols-2 gap-px min-[640px]:grid-cols-4 min-[996px]:grid-cols-6">
            {PEOPLE.map((person, index) => (
              <Person key={person.login} handle={person.login} pulls={person.prs.length} lead={person === founder} column={index % 6} />
            ))}
            <li className={`${CELL} col-span-2`}>
              <div className="flex size-full flex-col items-start justify-between gap-6 bg-[var(--tint)] p-4">
                <p className="os-h4">Your first + goes here.</p>
                <Button href={GOOD_FIRST_ISSUES_URL} variant="secondary">
                  Pick a good first issue
                </Button>
              </div>
            </li>
          </ul>

          <div className={`${CELL} flex flex-wrap items-center justify-between gap-x-6 gap-y-4 p-[var(--cell)] min-[996px]:pt-10`}>
            <Reveal as="p" className="os-read">
              <b>{SPONSORS.length} sponsors keep it running.</b> They help pay for hosting, market data and email.
            </Reveal>
            <Button href={LINKS.sponsorTiers}>
              <HeartIcon />
              Become a sponsor
            </Button>
          </div>

          {/* Partner then Company, each ending in its open slots */}
          <ul className="grid grid-cols-2 gap-px min-[640px]:grid-cols-4 min-[996px]:grid-cols-7">
            {TIERS.flatMap((tier) => [
              ...sponsorsOf(tier).map((sponsor) => (
                <li key={sponsor.slug} className={SPONSOR_CELL}>
                  <p className="os-mono text-[var(--muted)]">{TIER_LABEL[tier]}</p>
                  <SponsorTile sponsor={sponsor} placement="landing" className="h-16 w-full px-2" />
                </li>
              )),
              ...Array.from({ length: openSlots(tier) }, (_, index) => (
                <li key={`${tier}-${index}`} className={SPONSOR_CELL}>
                  <p className="os-mono text-[var(--muted)]">{TIER_LABEL[tier]}, open</p>
                  <OpenSlotTile tier={tier} className="h-16 w-full" />
                </li>
              )),
            ])}
          </ul>

          <Mark className="-bottom-1.5 -left-[7px]" />
          <Mark className="-bottom-1.5 -right-[7px]" />
        </div>
      </div>
    </section>
  );
}
