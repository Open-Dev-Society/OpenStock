// Plain <img>, as the source page draws them: small logos at fixed sizes, nothing for next/image to gain.
/* eslint-disable @next/next/no-img-element */
import Pair from "@/components/concept/landing-fusion/ui/shared/pair";
import { CandleSvg, candles } from "@/components/concept/landing-fusion/ui/shared/charts";
import SponsorLink from "@/components/sponsors/SponsorLink";
import { ACTIVE_SPONSORS } from "@/lib/sponsors";

const B = "";

const orbit = ACTIVE_SPONSORS.find((s) => s.slug === "orbit")!;
const proxySeller = ACTIVE_SPONSORS.find((s) => s.slug === "proxy-seller")!;
const COMPANY = [
  { sponsor: ACTIVE_SPONSORS.find((s) => s.slug === "swiftproxy")!, dark: false, w: 504, h: 150 },
  { sponsor: ACTIVE_SPONSORS.find((s) => s.slug === "ipstar")!, dark: false, w: 342, h: 150 },
  { sponsor: ACTIVE_SPONSORS.find((s) => s.slug === "byteful")!, dark: true, w: 289, h: 71 },
];

const PROXY_FACTS = [
  { v: "47M+", k: "residential IPs" },
  { v: "220+", k: "locations" },
  { v: "99.7%", k: "uptime" },
  { v: "24/7", k: "support" },
];

/* Orbit's job in this page's story: recording a walkthrough of an OpenStock chart (illustrative). */
function Recording() {
  return (
    <div className="po-mat">
      <div className="po-card overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-4 pt-3">
          <span className="ok-meta truncate">Recording a chart walkthrough</span>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-black px-2.5 py-1 font-[family-name:var(--font-text)] text-[10.8px] leading-[14.4px] text-white">
            <span className="h-[7px] w-[7px] rounded-full bg-[#e5484d]" aria-hidden="true" />
            REC 00:42
          </span>
        </div>
        <div className="px-4 pt-2">
          <CandleSvg data={candles(4, 30, 0.6)} width={420} height={92} trendline label="Illustrative chart being recorded" />
        </div>
        <div className="px-4 pb-4 pt-3">
          <div className="relative h-7 rounded-[var(--r-tab)] bg-[var(--tab-track)]" role="img" aria-label="Trim timeline, 00:05 to 00:29">
            <div className="absolute inset-y-0 left-[12%] right-[30%] rounded-[var(--r-tab)] bg-[var(--tint-2)]" />
            <div className="absolute inset-y-[-3px] left-[12%] w-[4px] rounded-full bg-[var(--accent)]" />
            <div className="absolute inset-y-[-3px] right-[30%] w-[4px] rounded-full bg-[var(--accent)]" />
            <div className="absolute inset-y-[-5px] left-[52%] w-[2px] bg-black" />
          </div>
          <p className="ok-axis mt-2">Trim · 00:05 to 00:29</p>
        </div>
      </div>
    </div>
  );
}

export default function Partners() {
  return (
    <section className="ok-section bg-[var(--bg)]" aria-labelledby="partners-h">
      <div className="ok-wrap">
        <h2 id="partners-h" className="ok-h2">
          Kept free by <span className="ok-accent">our partners</span>
        </h2>
        <p className="ok-lead mt-4 max-w-[640px]">Two partners featured on OpenStock, and three sponsors. Every visit through these links helps keep the app free.</p>

        <Pair
          className="mt-8"
          split={[600, 599]}
          lean="fwd"
          left={
            <div className="flex h-full flex-col">
              <div className="flex items-center gap-4">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[var(--r-track)] bg-black">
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
              <div className="po-mat mt-5">
                <ul className="po-card grid grid-cols-2 overflow-hidden sm:grid-cols-4" aria-label="Proxy-Seller in numbers">
                  {PROXY_FACTS.map((f, i) => (
                    <li
                      key={f.k}
                      className={`px-4 py-3 ${i % 2 === 1 ? "shadow-[inset_1px_0_0_rgba(0,0,0,0.08)]" : ""} ${i === 2 ? "shadow-[inset_0_1px_0_rgba(0,0,0,0.08)] sm:shadow-[inset_1px_0_0_rgba(0,0,0,0.08)]" : ""} ${i === 3 ? "shadow-[inset_1px_1px_0_rgba(0,0,0,0.08)] sm:shadow-[inset_1px_0_0_rgba(0,0,0,0.08)]" : ""}`}
                    >
                      <p className="po-num font-[family-name:var(--font-text)] text-[22px] font-[450] leading-[28px] text-black">{f.v}</p>
                      <p className="ok-meta">{f.k}</p>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-6 flex flex-wrap items-end gap-x-6 gap-y-4 lg:mt-auto lg:pt-6">
                <div>
                  <p className="ok-figure">15%</p>
                  <p className="ok-meta mt-1">off with code</p>
                </div>
                <p className="mb-2 border-2 border-dashed border-black px-4 py-1.5 font-[family-name:var(--font-data)] text-[19px] font-black leading-[28.5px] tracking-[2px] text-black">
                  RAVI
                </p>
                <SponsorLink sponsor={proxySeller} placement="landing" className="ok-btn ok-btn-dark mb-2">
                  Claim 15% off ↗
                </SponsorLink>
              </div>
            </div>
          }
        />

        {/* sponsor band */}
        <div id="sponsors" className="mt-6 grid scroll-mt-24 border-2 border-black lg:grid-cols-[260px_1fr]">
          <div className="flex flex-col justify-between gap-4 border-b-2 border-black p-6 lg:border-b-0 lg:border-r-2">
            <div>
              <p className="ok-chip text-[var(--muted)]">Sponsors · Company tier</p>
              <p className="ok-body mt-2">Paid placements that fund the servers.</p>
            </div>
            <a href={`${B}/sponsor`} className="ok-btn ok-btn-light self-start">
              Become a sponsor →
            </a>
          </div>
          <ul className="grid sm:grid-cols-3" aria-label="Sponsors">
            {COMPANY.map(({ sponsor, dark, w, h }, i) => (
              <li key={sponsor.slug} className={i > 0 ? "border-t-2 border-black sm:border-l-2 sm:border-t-0" : ""}>
                <SponsorLink
                  sponsor={sponsor}
                  placement="landing"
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
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
