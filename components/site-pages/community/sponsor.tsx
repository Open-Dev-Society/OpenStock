// Sponsor: the partner slots as a bar, who backs it now in ruled rows, the four tiers side by side, where the money goes and
// where each tier shows up. Every fact comes from lib/sponsors.ts.

import type { CSSProperties } from "react";
import { Avatar } from "@/components/site/Avatar";
import { Button, TextLink } from "@/components/site/controls";
import { Mark, SectionDivider, SectionHeading } from "@/components/site/frame";
import { CheckIcon, HeartIcon } from "@/components/site/icons";
import { LINKS } from "@/components/site/links";
import { PageHead } from "@/components/site/page-head";
import { Reveal } from "@/components/site/reveal";
import { OpenSlotTile, SponsorMark, TIER_LABEL, TierTag, openSlots, sponsorsOf } from "@/components/site/sponsor-bits";
import SponsorLink from "@/components/sponsors/SponsorLink";
import { sponsorCheckoutUrl } from "@/lib/constants";
import { formatCount } from "@/lib/format-count";
import type { getRepoStats } from "@/lib/github";
import {
  FUNDING_USES, PREVIOUS_SPONSORS, PREVIOUS_SUPPORTERS, REGISTERED_USERS, SPONSOR_CONTACT_EMAIL,
  SPONSOR_RECIPIENT, SPONSOR_TIERS, TIER_COLOR, tierBorder, type SponsorTierId,
} from "@/lib/sponsors";

type Repo = Awaited<ReturnType<typeof getRepoStats>>;

/** Where each tier shows up: the first tier that gets it. */
const PLACEMENTS: ReadonlyArray<{ readonly label: string; readonly from: SponsorTierId }> = [
  { label: "Name in the README sponsor list", from: "backer" },
  { label: "Name and avatar on the sponsor wall", from: "supporter" },
  { label: "Logo in the footer of every public page", from: "company" },
  { label: "Logo in the README", from: "company" },
  { label: "Logo on the landing page", from: "partner" },
  { label: "Sponsor slot in the app sidebar", from: "partner" },
];

/** People and companies who used to sponsor. */
const PAST = [
  ...PREVIOUS_SPONSORS.map(({ name, url, tier, period }) => ({ name, url, login: undefined, label: [`Past ${tier ? TIER_LABEL[tier].toLowerCase() : "sponsor"}`, period].filter(Boolean).join(" · ") })),
  ...PREVIOUS_SUPPORTERS.map(({ name, login }) => ({ name, url: `https://github.com/${login}`, login, label: "Past supporter" })),
];

const FAQ = [
  { ask: "How do I pay?", answer: "Through GitHub Sponsors, by card or PayPal. Pick a monthly amount or give once." },
  { ask: "Can I stop?", answer: "Yes, any time from your GitHub Sponsors settings." },
  { ask: "Can we sponsor as a company?", answer: "Yes. Sponsor from your organisation’s GitHub account, then send us your logo and link. For invoices or a custom deal, talk with us." },
];

/** Cells that share 1px lines: the line colour shows through 1px gaps. */
const BOARD = "mx-px grid gap-px bg-[var(--line)]";
const CELL = "min-w-0 bg-[var(--paper)]";
const ROW = "os-row-hover group grid -outline-offset-2! active:bg-[var(--tint-strong)] min-[768px]:grid-cols-12";
const LOGO = "os-cell flex min-h-20 items-center min-[768px]:col-span-3 min-[768px]:justify-center min-[768px]:border-r min-[768px]:border-[var(--line)]";

const PARTNER_SLOTS = SPONSOR_TIERS.find(({ id }) => id === "partner")?.slots ?? 0;

function Slots({ repo }: { readonly repo: Repo }) {
  const open = openSlots("partner");
  const taken = PARTNER_SLOTS - open;
  return (
    <div className="os-container os-rule-b grid min-[996px]:grid-cols-12">
      <div className="os-cell flex flex-col justify-center gap-1 py-6 min-[996px]:col-span-4">
        <p className="os-h1">{REGISTERED_USERS}</p>
        <p className="os-desc">
          <b>registered users</b>
          {repo ? `, ${formatCount(repo.stars)} GitHub stars and ${formatCount(repo.forks)} forks` : ""}
        </p>
      </div>
      <div className="os-cell grid content-center items-center gap-x-6 gap-y-4 py-6 max-[995px]:border-t max-[995px]:border-[var(--line)] min-[640px]:grid-cols-[1fr_auto] min-[996px]:col-span-8 min-[996px]:border-l min-[996px]:border-[var(--line)]">
        <p className="flex flex-wrap items-baseline gap-x-3 text-base font-medium">
          {taken} of {PARTNER_SLOTS} partner slots taken
          {open > 0 && <span className="os-mono" style={{ color: TIER_COLOR.partner }}>{open} open</span>}
        </p>
        <div aria-hidden="true" className="col-span-full flex h-6 gap-1.5 min-[640px]:order-last" style={{ "--tier": TIER_COLOR.partner, "--tier-line": tierBorder("partner") } as CSSProperties}>
          {Array.from({ length: PARTNER_SLOTS }, (_, slot) =>
            slot < taken ? (
              <Reveal key={slot} kind="draw-x" delay={slot * 120} className="flex-1 rounded-[4px] border border-[var(--tier)] bg-[var(--tier)]" />
            ) : (
              <span key={slot} className="flex-1 rounded-[4px] border border-dashed border-[var(--tier-line)]" />
            ),
          )}
        </div>
        {open > 0 && <Button href="#tiers" className="justify-self-start">Become a partner</Button>}
      </div>
    </div>
  );
}

