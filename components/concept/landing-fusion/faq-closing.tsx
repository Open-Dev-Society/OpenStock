import ClosingDemo from "@/components/concept/landing-fusion/ui/closing/closing-demo";

const B = "";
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
    <section className="ok-section bg-[var(--bg)]" aria-labelledby="faq-h">
      <div className="ok-wrap">
        <div className="grid gap-10 lg:grid-cols-[430fr_670fr] lg:gap-6">
          <div>
            <h2 id="faq-h" className="ok-h2">
              Straight <span className="ok-accent">answers</span>
            </h2>
            <p className="ok-lead mt-6 max-w-[400px]">Price, license and self-hosting, the questions people ask first.</p>
          </div>
          <ul className="flex flex-col gap-3">
            {FAQ.map((f) => (
              <li key={f.q}>
                <details className="ok-faq border-2 border-black bg-white">
                  <summary className="flex min-h-[56px] items-center justify-between gap-4 px-6 py-4">
                    <h3 className="font-[family-name:var(--font-display)] text-[24px] leading-[24px] text-black">{f.q}</h3>
                    <span className="ok-plus font-[family-name:var(--font-display)] text-[32px] leading-[24px] text-black" aria-hidden="true">
                      +
                    </span>
                  </summary>
                  <p className="ok-body px-6 pb-5">{f.a}</p>
                </details>
              </li>
            ))}
          </ul>
        </div>

        {/* closing */}
        <div className="mt-16 grid gap-10 border-t-2 border-black pt-16 lg:grid-cols-[514fr_586fr] lg:items-center lg:gap-6">
          <div>
            <h2 className="ok-h2-close max-w-[480px]">
              Your terminal,
              <br />
              <span className="ok-accent">minus the bill</span>
            </h2>
            <p className="ok-lead mt-6 max-w-[469px]">Make a free account and open your first stock in a minute. Or read the code first.</p>
            <div className="mt-8 flex flex-wrap gap-4">
              <a href={`${B}/sign-up`} className="ok-btn ok-btn-dark">
                Get started, free →
              </a>
              <a href={G} className="ok-btn ok-btn-light">
                View on GitHub ↗
              </a>
            </div>
          </div>
          <div className="ok-panel">
            <div className="ok-halftone ok-halftone-tr" aria-hidden="true" />
            <div className="relative">
              <ClosingDemo />
              <div className="mt-6 flex items-end gap-4">
                <p className="ok-figure">$0</p>
                <p className="ok-meta pb-2">to start, and to keep using. Sign up with an email.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

    </section>
  );
}
