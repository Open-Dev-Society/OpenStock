import { Accent, Heading, Kicker, Lede } from "@/components/concept/fusion-kit/primitives";
import Pair from "@/components/concept/fusion-kit/Pair";
import { CandleSvg, candles } from "@/components/concept/fusion-kit/charts";

/* One stock, all four research views. Every number and headline here is illustrative. */

const INDICATORS = ["SMA", "EMA", "Bollinger", "VWAP", "RSI", "MACD", "Stochastic", "ATR"];
const ON = new Set(["SMA", "Bollinger", "RSI"]);

const FIN = {
  cols: ["FY23", "FY24", "FY25"],
  rows: [
    { k: "Revenue", v: ["$27.0B", "$60.9B", "$130.5B"] },
    { k: "Net income", v: ["$4.4B", "$29.8B", "$72.9B"] },
    { k: "EPS", v: ["$0.17", "$1.19", "$2.94"] },
    { k: "Gross margin", v: ["57%", "73%", "75%"] },
  ],
};

const SENTIMENT = [
  { src: "Reddit", bull: 61, bear: 22 },
  { src: "X", bull: 54, bear: 31 },
  { src: "News", bull: 47, bear: 18 },
  { src: "Polymarket", bull: 68, bear: 32 },
];

const NEWS = [
  { score: 9, head: "Quarterly revenue lands ahead of estimates", means: "Demand is still outrunning supply; expect guidance to move the price more than the beat." },
  { score: 6, head: "New chip line announced for data centres", means: "Matters next year, not next week. Watch for named customers." },
  { score: 3, head: "Analyst trims price target by 4%", means: "Noise. One note, no change in the numbers behind it." },
];