function Backers() {
  return (
    <section id="sponsors" className="os-section scroll-mt-[var(--nav-h)]">
      <SectionDivider index={1} total={5} label="Backed by" />
      <div className="os-container">
        <div className="os-head">
          <SectionHeading accent="keeping it free." className="max-w-[760px] pb-2">
            The people and companies
          </SectionHeading>
        </div>
      </div>
      <ul className="os-container os-rule-t">
        {(["partner", "company", "supporter", "backer"] as const).flatMap((tier) => [
          ...sponsorsOf(tier).map((sponsor) => (
            <li key={sponsor.slug} className="os-rule-b">
              <SponsorLink sponsor={sponsor} placement="sponsor-page" className={ROW}>
                <span className={LOGO}>
                  {sponsor.logo === sponsor.banner ? (
                    // a white badge sits on a tile of its own white
                    <span className="flex h-14 w-44 items-center justify-center rounded-[var(--radius-control)] bg-white">
                      <SponsorMark sponsor={sponsor} size="badge" />
                    </span>
                  ) : (
                    <SponsorMark sponsor={sponsor} />
                  )}
                </span>
                <span className="os-desc px-[var(--cell)] py-3 min-[768px]:col-span-6 min-[768px]:self-center min-[768px]:py-6">{sponsor.blurb}</span>
                <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1.5 px-[var(--cell)] pb-5 min-[768px]:col-span-3 min-[768px]:flex-col min-[768px]:items-end min-[768px]:justify-center min-[768px]:py-6">
                  <TierTag tier={tier} />
                  <span className="os-label text-[var(--muted)] group-hover:text-[var(--ink)]">Visit {sponsor.name}</span>
                </span>
              </SponsorLink>
            </li>
          )),
          (tier === "partner" || tier === "company") && openSlots(tier) > 0 && (
            <li key={tier} className="os-rule-b p-3">
              <OpenSlotTile tier={tier} named className="min-h-20" />
            </li>
          ),
        ])}
      </ul>
      <div className="os-container os-rule-b">
        <h3 className="px-[var(--cell)] pb-4 pt-10 text-base font-medium">Previously backed by</h3>
      </div>
      <div className="os-container os-rule-b">
        <ul className={`${BOARD} grid-cols-2 min-[640px]:grid-cols-3 min-[996px]:grid-cols-6`}>
          {PAST.map((backer) => (
            <li key={backer.name} className={CELL}>
              <a href={backer.url} target="_blank" rel="noreferrer" className="os-row-hover flex size-full min-h-32 flex-col justify-between gap-3 p-4 -outline-offset-2! active:bg-[var(--tint-strong)]">
                {backer.login === undefined ? (
                  <span aria-hidden="true" className="h-8" />
                ) : (
                  <Avatar login={backer.login} size={32} className="grayscale" />
                )}
                <span className="flex flex-col">
                  <span className="text-base font-medium">{backer.name}</span>
                  <TierTag past className="mt-1">{backer.label}</TierTag>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Tiers() {
  return (
    <section id="tiers" className="os-section scroll-mt-[var(--nav-h)]">
      <SectionDivider index={2} total={5} label="Tiers" />
      <div className="os-container">
        <div className="os-head flex flex-col gap-4">
          <SectionHeading accent="tier." className="pb-2">
            Pick a
          </SectionHeading>
          <Reveal as="p" delay={90} className="os-read">
            <b>Monthly, through GitHub Sponsors.</b> Each button opens checkout with the amount already selected.
          </Reveal>
        </div>
      </div>
      <div className="os-container os-rule-t os-rule-b">
        <Mark className="-left-1.5 -top-[7px]" />
        <Mark className="-right-1.5 -top-[7px]" />
        <ul className={`${BOARD} min-[640px]:grid-cols-2 min-[996px]:grid-cols-4`}>
          {SPONSOR_TIERS.map((tier) => {
            const open = openSlots(tier.id);
            const taken = open === 0;
            return (
              <li key={tier.id} id={`tier-${tier.id}`} className={`${CELL} flex scroll-mt-[calc(var(--nav-h)+16px)] flex-col`}>
                <div className="flex flex-1 flex-col gap-5 p-[var(--cell)]" style={tier.featured ? { backgroundColor: `color-mix(in srgb, ${TIER_COLOR[tier.id]} 9%, transparent)` } : undefined}>
                  <div className="flex min-h-8 flex-wrap items-center justify-between gap-2">
                    <h3 className="leading-none">
                      <TierTag tier={tier.id} />
                    </h3>
                    {tier.featured && <span className="os-mono" style={{ color: TIER_COLOR[tier.id] }}>For teams</span>}
                    {tier.slots !== undefined && <span className="os-mono" style={{ color: TIER_COLOR[tier.id] }}>{taken ? "All taken" : `${open} of ${tier.slots} open`}</span>}
                  </div>
                  <p>
                    <span className="os-h2 tabular-nums">${tier.monthly}</span> <span className="os-mono text-[var(--muted)]">/month</span>
                  </p>
                  <p className="os-desc">{tier.blurb}</p>
                  <ul className="flex flex-col gap-3 border-t border-[var(--line)] pt-5">
                    {tier.perks.map((perk) => (
                      <li key={perk} className="flex gap-2 text-base leading-6">
                        <CheckIcon className="mt-1 size-4 shrink-0 text-[var(--accent)]" />
                        {perk}
                      </li>
                    ))}
                  </ul>
                  <Button href={taken ? LINKS.sponsorEmail : sponsorCheckoutUrl(tier.monthly)} className="mt-auto w-full">
                    {taken ? "Join the waitlist" : `Sponsor $${tier.monthly}/month`}
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="os-container os-rule-b grid min-[996px]:grid-cols-2">
        <div className="os-cell flex flex-col items-start gap-4 py-6">
          <Reveal as="p" className="os-desc">
            <b>Give once.</b> Any amount, one time, through GitHub Sponsors.
          </Reveal>
          <Button href={sponsorCheckoutUrl(undefined, "one-time")} variant="secondary" className="mt-auto">
            Give once
          </Button>
        </div>
        <div className="os-cell flex flex-col items-start gap-4 py-6 max-[995px]:border-t max-[995px]:border-[var(--line)] min-[996px]:border-l min-[996px]:border-[var(--line)]">
          <Reveal as="p" delay={90} className="os-desc">
            <b>Something else in mind?</b> Data or infrastructure credits, a custom placement or a partnership.
          </Reveal>
          <div className="mt-auto flex flex-wrap gap-2">
            <Button href={LINKS.sponsorEmail} variant="secondary">
              Talk with us
            </Button>
            <Button href={LINKS.discord} variant="secondary">
              Discord
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

function Money() {
  return (
    <section className="os-section">
      <SectionDivider index={3} total={5} label="Transparency" />
      <div className="os-container grid min-[996px]:grid-cols-12">
        <div className="min-[996px]:col-span-5">
          <div className="flex flex-col gap-5 px-[var(--cell)] py-10 min-[996px]:sticky min-[996px]:top-[var(--nav-h)]">
            <SectionHeading accent="goes." className="pb-2">
              Where your money
            </SectionHeading>
            <Reveal as="p" delay={90} className="os-read">
              <b>Sponsorships are paid through GitHub Sponsors</b> to {SPONSOR_RECIPIENT.name} (
              <TextLink href={`https://github.com/${SPONSOR_RECIPIENT.handle}`} inline>
                @{SPONSOR_RECIPIENT.handle}
              </TextLink>
              ), {SPONSOR_RECIPIENT.role}, and pay for keeping OpenStock free.
            </Reveal>
          </div>
        </div>
        <ol className="max-[995px]:border-t max-[995px]:border-[var(--line)] min-[996px]:col-span-7 min-[996px]:border-l min-[996px]:border-[var(--line)]">
          {FUNDING_USES.map((use, index) => (
            <li key={use.label} className={`os-cell grid grid-cols-[40px_1fr] gap-x-2 py-6 ${index > 0 ? "os-rule-t" : ""}`}>
              <span className="os-mono pt-1 text-[var(--accent)]">{String(index + 1).padStart(2, "0")}</span>
              <span>
                <h3 className="os-h4">{use.label}</h3>
                <p className={`mt-1 os-desc`}>{use.detail}</p>
              </span>
            </li>
          ))}
        </ol>
      </div>
      <div className="os-container os-rule-t os-rule-b grid min-[996px]:grid-cols-2">
        <div className="os-cell py-8">
          <Reveal>
            <h3 className="os-h4">OpenStock Cloud will pay for hosting</h3>
            <p className={`mt-3 os-desc`}>
              Cloud ($5 a month, coming soon) adds live quotes and price alerts. Its subscribers will cover the servers, database and market data the hosted app needs, so the free site stays online without depending on donations.
            </p>
          </Reveal>
        </div>
        <div className="os-cell py-8 max-[995px]:border-t max-[995px]:border-[var(--line)] min-[996px]:border-l min-[996px]:border-[var(--line)]">
          <Reveal delay={90}>
            <h3 className="os-h4">Sponsors keep the community moving</h3>
            <p className={`mt-3 os-desc`}>
              Sponsorships pay for the time behind OpenStock: reviewing community pull requests, fixing bugs and shipping features at the pace {REGISTERED_USERS} people expect, with the core free for everyone.
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function Placements() {
  return (
    <section className="os-section">
      <SectionDivider index={4} total={5} label="Placements" />
      <div className="os-container">
        <div className="os-head">
          <SectionHeading accent="shows up." className="pb-2">
            Where your name
          </SectionHeading>
        </div>
      </div>
      <div className="os-container os-rule-t os-rule-b">
        {/* On a phone the table scrolls inside this box, and the page stays put. */}
        <div role="region" aria-label="Placements by tier" tabIndex={0} className="relative overflow-x-auto -outline-offset-2!">
          <table className="w-full min-w-[560px] border-collapse text-base">
            <thead>
              <tr>
                <th scope="col" className="px-[var(--cell)] py-4 text-left font-medium">
                  Placement
                </th>
                {SPONSOR_TIERS.map((tier) => (
                  <th key={tier.id} scope="col" className="w-[13%] border-l border-[var(--line)] px-3 py-4 text-center font-medium">
                    <TierTag tier={tier.id} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PLACEMENTS.map(({ label, from }) => (
                <tr key={label} className="os-row-hover border-t border-[var(--line)]">
                  <th scope="row" className="px-[var(--cell)] py-4 text-left font-normal">
                    {label}
                  </th>
                  {SPONSOR_TIERS.map((tier, index) => {
                    const included = index >= SPONSOR_TIERS.findIndex((each) => each.id === from);
                    return (
                      <td key={tier.id} className="border-l border-[var(--line)] px-3 py-4 text-center">
                        {included ? <CheckIcon className="mx-auto size-4 text-[var(--accent)]" /> : <span aria-hidden="true" className="mx-auto block h-px w-3 bg-[var(--line-strong)]" />}
                        <span className="sr-only">{included ? "Included" : "Not included"}</span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section className="os-section">
      <SectionDivider index={5} total={5} label="Contact" />
      <div className="os-container">
        <div className="os-head">
          <SectionHeading accent="us." className="pb-2">
            How to reach
          </SectionHeading>
        </div>
      </div>
      <div className="os-container os-rule-t os-rule-b">
        <ul className={`${BOARD} min-[996px]:grid-cols-3`}>
          {FAQ.map((faq, index) => (
            <li key={faq.ask} className={`${CELL} p-[var(--cell)]`}>
              <Reveal delay={index * 80}>
                <h3 className="os-h4">{faq.ask}</h3>
                <p className={`mt-3 os-desc`}>{faq.answer}</p>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
      <div className="os-container os-cell os-rule-b flex flex-col items-start gap-6 py-8 min-[768px]:flex-row min-[768px]:items-center min-[768px]:justify-between">
        <Reveal as="p" className="os-read min-w-0">
          <b>Write to us.</b>{" "}
          <TextLink href={LINKS.sponsorEmail} inline className="[overflow-wrap:anywhere]">
            {SPONSOR_CONTACT_EMAIL}
          </TextLink>
        </Reveal>
        <Button href={LINKS.sponsorEmail}>Talk with us</Button>
      </div>
    </section>
  );
}

export default function SponsorPage({ repo }: { readonly repo: Repo }) {
  return (
    <>
      <PageHead
        title="Back free"
        accent="market data."
        lead={
          <>
            <b>OpenStock is an open-source market terminal.</b> Sponsors keep it free and independent for everyone who can’t pay for a terminal.
          </>
        }
      >
        <Button href="#tiers">
          <HeartIcon />
          Become a sponsor
        </Button>
        <Button href={LINKS.sponsorEmail} variant="secondary">
          Talk with us
        </Button>
      </PageHead>
      <Slots repo={repo} />
      <Backers />
      <Tiers />
      <Money />
      <Placements />
      <Contact />
    </>
  );
}
