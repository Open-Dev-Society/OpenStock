import { Fragment } from "react";
import { ArrowDown, Check, Minus } from "lucide-react";
import Pair from "@/components/site/legacy/Pair";
import RailSection from "@/components/site/legacy/RailSection";
import { Accent, Board, Button, DotFigure, Heading, Kicker, Lede, LinkArrow, ProductCard, cx } from "@/components/site/legacy/primitives";
import SponsorLink from "@/components/sponsors/SponsorLink";
import { OpenSlotTile, openSlots } from "@/components/site/sponsor-bits";
import { Avatar, Head, MAILTO, SponsorLogo, tierName } from "@/components/site-pages/community/shared";
import { DISCORD_URL, sponsorCheckoutUrl } from "@/lib/constants";
import { formatCount, type getRepoStats } from "@/lib/github";
import {
  ACTIVE_SPONSORS,
  FUNDING_USES,
  PREVIOUS_SPONSORS,
  PREVIOUS_SUPPORTERS,
  REGISTERED_USERS,
  SPONSOR_GOAL,
  SPONSOR_RECIPIENT,
  SPONSOR_TIERS,
  type SponsorTierId,
} from "@/lib/sponsors";

type Repo = Awaited<ReturnType<typeof getRepoStats>>;

// Where each tier shows up. Mirrors the perks in lib/sponsors.ts.
const PLACEMENTS: { label: string; from: SponsorTierId }[] = [
  { label: "Name in the README sponsor list", from: "backer" },
  { label: "Name and avatar on the sponsor wall", from: "supporter" },
  { label: "Logo in the footer of every public page", from: "company" },
  { label: "Logo in the README", from: "company" },
  { label: "Logo on the landing page", from: "partner" },
  { label: "Sponsor slot in the app sidebar", from: "partner" },
];
const TIER_ORDER: SponsorTierId[] = ["backer", "supporter", "company", "partner"];

const FAQ = [
  ["How do I pay?", "Through GitHub Sponsors, by card or PayPal. Pick a monthly amount or give once."],
  ["Can I stop?", "Yes, any time from your GitHub Sponsors settings."],
  ["Can we sponsor as a company?", "Yes. Sponsor from your organisation’s GitHub account, then send us your logo and link. For invoices or a custom deal, talk with us."],
];