function RsiStrip() {
  const pts = [52, 55, 49, 58, 62, 66, 61, 64, 71, 68, 63, 66, 72, 69, 65, 61, 58, 63, 67, 70];
  const w = 420;
  const h = 40;
  const line = pts.map((v, i) => `${((i / (pts.length - 1)) * w).toFixed(1)},${(h - ((v - 30) / 50) * h).toFixed(1)}`).join(" ");
  return (
    <div className="relative mt-2 rounded-[var(--r-tab)] bg-[var(--surface-2)] px-2 py-1">
      <span className="ok-axis absolute left-2 top-1">RSI 14</span>
      <svg viewBox={`0 0 ${w} ${h}`} width="100%" height={h} preserveAspectRatio="none" aria-hidden="true">
        <line x1="0" x2={w} y1={h - (40 / 50) * h} y2={h - (40 / 50) * h} style={{ stroke: "var(--tint-4)" }} strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
        <polyline points={line} fill="none" style={{ stroke: "var(--accent)" }} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}

function ChartObject() {
  return (
    <div className="po-mat">
      <div className="po-card p-3 sm:p-4">
        <div className="flex items-center justify-between gap-3">
          <p className="ok-ui">
            <span className="font-semibold">NVDA</span> <span className="text-[var(--muted)]">· 1D · illustrative</span>
          </p>
          <span className="ok-pill ok-pill-rose">Your trend line</span>
        </div>
        <ul className="mt-3 flex flex-wrap gap-1" aria-label="Your 8 saved indicators">
          {INDICATORS.map((i) => (
            <li
              key={i}
              className={`rounded-[var(--r-tab)] px-2 py-1 font-[family-name:var(--font-text)] text-[12px] leading-[16px] ${ON.has(i) ? "bg-[var(--accent)] text-[var(--accent-ink)]" : "bg-[var(--surface-2)] text-[var(--muted)]"}`}
            >
              {i}
            </li>
          ))}
        </ul>
        <div className="relative mt-3">
          <CandleSvg data={candles(21, 44, 0.45)} width={520} height={150} trendline label="Illustrative NVDA candles with Bollinger bands, a moving average and a drawn trend line" />
        </div>
        <RsiStrip />
      </div>
    </div>
  );
}

function FinancialsObject() {
  return (
    <div className="po-mat">
      <div className="po-card p-3 sm:p-4">
        <ul className="ok-track w-fit" aria-label="Company views">
          {["Financials", "Technicals", "Profile"].map((t, i) => (
            <li key={t} className="ok-tab !h-8" data-active={i === 0}>
              {t}
            </li>
          ))}
        </ul>
        <table className="mt-3 w-full border-collapse font-[family-name:var(--font-text)] text-[14px] leading-[22px]">
          <caption className="sr-only">Illustrative financials, three fiscal years</caption>
          <thead>
            <tr>
              <th className="ok-axis py-1 text-left font-normal">Annual</th>
              {FIN.cols.map((c) => (
                <th key={c} className="ok-axis py-1 text-right font-normal">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {FIN.rows.map((r) => (
              <tr key={r.k} className="shadow-[inset_0_1px_0_var(--line)]">
                <th className="py-2 text-left font-normal text-[var(--body)]">{r.k}</th>
                {r.v.map((v, i) => (
                  <td key={i} className={`ok-num py-2 text-right ${i === 2 ? "text-[var(--ink)]" : "text-[var(--muted)]"}`}>
                    {v}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-3 flex items-center justify-between rounded-[var(--r-tab)] bg-[var(--tint-1)] px-3 py-2">
          <span className="ok-ui">Dividend yield</span>
          <span className="ok-num ok-ui !text-[var(--accent-hover)]">0.03%</span>
        </div>
        <p className="ok-axis mt-2">Illustrative figures</p>
      </div>
    </div>
  );
}

function SentimentObject() {
  return (
    <div className="po-mat">
      <div className="po-card p-3 sm:p-4">
        <div className="flex items-center justify-between gap-3">
          <p className="ok-ui">
            <span className="font-semibold">NVDA</span> <span className="text-[var(--muted)]">· sentiment, 7 days</span>
          </p>
          <span className="ok-pill">Leaning bullish</span>
        </div>
        <ul className="mt-4 flex flex-col gap-3" aria-label="Sentiment per source, illustrative">
          {SENTIMENT.map((s) => (
            <li key={s.src} className="grid grid-cols-[84px_1fr] items-center gap-3">
              <span className="ok-ui">{s.src}</span>
              <div>
                <div className="flex h-2.5 gap-[2px] overflow-hidden rounded-full bg-[var(--surface-2)]" role="img" aria-label={`${s.src}: ${s.bull}% bullish, ${s.bear}% bearish`}>
                  <span className="h-full bg-[var(--up)]" style={{ width: `${s.bull}%` }} />
                  <span className="h-full bg-[var(--line-strong)]" style={{ width: `${100 - s.bull - s.bear}%` }} />
                  <span className="h-full bg-[var(--down)]" style={{ width: `${s.bear}%` }} />
                </div>
                <p className="ok-axis ok-num mt-1">
                  <span className="text-[var(--up)]">▲ {s.bull}% bull</span> · <span className="text-[var(--down)]">▼ {s.bear}% bear</span>
                </p>
              </div>
            </li>
          ))}
        </ul>
        <p className="ok-axis mt-3">Illustrative</p>
      </div>
    </div>
  );
}

function NewsObject() {
  return (
    <div className="po-mat">
      <ul className="po-card overflow-hidden" aria-label="News scored 1 to 10, illustrative">
        {NEWS.map((n) => (
          <li key={n.head} className="po-row grid grid-cols-[44px_1fr] gap-3 p-3 sm:p-4">
            <span
              className={`ok-num flex h-11 w-11 items-center justify-center rounded-[var(--r-track)] text-[20px] font-semibold leading-none ${n.score >= 7 ? "bg-[var(--accent)] text-[var(--accent-ink)]" : n.score >= 5 ? "bg-[var(--accent-soft)] text-[var(--accent-hover)]" : "bg-[var(--surface-2)] text-[var(--muted)]"}`}
              aria-label={`Score ${n.score} of 10`}
            >
              {n.score}
            </span>
            <div className="min-w-0">
              <p className="ok-ui font-semibold">{n.head}</p>
              <p className="ok-meta mt-1">
                <span className="text-[var(--ink)]">What it means:</span> {n.means}
              </p>
            </div>
          </li>
        ))}
      </ul>
      <p className="ok-axis px-2 pt-2">Illustrative headlines and scores</p>
    </div>
  );
}

export default function Research() {
  return (
    <section className="ok-section" aria-labelledby="research-h">
      <div className="ok-wrap">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end">
          <div>
            <Kicker>03 · Research</Kicker>
            <Heading id="research-h" className="mt-4">
              Research, <Accent>all included.</Accent>
            </Heading>
          </div>
          <Lede className="max-w-[34rem] lg:justify-self-end">Everything a paid plan keeps behind a lock: indicators, fundamentals, sentiment and scored news.</Lede>
        </div>

        <Pair
          className="mt-10"
          split={[666, 533]}
          fill="left"
          left={
            <div className="relative">
              <div>
                <h3 className="ok-title">Chart and draw</h3>
                <p className="ok-body mt-3 max-w-[480px]">
                  Candles with drawing tools for trend lines and levels. Save the indicators you use and they come back on every chart you open.
                </p>
                <div className="mt-6">
                  <ChartObject />
                </div>
              </div>
            </div>
          }
          right={
            <div>
              <h3 className="ok-title">Read the company</h3>
              <p className="ok-body mt-3 max-w-[420px]">Financials, technicals and the company profile on one page, with dividend yield shown up front.</p>
              <div className="mt-6">
                <FinancialsObject />
              </div>
            </div>
          }
        />

        <Pair
          className="mt-6"
          split={[533, 666]}
          fill="right"
          tone={{ side: "left", corner: "bl" }}
          left={
            <div>
              <h3 className="ok-title">Hear the crowd</h3>
              <p className="ok-body mt-3 max-w-[420px]">Sentiment from Reddit, X, the news and Polymarket, side by side, before you decide.</p>
              <div className="mt-6">
                <SentimentObject />
              </div>
            </div>
          }
          right={
            <div>
              <div>
                <h3 className="ok-title">News, scored 1 to 10</h3>
                <p className="ok-body mt-3 max-w-[480px]">AI reads each story, scores how much it matters and says in a line what it means for the stock.</p>
                <div className="mt-6">
                  <NewsObject />
                </div>
              </div>
            </div>
          }
        />
      </div>
    </section>
  );
}
