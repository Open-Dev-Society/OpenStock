import { Accent, Button, Certificate, Heading, Kicker, Lede, Serial } from "@/components/concept/fusion-kit/primitives";
import { Rosette } from "@/components/concept/fusion-kit/Guilloche";
import HeroRun from "@/components/concept/landing-fusion/ui/hero/hero-run";

const G = "https://github.com/Open-Dev-Society/OpenStock";

// The certificate's denominations: what the free app holds. Real product facts, not market numbers.
const TERMS = [
  { v: "9", k: "markets, from Nasdaq to Tadawul" },
  { v: "8", k: "indicators saved to every chart" },
  { v: "5 min", k: "between alert checks, by email" },
  { v: "AGPL-3.0", k: "open source, every line" },
];

/* The hero is a share certificate for free access: headline and calls on the left, the engraved $0 seal on the right,
   the terms along the foot. The app itself runs underneath it. */
export default function Hero() {
  return (
    <section id="top" className="pb-[var(--sec-bottom)] pt-8 md:pt-12" aria-labelledby="hero-h">
      <div className="ok-wrap">
        <Certificate>
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-b border-[var(--line-strong)] px-5 py-3 md:px-8">
            <p className="ok-chip !text-[var(--frame)]">Open Dev Society · Certificate of free access</p>
            <Serial>No. OS 2026 · 000 001</Serial>
          </div>

          <div className="grid gap-10 px-5 py-9 md:px-8 md:py-12 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-center lg:gap-12 lg:px-12 lg:py-14">
            <div>
              <Kicker live>Free · open source · nine markets</Kicker>
              <Heading as="h1" size="h1" id="hero-h" className="mt-5">
                Markets, minus <Accent>the paywall.</Accent>
              </Heading>
              <Lede className="mt-6 max-w-[34rem]">
                A free, open-source stock market app. Charts, research, watchlists and alerts across nine markets, with no
                terminal seat and no trial clock.
              </Lede>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Button href="/sign-up" variant="accent">
                  Get started, free →
                </Button>
                <Button href={G} variant="light">
                  Star on GitHub ↗
                </Button>
              </div>
              <p className="ok-meta mt-4">No card. Sign up with an email.</p>
            </div>

            {/* the seal: $0, engraved */}
            <div className="mx-auto w-full max-w-[300px] lg:max-w-none">
              <Rosette className="w-full text-[var(--accent)]">
                <div className="flex aspect-square w-[42%] flex-col items-center justify-center rounded-full bg-[var(--surface)] shadow-[0_0_0_1px_var(--line-strong)]">
                  <p className="ok-figure" aria-label="$0 a month">
                    $0
                  </p>
                  <p className="ok-axis mt-1 !text-[9.5px] !text-[var(--muted)]">a month</p>
                </div>
              </Rosette>
            </div>
          </div>

          <ul className="grid grid-cols-2 border-t border-[var(--line-strong)] lg:grid-cols-4" aria-label="What the free app holds">
            {TERMS.map((t, i) => (
              <li
                key={t.k}
                className={`px-5 py-4 md:px-8 md:py-5 ${i % 2 ? "border-l border-[var(--line-strong)]" : ""} ${i > 1 ? "border-t border-[var(--line-strong)] lg:border-t-0" : ""} ${i === 2 ? "lg:border-l" : ""}`}
              >
                <p className="ok-num text-[26px] font-medium leading-[30px] tracking-[-0.03em] text-[var(--ink)]">{t.v}</p>
                <p className="ok-meta mt-1">{t.k}</p>
              </li>
            ))}
          </ul>
        </Certificate>

        <HeroRun />
      </div>
    </section>
  );
}