export function SponsorHero({ repo }: { repo: Repo }) {
  const goalPercent = Math.min(100, (SPONSOR_GOAL.current / SPONSOR_GOAL.target) * 100);
  const stats = repo
    ? [
        ["Users", REGISTERED_USERS.replace(",000", "K")],
        ["Stars", formatCount(repo.stars)],
        ["Forks", formatCount(repo.forks)],
      ]
    : [];
  return (
    <RailSection line={false} className="pb-[var(--sec-bottom)] pt-[40px] md:pt-[56px]">
      <div className="ok-wrap">
        <Pair
          split={[660, 539]}
          fill="right"
          left={
            <div className="flex h-full flex-col">
              <Kicker live>Open for sponsors</Kicker>
              <Heading as="h1" size="h1" className="mt-[16px]">
                Back free <Accent>market data.</Accent>
              </Heading>
              <Lede className="mt-[24px] max-w-[500px]">
                OpenStock is an open-source market terminal used by {REGISTERED_USERS} registered people
                {repo ? `, with ${formatCount(repo.stars)} stars on GitHub` : ""}. Sponsors keep it free and independent for everyone who can’t pay for a terminal.
              </Lede>
              <div className="mt-[32px] flex flex-wrap gap-[16px] lg:mt-auto lg:pt-[32px]">
                <Button href="#tiers" variant="accent" arrow={false}>
                  See tiers <ArrowDown aria-hidden />
                </Button>
                <Button href={MAILTO} variant="outline">
                  Talk with us
                </Button>
              </div>
            </div>
          }
          right={
            <div className="flex h-full flex-col justify-center">
              <ProductCard cardClassName="flex flex-col gap-[16px] p-[20px]">
                <div className="flex items-baseline justify-between gap-[12px]">
                  <p className="ok-axis">Goal</p>
                  <p className="ok-meta ok-num">
                    {SPONSOR_GOAL.current} of {SPONSOR_GOAL.target.toLocaleString("en-US")}
                  </p>
                </div>
                <p className="ok-ui-title">
                  {SPONSOR_GOAL.target.toLocaleString("en-US")} {SPONSOR_GOAL.label}
                </p>
                <div
                  className="h-[10px] overflow-hidden rounded-full bg-[var(--tab-track)]"
                  role="progressbar"
                  aria-label="Monthly sponsors"
                  aria-valuenow={SPONSOR_GOAL.current}
                  aria-valuemin={0}
                  aria-valuemax={SPONSOR_GOAL.target}
                >
                  <div className="h-full rounded-full bg-[var(--accent)]" style={{ width: `max(${goalPercent}%, 6px)` }} />
                </div>
                {stats.length > 0 && (
                  <dl className="grid grid-cols-3 gap-[8px]">
                    {stats.map(([label, value]) => (
                      <div key={label} className="rounded-[12px] bg-[var(--tab-track)] px-[12px] py-[12px]">
                        <dt className="ok-axis">{label}</dt>
                        <dd className="ok-num mt-[4px] text-[22px] font-semibold leading-[28px] tracking-[-0.02em] text-[var(--ink)] sm:text-[26px] sm:leading-[32px]">
                          {value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
              </ProductCard>
            </div>
          }
        />
      </div>
    </RailSection>
  );
}

// Current sponsors first and large, then everyone who used to back us, quieter. One surface, equal cards.
export function BackedBy() {
  return (
    <RailSection id="sponsors" className="ok-section scroll-mt-[96px]">
      <div className="ok-wrap">
        <Head id="backed-h" kicker="Backed by" title={<>The people and companies <Accent>keeping it free</Accent></>} />

        {ACTIVE_SPONSORS.length > 0 && (
          <ul className="relative z-[2] grid gap-[12px] sm:grid-cols-2 lg:grid-cols-3" aria-labelledby="backed-h">
            {ACTIVE_SPONSORS.map((sponsor, i) => (
              <Fragment key={sponsor.slug}>
              <li className="min-w-0">
                <SponsorLink
                  sponsor={sponsor}
                  placement="sponsor-page"
                  className="group flex h-full flex-col overflow-hidden rounded-[var(--r-card)] border border-[var(--hairline-strong)] bg-[var(--bg)] transition-colors duration-150 hover:border-[var(--accent)]"
                >
                  <span className="flex h-[112px] items-center justify-center border-b border-[var(--hairline)] px-[20px]">
                    <SponsorLogo sponsor={sponsor} />
                  </span>
                  <span className="flex flex-1 flex-col gap-[14px] p-[20px]">
                    <span className="ok-chip !text-[var(--muted)]">{tierName(sponsor.tier)}</span>
                    {sponsor.blurb && <span className="ok-body">{sponsor.blurb}</span>}
                    <span className="ok-ui mt-auto inline-flex items-center gap-[6px] text-[var(--muted)] transition-colors group-hover:text-[var(--accent)]">
                      Visit {sponsor.name} <LinkArrow external />
                    </span>
                  </span>
                </SponsorLink>
              </li>
              {/* the Partner tier's open slots right after the last Partner */}
              {sponsor.tier === "partner" && ACTIVE_SPONSORS[i + 1]?.tier !== "partner" &&
                Array.from({ length: openSlots("partner") }, (_, k) => (
                  <li key={`open-partner-${k}`} className="min-w-0">
                    <OpenSlotTile tier="partner" named className="h-full min-h-[240px] !rounded-[var(--r-card)]" />
                  </li>
                ))}
              </Fragment>
            ))}
            {/* Company has no slot limit: open Company cards fill the last row of three */}
            {Array.from({ length: (3 - ((ACTIVE_SPONSORS.length + openSlots("partner")) % 3)) % 3 }, (_, k) => (
              <li key={`open-company-${k}`} className="min-w-0 max-lg:hidden">
                <OpenSlotTile tier="company" named className="h-full min-h-[240px] !rounded-[var(--r-card)]" />
              </li>
            ))}
          </ul>
        )}

        {(PREVIOUS_SPONSORS.length > 0 || PREVIOUS_SUPPORTERS.length > 0) && (
          <div className="relative z-[2] mt-[40px]">
            <p className="ok-chip !text-[var(--muted)]">Previously backed by</p>
            <ul className="mt-[16px] grid gap-[12px] sm:grid-cols-2 lg:grid-cols-3">
              {PREVIOUS_SPONSORS.map((sponsor) => (
                <li key={sponsor.slug} className="min-w-0">
                  <a href={sponsor.url} target="_blank" rel="noreferrer" className="flex h-[64px] items-center justify-between gap-[12px] rounded-[12px] border border-[var(--hairline)] px-[16px] transition-colors hover:border-[var(--hairline-strong)]">
                    <SponsorLogo sponsor={sponsor} size="sm" past />
                    <span className="ok-meta ok-num shrink-0">
                      Past {tierName(sponsor.tier).toLowerCase()}
                      {sponsor.period ? ` · ${sponsor.period}` : ""}
                    </span>
                  </a>
                </li>
              ))}
              {PREVIOUS_SUPPORTERS.map(({ name, login }) => (
                <li key={login} className="min-w-0">
                  <a href={`https://github.com/${login}`} target="_blank" rel="noreferrer" className="flex h-[64px] items-center justify-between gap-[12px] rounded-[12px] border border-[var(--hairline)] px-[16px] transition-colors hover:border-[var(--hairline-strong)]">
                    <span className="flex min-w-0 items-center gap-[10px]">
                      <Avatar login={login} />
                      <span className="ok-ui truncate !text-[var(--body)]">{name}</span>
                    </span>
                    <span className="ok-meta shrink-0">Past supporter</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </RailSection>
  );
}

export function Tiers() {
  return (
    <RailSection id="tiers" className="ok-section scroll-mt-[96px]">
      <div className="ok-wrap">
        <Head id="tiers-h" kicker="Monthly" title={<>Pick a <Accent>tier.</Accent></>} />

        <Board cols={4} aria-labelledby="tiers-h">
          {SPONSOR_TIERS.map((tier) => {
            const filled = ACTIVE_SPONSORS.filter((s) => s.tier === tier.id).length;
            const taken = tier.slots ? filled >= tier.slots : false;
            return (
              <article key={tier.id} className={cx("flex flex-col gap-[20px] p-[24px]", tier.featured && "fill")} aria-labelledby={`tier-${tier.id}`}>
                <div className="flex flex-col items-start gap-[10px]">
                  <h3 id={`tier-${tier.id}`} className="ok-title scroll-mt-[120px]">
                    {tier.name}
                  </h3>
                  {/* a row every tier keeps, tagged or not, so the prices line up */}
                  <div className="flex flex-wrap items-center gap-[8px] max-sm:empty:hidden sm:min-h-[22px]">
                    {tier.featured && <span className="ok-pill">Best for teams</span>}
                    {tier.slots && (
                      <span className={cx("ok-pill", taken && "!bg-[var(--tab-track)] !text-[var(--muted)]")}>{taken ? "All taken" : `${tier.slots - filled} of ${tier.slots} open`}</span>
                    )}
                  </div>
                </div>
                <div className="flex items-end gap-[8px]">
                  <DotFigure>${tier.monthly}</DotFigure>
                  <span className="ok-meta pb-[6px]">/month</span>
                </div>
                <p className="ok-body">{tier.blurb}</p>
                <ul className="flex flex-col gap-[10px]">
                  {tier.perks.map((perk) => (
                    <li key={perk} className="ok-ui flex gap-[10px]">
                      <Check className="mt-[3px] size-[16px] flex-none text-[var(--accent)]" aria-hidden />
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  href={taken ? MAILTO : sponsorCheckoutUrl(tier.monthly)}
                  variant="accent"
                  className="mt-auto w-full"
                >
                  {taken ? "Join the waitlist" : `Sponsor $${tier.monthly}/month`}
                </Button>
              </article>
            );
          })}
        </Board>

        <Pair
          className="mt-[24px]"
          split={[600, 599]}
          fill="right"
          left={
            <div className="flex h-full flex-col">
              <h3 className="ok-title">Give once</h3>
              <p className="ok-body mt-[12px] max-w-[420px]">Any amount, one time, through GitHub Sponsors.</p>
              <div className="mt-[24px] lg:mt-auto lg:pt-[24px]">
                <Button href={sponsorCheckoutUrl(undefined, "one-time")} variant="accent">
                  Give once
                </Button>
              </div>
            </div>
          }
          right={
            <div className="flex h-full flex-col">
              <h3 className="ok-title">Something else in mind?</h3>
              <p className="ok-body mt-[12px] max-w-[420px]">Data or infrastructure credits, a custom placement or a partnership.</p>
              <div className="mt-[24px] flex flex-wrap gap-[16px] lg:mt-auto lg:pt-[24px]">
                <Button href={MAILTO} variant="accent">
                  Talk with us
                </Button>
                <Button href={DISCORD_URL} variant="outline">
                  Discord
                </Button>
              </div>
            </div>
          }
        />
      </div>
    </RailSection>
  );
}

export function Transparency() {
  const fundingTotal = FUNDING_USES.reduce((sum, use) => sum + (use.monthly ?? 0), 0);
  return (
    <RailSection className="ok-section" aria-labelledby="money-h">
      <div className="ok-wrap">
        <Head
          id="money-h"
          kicker="Transparency"
          title={<>Where your <Accent>money goes</Accent></>}
          className="!max-w-[820px]"
          lede={
            <>
              Sponsorships are paid through GitHub Sponsors to {SPONSOR_RECIPIENT.name} (
              <a href={`https://github.com/${SPONSOR_RECIPIENT.handle}`} target="_blank" rel="noreferrer" className="ok-link">
                @{SPONSOR_RECIPIENT.handle}
              </a>
              ), {SPONSOR_RECIPIENT.role}, and pay for keeping OpenStock free:
            </>
          }
        />

        <Pair
          split={[700, 499]}
          fill="right"
          left={
            <ol className="flex flex-col" aria-label="Where sponsorships go">
              {FUNDING_USES.map((use, i) => (
                <li
                  key={use.label}
                  className={cx("grid gap-x-[16px] gap-y-[4px] py-[16px] sm:grid-cols-[36px_140px_minmax(0,1fr)_auto] sm:items-baseline", i > 0 ? "border-t border-[var(--hairline-strong)]" : "pt-0")}
                >
                  <span className="ok-num font-[family-name:var(--font-mono)] text-[13px] leading-[24px] text-[var(--muted)]" aria-hidden>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="ok-ui-title !text-[17px] !leading-[24px]">{use.label}</span>
                  <span className="ok-body">{use.detail}</span>
                  {fundingTotal > 0 && (
                    <span className="ok-ui ok-num sm:text-right">{use.monthly ? `$${use.monthly}/mo · ${Math.round((use.monthly / fundingTotal) * 100)}%` : <Minus className="size-[16px] text-[var(--muted)] sm:ml-auto" aria-label="No fixed cost" />}</span>
                  )}
                </li>
              ))}
            </ol>
          }
          right={
            <div className="flex h-full flex-col gap-[24px]">
              <div>
                <h3 className="ok-title">OpenStock Cloud will pay for hosting</h3>
                <p className="ok-body mt-[12px]">
                  Cloud ($5 a month, coming soon) adds live quotes and price alerts. Its subscribers will cover the servers, database and market data the hosted app needs, so the free site stays online without depending on donations.
                </p>
              </div>
              <div className="border-t border-[var(--hairline-strong)] pt-[24px]">
                <h3 className="ok-title">Sponsors keep the community moving</h3>
                <p className="ok-body mt-[12px]">
                  Sponsorships pay for the time behind OpenStock: reviewing community pull requests, fixing bugs and shipping features at the pace {REGISTERED_USERS} people expect, with the core free for everyone.
                </p>
              </div>
            </div>
          }
        />
        {fundingTotal > 0 && (
          <p className="ok-lead ok-num mt-[24px]">
            {FUNDING_USES.every((use) => use.monthly) ? "Running OpenStock costs about " : "Known costs so far: "}
            <b className="font-normal text-[var(--accent)]">${fundingTotal} a month</b>.
          </p>
        )}
      </div>
    </RailSection>
  );
}

export function Placements() {
  return (
    <RailSection className="ok-section" aria-labelledby="placements-h">
      <div className="ok-wrap">
        <Head id="placements-h" kicker="Placements" title={<>Where your <Accent>name shows up</Accent></>} />
        <div className="relative z-[2] overflow-x-auto rounded-[var(--r-card)] border border-[var(--hairline-strong)] bg-[var(--bg)]" tabIndex={0} role="region" aria-label="Placements by tier">
          <table className="w-full min-w-[620px] border-collapse">
            <thead>
              <tr className="border-b border-[var(--hairline-strong)]">
                <th scope="col" className="ok-chip px-[20px] py-[14px] text-start !text-[var(--muted)]">
                  Placement
                </th>
                {TIER_ORDER.map((id) => (
                  <th key={id} scope="col" className="px-[20px] py-[14px] text-center text-[14px] font-semibold leading-[20px] text-[var(--ink)]">
                    {tierName(id)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PLACEMENTS.map(({ label, from }) => (
                <tr key={label} className="border-t border-[var(--hairline)] first:border-t-0">
                  <th scope="row" className="ok-ui min-w-[210px] px-[20px] py-[14px] text-start font-normal">
                    {label}
                  </th>
                  {TIER_ORDER.map((id) => (
                    <td key={id} className="px-[20px] py-[14px] text-center">
                      {TIER_ORDER.indexOf(id) >= TIER_ORDER.indexOf(from) ? (
                        <Check className="mx-auto size-[18px] text-[var(--accent)]" strokeWidth={2.5} aria-label="Included" />
                      ) : (
                        <Minus className="mx-auto size-[18px] text-[var(--hairline-strong)]" aria-label="Not included" />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </RailSection>
  );
}

export function SponsorFaq() {
  return (
    <RailSection className="ok-section" aria-label="Questions">
      <div className="ok-wrap">
        <Board cols={3}>
          {FAQ.map(([q, a]) => (
            <div key={q} className="p-[24px]">
              <h3 className="ok-title">{q}</h3>
              <p className="ok-body mt-[12px]">{a}</p>
            </div>
          ))}
        </Board>
      </div>
    </RailSection>
  );
}
