import { Accent, Button, Certificate, Figure, Heading, Kicker, Lede, Serial } from "@/components/concept/fusion-kit/primitives";
import { Rosette } from "@/components/concept/fusion-kit/Guilloche";
import ClosingDemo from "@/components/concept/landing-fusion/ui/closing/closing-demo";

const G = "https://github.com/Open-Dev-Society/OpenStock";

const FAQ = [
  {
    q: "Is OpenStock really free?",
    a: "Yes. The app is free to use: charts, the 8 saved indicators, research, sentiment, watchlists and email alerts across all nine markets. Make an account and start. No card, no trial clock.",
  },
  {
    q: "What license is it under?",
    a: "AGPL-3.0. You can read, change and run the code. If you offer a changed version to others over a network, you share your changes under the same license.",
  },
  {
    q: "Can I host it myself?",
    a: "Yes. Clone the repository from GitHub and run it with Docker on your own server. The README lists the environment keys it needs.",
  },
  {
    q: "What is OpenStock Cloud?",
    a: "A hosted copy we run for you, for $5 a month. It is coming soon. The free app stays free.",
  },
  {
    q: "How does it compare with a terminal or a paid plan?",
    a: "A Bloomberg Terminal costs about $30k a year per seat, and TradingView keeps features behind paid plans. OpenStock gives retail investors and developers the core of both, in the open.",
  },
  {
    q: "Are the numbers on this page real?",
    a: "No. Every price, score and chart shown here is illustrative. In the app, you see live market data for the stock you open.",
  },
];

export default function FaqClosing() {
  return (
    <section className="ok-section" aria-labelledby="faq-h">
      <div className="ok-wrap">
        <div className="grid gap-10 lg:grid-cols-[400fr_700fr] lg:gap-12">
          <div>
            <Kicker>06 · Questions</Kicker>
            <Heading id="faq-h" className="mt-4">
              Straight <Accent>answers.</Accent>
            </Heading>
            <Lede className="mt-5 max-w-[400px]">Price, license and self-hosting, the questions people ask first.</Lede>
          </div>
          <ul className="border-t border-[var(--line-strong)]">
            {FAQ.map((f, i) => (
              <li key={f.q} className="border-b border-[var(--line-strong)]">
                <details className="ok-faq group">
                  <summary className="flex min-h-[64px] items-center gap-4 py-4">
                    <span className="ok-num w-7 shrink-0 text-[12px] text-[var(--subtle)]">{String(i + 1).padStart(2, "0")}</span>
                    <h3 className="flex-1 font-[family-name:var(--font-display)] text-[17px] font-semibold leading-[24px] tracking-[-0.01em] text-[var(--ink)] [font-variation-settings:'wdth'_106] md:text-[19px]">{f.q}</h3>
                    <span className="ok-plus flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[20px] leading-none text-[var(--accent)] shadow-[0_0_0_1px_var(--line-strong)] group-hover:shadow-[0_0_0_1px_var(--accent)]" aria-hidden="true">
                      +
                    </span>
                  </summary>
                  <p className="ok-body pb-5 pl-11 pr-12">{f.a}</p>
                </details>
              </li>
            ))}
          </ul>
        </div>

        {/* closing: the counterpart of the hero certificate */}
        <Certificate className="mt-16 md:mt-24">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-b border-[var(--line-strong)] px-5 py-3 md:px-8">
            <p className="ok-chip !text-[var(--frame)]">Issued to you, on sign-up</p>
            <Serial>No. OS 2026 · your number</Serial>
          </div>
          <div className="grid gap-10 px-5 py-9 md:px-8 md:py-12 lg:grid-cols-[minmax(0,500fr)_minmax(0,560fr)] lg:items-center lg:gap-12 lg:px-12">
            <div>
              <Heading size="close" className="max-w-[480px]">
                Your terminal, <Accent>minus the bill.</Accent>
              </Heading>
              <Lede className="mt-5 max-w-[440px]">Make a free account and open your first stock in a minute. Or read the code first.</Lede>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button href="/sign-up" variant="accent">
                  Get started, free →
                </Button>
                <Button href={G} variant="light">
                  View on GitHub ↗
                </Button>
              </div>
            </div>
            <div>
              <ClosingDemo />
              <div className="mt-6 flex items-center gap-4">
                <Rosette rings={2} className="w-[92px] shrink-0 text-[var(--accent)]">
                  <Figure className="!text-[30px]">$0</Figure>
                </Rosette>
                <p className="ok-meta">To start, and to keep using. Sign up with an email; no card.</p>
              </div>
            </div>
          </div>
        </Certificate>
      </div>
    </section>
  );
}
