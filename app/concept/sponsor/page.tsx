// Plain <img> for sponsor logos and GitHub avatars, as the real page draws them.
/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import { Check, Minus } from "lucide-react";
import FusionRoot from "@/components/concept/fusion-kit/FusionRoot";
import Header from "@/components/concept/fusion-kit/Header";
import Footer from "@/components/concept/fusion-kit/Footer";
import Pair from "@/components/concept/fusion-kit/Pair";
import { Accent, Button, DotFigure, Heading, Lede, ProductCard } from "@/components/concept/fusion-kit/primitives";
import { Kicker } from "@/components/concept/redesign-community/PageTop";
import SponsorLink from "@/components/sponsors/SponsorLink";
import { getRepoStats, formatCount } from "@/lib/github";
import { DISCORD_URL, sponsorCheckoutUrl } from "@/lib/constants";
import {
  ACTIVE_SPONSORS,
  FUNDING_USES,
  PREVIOUS_SPONSORS,
  PREVIOUS_SUPPORTERS,
  REGISTERED_USERS,
  SPONSOR_CONTACT_EMAIL,
  SPONSOR_GOAL,
  SPONSOR_RECIPIENT,
  SPONSOR_TIERS,
  TIER_COLOR,
  type Sponsor,
  type SponsorTierId,
} from "@/lib/sponsors";

// A design concept of /sponsor: not linked from the site and kept out of search
export const metadata: Metadata = {
  title: "Sponsor OpenStock · Fusion concept",
  description: "Back free, open-source market data. Monthly tiers, one-time gifts, or talk with us about a partnership.",
  robots: { index: false, follow: false },
};

const MAILTO = `mailto:${SPONSOR_CONTACT_EMAIL}?subject=Sponsoring%20OpenStock`;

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
  [
    "Can we sponsor as a company?",
    "Yes. Sponsor from your organisation’s GitHub account, then send us your logo and link. For invoices or a custom deal, talk with us.",
  ],
];

const tierName = (id?: SponsorTierId) => SPONSOR_TIERS.find((t) => t.id === id)?.name ?? "Sponsor";

// The tier's own colour, the one hue besides cobalt: a strip under a sponsor's logo, a swatch by a tier's name
const TierStrip = ({ tier }: { tier: SponsorTierId }) => (
  <div className="h-2 border-y-2 border-black" style={{ background: TIER_COLOR[tier] }} aria-hidden="true" />
);
const Swatch = ({ tier }: { tier: SponsorTierId }) => (
  <span className="inline-block size-2.5 shrink-0 border border-black" style={{ background: TIER_COLOR[tier] }} aria-hidden="true" />
);

// Logos are drawn white for dark grounds; an icon-only mark gets the name beside it
const SponsorLogo = ({ sponsor, className = "h-9" }: { sponsor: Sponsor; className?: string }) => (
  <span className="flex min-w-0 items-center gap-3">
    {sponsor.logo && (
      <img src={sponsor.logo} alt={sponsor.iconOnly ? "" : sponsor.name} loading="lazy" className={`${className} w-auto min-w-0 max-w-[min(200px,100%)] object-contain object-left`} />
    )}
    {(!sponsor.logo || sponsor.iconOnly) && (
      <span className="font-[family-name:var(--font-display)] text-[28px] leading-[28px] text-white">{sponsor.name}</span>
    )}
  </span>
);

