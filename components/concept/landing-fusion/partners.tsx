// Plain <img>, as the source page draws them: small logos at fixed sizes, nothing for next/image to gain.
/* eslint-disable @next/next/no-img-element */
import { Accent, Figure, Heading, Kicker, Lede } from "@/components/concept/fusion-kit/primitives";
import Pair from "@/components/concept/fusion-kit/Pair";
import { CandleSvg, candles } from "@/components/concept/fusion-kit/charts";
import SponsorBand from "@/components/concept/fusion-kit/SponsorBand";
import SponsorLink from "@/components/sponsors/SponsorLink";
import { ACTIVE_SPONSORS } from "@/lib/sponsors";

const orbit = ACTIVE_SPONSORS.find((s) => s.slug === "orbit")!;
const proxySeller = ACTIVE_SPONSORS.find((s) => s.slug === "proxy-seller")!;
const PROXY_FACTS = [
  { v: "47M+", k: "residential IPs" },
  { v: "220+", k: "locations" },
  { v: "99.7%", k: "uptime" },
  { v: "24/7", k: "support" },
];

/* Orbit's job in this page's story: recording a walkthrough of an OpenStock chart (illustrative). */
function Recording() {
  return (
    <div className="po-card overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-4 pt-3">
          <span className="ok-meta truncate">Recording a chart walkthrough</span>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[var(--dark)] px-2.5 py-1 font-[family-name:var(--font-mono)] text-[11px] leading-[14px] text-[var(--dark-ink)]">
            <span className="h-[7px] w-[7px] rounded-full bg-[var(--dark-rose)]" aria-hidden="true" />
            REC 00:42
          </span>
        </div>
        <div className="px-4 pt-2">
          <CandleSvg data={candles(4, 30, 0.6)} width={420} height={92} trendline label="Illustrative chart being recorded" />
        </div>
        <div className="px-4 pb-4 pt-3">
          <div className="relative h-7 rounded-[var(--r-tab)] bg-[var(--tab-track)]" role="img" aria-label="Trim timeline, 00:05 to 00:29">
            <div className="absolute inset-y-0 left-[12%] right-[30%] rounded-[var(--r-tab)] bg-[var(--tint-3)]" />
            <div className="absolute inset-y-[-3px] left-[12%] w-[4px] rounded-full bg-[var(--accent)]" />
            <div className="absolute inset-y-[-3px] right-[30%] w-[4px] rounded-full bg-[var(--accent)]" />
            <div className="absolute inset-y-[-5px] left-[52%] w-[2px] bg-[var(--ink)]" />
          </div>
          <p className="ok-axis mt-2">Trim · 00:05 to 00:29</p>
        </div>
    </div>
  );
}

export default function Partners() {
  return (
    <section className="ok-section" aria-labelledby="partners-h">
      <div className="ok-wrap">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end">
          <div>
            <Kicker>02 · Who keeps it free</Kicker>
            <Heading id="partners-h" className="mt-4">
              Kept free by <Accent>our partners.</Accent>
            </Heading>
          </div>
          <Lede className="max-w-[34rem] lg:justify-self-end">Two partners featured on OpenStock, and three sponsors. Every visit through these links helps keep the app free.</Lede>
        </div>

        <Pair
          className="mt-10"
          split={[600, 599]}
          left={
            <div className="flex h-full flex-col">
              <div className="flex items-center gap-4">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[var(--r-track)] bg-[var(--dark)]">
                  <img src={orbit.logo} alt="" width={245} height={160} loading="lazy" decoding="async" className="h-auto w-10" />
                </span>
                <div>
                  <p className="ok-chip text-[var(--muted)]">Partner · macOS</p>
                  <h3 className="ok-title mt-1">{orbit.name}</h3>
                </div>
              </div>
              <p className="ok-body mt-4 max-w-[420px]">
                Free, open-source screen recorder and video editor for macOS. Record a walkthrough of your chart setup, trim it, share it.
              </p>
              <div className="mt-5">
                <SponsorLink sponsor={orbit} placement="landing" className="ok-btn ok-btn-dark">
                  Try the free recorder ↗
                </SponsorLink>
              </div>
              <div className="mt-6 lg:mt-auto lg:pt-6">
                <Recording />
              </div>
            </div>
          }
          right={
            <div className="flex h-full flex-col">
              <div className="flex h-14 items-center">
                <img src={proxySeller.logo} alt={proxySeller.name} width={218} height={42} loading="lazy" decoding="async" className="h-10 w-auto" />
              </div>
              <p className="ok-chip mt-1 text-[var(--muted)]">Partner · Proxies</p>
              <p className="ok-body mt-4 max-w-[420px]">Residential proxies with support around the clock. Use the code below at checkout.</p>
              <div className="mt-5">
                <ul className="po-card grid grid-cols-2 overflow-hidden sm:grid-cols-4" aria-label="Proxy-Seller in numbers">
                  {PROXY_FACTS.map((f, i) => (
                    <li
                      key={f.k}
                      className={`px-4 py-3 ${i % 2 === 1 ? "shadow-[inset_1px_0_0_var(--line)]" : ""} ${i === 2 ? "shadow-[inset_0_1px_0_var(--line)] sm:shadow-[inset_1px_0_0_var(--line)]" : ""} ${i === 3 ? "shadow-[inset_1px_1px_0_var(--line)] sm:shadow-[inset_1px_0_0_var(--line)]" : ""}`}
                    >
                      <p className="ok-num text-[22px] leading-[28px] text-[var(--ink)]">{f.v}</p>
                      <p className="ok-meta">{f.k}</p>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-6 flex flex-wrap items-end gap-x-6 gap-y-4 lg:mt-auto lg:pt-6">
                <div>
                  <Figure>15%</Figure>
                  <p className="ok-meta mt-1">off with code</p>
                </div>
                <p className="mb-2 rounded-[6px] border border-dashed border-[var(--frame)] bg-[var(--surface)] px-4 py-1.5 font-[family-name:var(--font-mono)] text-[18px] font-semibold leading-[26px] tracking-[0.2em] text-[var(--ink)]">
                  RAVI
                </p>
                <SponsorLink sponsor={proxySeller} placement="landing" className="ok-btn ok-btn-dark mb-2">
                  Claim 15% off ↗
                </SponsorLink>
              </div>
            </div>
          }
        />

        <SponsorBand placement="landing" variant="company" className="mt-6" />
      </div>
    </section>
  );
}