function Hero({ repo }: { repo: Awaited<ReturnType<typeof getRepoStats>> }) {
  const goalPercent = Math.min(100, (SPONSOR_GOAL.current / SPONSOR_GOAL.target) * 100);
  const stats = repo
    ? [
        ["Users", REGISTERED_USERS.replace(",000", "K")],
        ["Stars", formatCount(repo.stars)],
        ["Forks", formatCount(repo.forks)],
      ]
    : [];
  return (
    <section className="bg-[var(--bg)] pb-[var(--sec-bottom)] pt-10 md:pt-14">
      <div className="ok-wrap">
        <Pair
          split={[660, 539]}
          lean="fwd"
          fill="right"
          tone={{ side: "right", corner: "bl" }}
          left={
            <div className="flex h-full flex-col">
              <Kicker live>Open for sponsors</Kicker>
              <Heading as="h1" size="h1" className="mt-4">
                Back free
                <br />
                <Accent>market data.</Accent>
              </Heading>
              <Lede className="mt-6 max-w-[500px]">
                OpenStock is an open-source market terminal used by {REGISTERED_USERS} registered people
                {repo ? `, with ${formatCount(repo.stars)} stars on GitHub` : ""}. Sponsors keep it free and independent for everyone who can’t pay for a
                terminal.
              </Lede>
              <div className="mt-8 flex flex-wrap gap-4 lg:mt-auto lg:pt-8">
                <Button href="#tiers" variant="dark">
                  See tiers ↓
                </Button>
                <Button href={MAILTO} variant="light">
                  Talk with us →
                </Button>
              </div>
            </div>
          }
          right={
            <div className="flex h-full flex-col justify-center">
              <ProductCard cardClassName="flex flex-col gap-4 p-5">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="ok-axis">Goal</p>
                  <p className="ok-meta po-num">
                    {SPONSOR_GOAL.current} of {SPONSOR_GOAL.target.toLocaleString("en-US")}
                  </p>
                </div>
                <p className="ok-ui-title">
                  {SPONSOR_GOAL.target.toLocaleString("en-US")} {SPONSOR_GOAL.label}
                </p>
                <div
                  className="h-2.5 overflow-hidden rounded-full bg-[var(--tint-1)]"
                  role="progressbar"
                  aria-label="Monthly sponsors"
                  aria-valuenow={SPONSOR_GOAL.current}
                  aria-valuemin={0}
                  aria-valuemax={SPONSOR_GOAL.target}
                >
                  <div className="h-full rounded-full bg-[var(--accent)]" style={{ width: `max(${goalPercent}%, 6px)` }} />
                </div>
                {stats.length > 0 && (
                  <dl className="grid grid-cols-3 gap-2">
                    {stats.map(([label, value]) => (
                      <div key={label} className="rounded-[12px] bg-[var(--tint-1)] px-3 py-3">
                        <dt className="ok-axis">{label}</dt>
                        <dd className="mt-1 font-[family-name:var(--font-data)] text-[24px] font-black leading-[28px] tracking-[-1px] text-[var(--accent)] sm:text-[30px] sm:leading-[32px]">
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
    </section>
  );
}

// Current sponsors first and large, then everyone who used to back us, quieter
function BackedBy() {
  return (
    <section id="backed-by" className="ok-section scroll-mt-20 bg-[var(--bg)]" aria-labelledby="backed-h">
      <div className="ok-wrap">
        <Kicker>Backed by</Kicker>
        <Heading id="backed-h" className="mt-3">
          The people and companies <Accent>keeping it free</Accent>
        </Heading>

        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 [&>li]:min-w-0">
          {ACTIVE_SPONSORS.map((sponsor) => {
            const tier = sponsor.tier ?? "company";
            return (
              <li key={sponsor.slug}>
                <SponsorLink
                  sponsor={sponsor}
                  placement="sponsor-page"
                  className="group flex h-full flex-col border-2 border-black bg-white transition-transform duration-150 ease-out hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                >
                  <div className="flex h-[120px] items-center justify-between gap-4 bg-black px-5 sm:px-6">
                    <SponsorLogo sponsor={sponsor} />
                    <span className="ok-chip shrink-0" style={{ color: TIER_COLOR[tier] }}>
                      {tierName(sponsor.tier)}
                    </span>
                  </div>
                  <TierStrip tier={tier} />
                  <div className="flex flex-1 flex-col gap-4 p-6">
                    {sponsor.blurb && <p className="ok-body">{sponsor.blurb}</p>}
                    <span className="ok-ui mt-auto text-[var(--accent)] underline underline-offset-4">Visit {sponsor.name} ↗</span>
                  </div>
                </SponsorLink>
              </li>
            );
          })}
          <li>
            <a href="#tiers" className="cm-slot flex h-full min-h-[220px] flex-col justify-between gap-4 border-2 border-dashed border-black p-6 text-black">
              <span className="ok-chip">Open</span>
              <span>
                <span className="ok-title block">Your logo here</span>
                <span className="ok-ui mt-2 block text-[var(--accent)] underline underline-offset-4">Pick a tier ↓</span>
              </span>
            </a>
          </li>
        </ul>

        {(PREVIOUS_SPONSORS.length > 0 || PREVIOUS_SUPPORTERS.length > 0) && (
          <div className="mt-6 border-2 border-black bg-[var(--panel-fill)] p-6">
            <p className="ok-chip text-[var(--muted)]">Previously backed by</p>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {PREVIOUS_SPONSORS.map((sponsor) => (
                <li key={sponsor.slug}>
                  <a
                    href={sponsor.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex h-16 items-center justify-between gap-3 bg-black px-4 transition-opacity hover:opacity-90"
                  >
                    <span className="opacity-60 grayscale">
                      <SponsorLogo sponsor={sponsor} className="h-6" />
                    </span>
                    <span className="ok-chip shrink-0 !text-white/60">
                      Past {tierName(sponsor.tier).toLowerCase()}
                      {sponsor.period ? ` · ${sponsor.period}` : ""}
                    </span>
                  </a>
                </li>
              ))}
              {PREVIOUS_SUPPORTERS.map(({ name, login }) => (
                <li key={login}>
                  <a
                    href={`https://github.com/${login}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex h-16 items-center justify-between gap-3 bg-black px-4 transition-opacity hover:opacity-90"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <img
                        src={`https://github.com/${login}.png?size=64`}
                        alt=""
                        width={32}
                        height={32}
                        loading="lazy"
                        className="size-8 shrink-0 rounded-full opacity-80 grayscale"
                      />
                      <span className="ok-ui truncate !text-white/80">{name}</span>
                    </span>
                    <span className="ok-chip shrink-0 !text-white/60">Past supporter</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}

function Tiers() {
  return (
    <section id="tiers" className="ok-section scroll-mt-20 bg-[var(--bg)]" aria-labelledby="tiers-h">
      <div className="ok-wrap">
        <Kicker>Monthly</Kicker>
        <Heading id="tiers-h" className="mt-3">
          Pick a <Accent>tier.</Accent>
        </Heading>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {SPONSOR_TIERS.map((tier) => {
            const filled = ACTIVE_SPONSORS.filter((s) => s.tier === tier.id).length;
            const taken = tier.slots ? filled >= tier.slots : false;
            return (
              <article
                key={tier.id}
                className={`flex flex-col border-2 border-black bg-white ${tier.featured ? "shadow-[-6px_6px_0_0_#000000]" : ""}`}
                aria-labelledby={`tier-${tier.id}`}
              >
                <div className="h-2" style={{ background: TIER_COLOR[tier.id] }} aria-hidden="true" />
                <div className="flex flex-1 flex-col gap-5 border-t-2 border-black p-6">
                  <div className="flex flex-col items-start gap-2">
                    <h3 id={`tier-${tier.id}`} className="ok-title">
                      {tier.name}
                    </h3>
                    {/* a row every tier keeps, tagged or not, so the prices line up */}
                    <div className="flex flex-wrap items-center gap-2 max-sm:empty:hidden sm:min-h-[26px]">
                      {tier.featured && <span className="ok-chip bg-black px-2 py-1 !text-white">Best for teams</span>}
                      {tier.slots && (
                        <span
                          className={`ok-chip border-2 px-2 py-0.5 ${taken ? "border-black/30 !text-[var(--muted)]" : "border-[var(--accent)] !text-[var(--accent)]"}`}
                        >
                          {taken ? "All taken" : `${tier.slots - filled} of ${tier.slots} open`}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-end gap-2">
                    <DotFigure className="!text-[56px] !leading-[56px]">${tier.monthly}</DotFigure>
                    <span className="ok-meta pb-1.5">/month</span>
                  </div>
                  <p className="ok-body">{tier.blurb}</p>
                  <ul className="flex flex-col gap-2.5">
                    {tier.perks.map((perk) => (
                      <li key={perk} className="ok-ui flex gap-2.5">
                        <Check className="mt-[3px] size-4 flex-none text-[var(--accent)]" aria-hidden="true" />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                  <Button
                    href={taken ? MAILTO : sponsorCheckoutUrl(tier.monthly)}
                    target={taken ? undefined : "_blank"}
                    rel="noreferrer"
                    variant={tier.featured ? "cobalt" : "light"}
                    className="mt-auto justify-center"
                  >
                    {taken ? "Join the waitlist" : `Sponsor $${tier.monthly}/month ↗`}
                  </Button>
                </div>
              </article>
            );
          })}
        </div>

        <Pair
          className="mt-6"
          split={[600, 599]}
          lean="back"
          fill="right"
          left={
            <div className="flex h-full flex-col">
              <h3 className="ok-title">Give once</h3>
              <p className="ok-body mt-3 max-w-[420px]">Any amount, one time, through GitHub Sponsors.</p>
              <div className="mt-6 lg:mt-auto lg:pt-6">
                <Button href={sponsorCheckoutUrl(undefined, "one-time")} target="_blank" rel="noreferrer" variant="light">
                  Give once ↗
                </Button>
              </div>
            </div>
          }
          right={
            <div className="flex h-full flex-col">
              <h3 className="ok-title">Something else in mind?</h3>
              <p className="ok-body mt-3 max-w-[420px]">Data or infrastructure credits, a custom placement or a partnership.</p>
              <div className="mt-6 flex flex-wrap gap-4 lg:mt-auto lg:pt-6">
                <Button href={MAILTO} variant="dark">
                  Talk with us →
                </Button>
                <Button href={DISCORD_URL} target="_blank" rel="noreferrer" variant="light">
                  Discord ↗
                </Button>
              </div>
            </div>
          }
        />
      </div>
    </section>
  );
}

function Transparency() {
  const fundingTotal = FUNDING_USES.reduce((sum, use) => sum + (use.monthly ?? 0), 0);
  return (
    <section className="ok-section bg-[var(--bg)]" aria-labelledby="money-h">
      <div className="ok-wrap">
        <Kicker>Transparency</Kicker>
        <Heading id="money-h" className="mt-3">
          Where your <Accent>money goes</Accent>
        </Heading>
        <Lede className="mt-4 max-w-[720px]">
          Sponsorships are paid through GitHub Sponsors to {SPONSOR_RECIPIENT.name} (
          <a
            href={`https://github.com/${SPONSOR_RECIPIENT.handle}`}
            target="_blank"
            rel="noreferrer"
            className="text-[var(--accent)] underline underline-offset-4"
          >
            @{SPONSOR_RECIPIENT.handle}
          </a>
          ), {SPONSOR_RECIPIENT.role}, and pay for keeping OpenStock free:
        </Lede>

        <Pair
          className="mt-8"
          split={[700, 499]}
          lean="fwd"
          dark="right"
          left={
            <ol className="flex flex-col" aria-label="Where sponsorships go">
              {FUNDING_USES.map((use, i) => (
                <li
                  key={use.label}
                  className={`grid gap-x-4 gap-y-1 py-4 sm:grid-cols-[40px_150px_minmax(0,1fr)_auto] sm:items-baseline ${i > 0 ? "border-t-2 border-black" : "pt-0"}`}
                >
                  <span className="font-[family-name:var(--font-data)] text-[19px] font-black leading-[24px] text-[var(--accent)]" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="font-[family-name:var(--font-display)] text-[26px] leading-[26px] text-black">{use.label}</span>
                  <span className="ok-body">{use.detail}</span>
                  {fundingTotal > 0 && (
                    <span className="ok-ui po-num text-right font-[450]">
                      {use.monthly ? `$${use.monthly}/mo · ${Math.round((use.monthly / fundingTotal) * 100)}%` : "—"}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          }
          right={
            <div className="flex h-full flex-col gap-6">
              <div>
                <h3 className="ok-title !text-white">OpenStock Cloud will pay for hosting</h3>
                <p className="mt-3 font-[family-name:var(--font-text)] text-[16px] leading-[22.4px] text-white/75">
                  Cloud ($5 a month, coming soon) adds live quotes and price alerts. Its subscribers will cover the servers, database and market data the hosted
                  app needs, so the free site stays online without depending on donations.
                </p>
              </div>
              <div className="border-t-2 border-white/20 pt-6">
                <h3 className="ok-title !text-white">Sponsors keep the community moving</h3>
                <p className="mt-3 font-[family-name:var(--font-text)] text-[16px] leading-[22.4px] text-white/75">
                  Sponsorships pay for the time behind OpenStock: reviewing community pull requests, fixing bugs and shipping features at the pace{" "}
                  {REGISTERED_USERS} people expect, with the core free for everyone.
                </p>
              </div>
            </div>
          }
        />
        {fundingTotal > 0 && (
          <p className="ok-lead po-num mt-6">
            {FUNDING_USES.every((use) => use.monthly) ? (
              <>
                Running OpenStock costs about <b className="text-[var(--accent)]">${fundingTotal} a month</b>.
              </>
            ) : (
              <>
                Known costs so far: <b className="text-[var(--accent)]">${fundingTotal} a month</b>.
              </>
            )}
          </p>
        )}
      </div>
    </section>
  );
}

function Placements() {
  return (
    <section className="ok-section bg-[var(--bg)]" aria-labelledby="placements-h">
      <div className="ok-wrap">
        <Kicker>Placements</Kicker>
        <Heading id="placements-h" className="mt-3">
          Where your <Accent>name shows up</Accent>
        </Heading>
        <div className="mt-8 overflow-x-auto border-2 border-black bg-white" tabIndex={0} role="region" aria-label="Placements by tier">
          <table className="cm-table">
            <thead>
              <tr>
                <th scope="col" className="ok-chip !text-[var(--muted)]">
                  Placement
                </th>
                {TIER_ORDER.map((id) => (
                  <th key={id} scope="col">
                    <span className="inline-flex items-center gap-2 font-[family-name:var(--font-display)] text-[22px] font-normal leading-[22px] text-black">
                      <Swatch tier={id} />
                      {tierName(id)}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PLACEMENTS.map(({ label, from }) => (
                <tr key={label}>
                  <th scope="row" className="ok-ui text-start font-[450]">
                    {label}
                  </th>
                  {TIER_ORDER.map((id) => (
                    <td key={id} className="text-center">
                      {TIER_ORDER.indexOf(id) >= TIER_ORDER.indexOf(from) ? (
                        <Check className="mx-auto size-5 text-[var(--accent)]" strokeWidth={2.5} aria-label="Included" />
                      ) : (
                        <Minus className="mx-auto size-5 text-black/25" aria-label="Not included" />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function Faq() {
  return (
    <section className="ok-section bg-[var(--bg)]" aria-label="Questions">
      <div className="ok-wrap grid gap-6 md:grid-cols-3">
        {FAQ.map(([q, a]) => (
          <div key={q} className="ok-panel">
            <h3 className="font-[family-name:var(--font-display)] text-[28px] leading-[28px] text-black">{q}</h3>
            <p className="ok-body mt-3">{a}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default async function SponsorConceptPage() {
  const repo = await getRepoStats();
  return (
    <FusionRoot>
      <Header />
      <Hero repo={repo} />
      <BackedBy />
      <Tiers />
      <Transparency />
      <Placements />
      <Faq />
      <Footer />
    </FusionRoot>
  );
}
