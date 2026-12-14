import { Accent, Heading, Kicker, Lede, Num, Serial, Stamp } from "@/components/concept/fusion-kit/primitives";

/* Watchlist, alerts and the Monday digest: three clauses of one sheet. What is yours (your list, your alert) is
   marked in rose. Values illustrative. */

const STARRED = [
  { sym: "AAPL", name: "Apple Inc.", price: "$189.20", ch: "+1.4%" },
  { sym: "NVDA", name: "NVIDIA Corp", price: "$182.40", ch: "+2.1%" },
  { sym: "RELIANCE", name: "Reliance Industries", price: "₹1,412.60", ch: "−0.3%" },
  { sym: "SAP", name: "SAP SE", price: "€241.30", ch: "+0.8%" },
];

const AVERAGES = ["Price", "20-day", "50-day", "100-day", "200-day"];

const DIGEST = [
  { sym: "NVDA", line: "Up 6% on the week after results; your alert on the 50-day average fired Tuesday." },
  { sym: "SAP", line: "Flat. Nothing in the news scored above 5." },
  { sym: "RELIANCE", line: "Down 2%; sentiment turned mixed on X." },
];

function Clause({ n, title, body, children, className = "" }: { n: string; title: string; body: string; children: React.ReactNode; className?: string }) {
  return (
    <article className={`flex flex-col p-5 md:p-7 ${className}`}>
      <Serial>Clause {n}</Serial>
      <h3 className="ok-title mt-3">{title}</h3>
      <p className="ok-body mt-3">{body}</p>
      <div className="mt-6 lg:mt-auto lg:pt-6">{children}</div>
    </article>
  );
}

export default function Tracking() {
  return (
    <section className="ok-section" aria-labelledby="tracking-h">
      <div className="ok-wrap">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end">
          <div>
            <Kicker>04 · Yours</Kicker>
            <Heading id="tracking-h" className="mt-4">
              It watches, <Accent>you live.</Accent>
            </Heading>
          </div>
          <Lede className="max-w-[34rem] lg:justify-self-end">Lists to keep, alerts that email you, and a digest every Monday. No tab left open all day.</Lede>
        </div>

        <div className="ok-panel mt-10 grid !p-[5px] lg:grid-cols-[1fr_1fr_1.2fr]">
          <Clause n="I" title="Watchlist" body="Star up to 50 stocks, then sort the rest into 10 named lists of your own." className="border-b border-[var(--line-strong)] lg:border-b-0 lg:border-r">
            <div className="po-card p-3">
              <ul className="ok-track" aria-label="Your named lists, examples">
                <li className="ok-tab !h-8" data-active="true">
                  <span className="text-[var(--rose)]" aria-hidden="true">
                    ★
                  </span>
                  Starred
                </li>
                <li className="ok-tab !h-8">Dividends</li>
                <li className="ok-tab !h-8">Long</li>
              </ul>
              <ul className="mt-2" aria-label="Your starred stocks, illustrative prices">
                {STARRED.map((s) => {
                  const down = s.ch.startsWith("−");
                  return (
                    <li key={s.sym} className="po-row flex items-center justify-between gap-3 px-2 py-2">
                      <div className="min-w-0">
                        <p className="ok-ui font-semibold">{s.sym}</p>
                        <p className="ok-meta truncate">{s.name}</p>
                      </div>
                      <div className="text-right">
                        <Num className="ok-ui block">{s.price}</Num>
                        <Num move={down ? "down" : "up"} className="block text-[12.5px] leading-[18px]">
                          {down ? "▼" : "▲"} {s.ch}
                        </Num>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <p className="ok-axis px-2 pt-1">4 of 50 stars · 1 of 10 lists · illustrative</p>
            </div>
          </Clause>

          <Clause
            n="II"
            title="Email alerts"
            body="Alert on a price or the 20, 50, 100 or 200-day average. Checked every 5 minutes, emailed when it crosses."
            className="border-b border-[var(--line-strong)] bg-[var(--surface-2)] lg:border-b-0 lg:border-r"
          >
            <div className="relative">
              <div className="po-card p-4">
                <p className="ok-axis">Alert me when NVDA crosses</p>
                <ul className="ok-track mt-2 flex-wrap" aria-label="Alert on">
                  {AVERAGES.map((a) => (
                    <li key={a} className="ok-tab !h-8" data-active={a === "50-day"}>
                      {a}
                    </li>
                  ))}
                </ul>
                <p className="ok-axis mt-4">Or a target price, USD</p>
                <div className="mt-2 flex items-center justify-between gap-2 rounded-[var(--r-track)] bg-[var(--surface-2)] p-1.5" aria-label="Target price $182.00, illustrative">
                  <span className="flex h-9 w-9 items-center justify-center rounded-[8px] bg-[var(--surface)] text-[18px] text-[var(--muted)] shadow-[0_0_0_1px_var(--line)]" aria-hidden="true">
                    −
                  </span>
                  <Num className="text-[26px] leading-[32px] text-[var(--ink)]">$182.00</Num>
                  <span className="flex h-9 w-9 items-center justify-center rounded-[8px] bg-[var(--accent)] text-[18px] text-[var(--accent-ink)]" aria-hidden="true">
                    +
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <p className="ok-axis">Checked every 5 minutes</p>
                  <span className="ok-pill ok-pill-rose">Your alert · on</span>
                </div>
              </div>
              <Stamp className="-right-2 -top-5" note="tue 10:35">
                Fired
              </Stamp>
            </div>
          </Clause>

          <Clause n="III" title="Monday digest" body="Every Monday, an AI-written digest of your week lands in your inbox: what moved, and why.">
            <div className="po-card overflow-hidden">
              <div className="px-4 pt-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="ok-meta">OpenStock Digest · Monday, 7:00</p>
                  <span className="ok-pill">Weekly</span>
                </div>
                <p className="mt-2 font-[family-name:var(--font-text)] text-[17px] font-semibold leading-[24px] text-[var(--ink)]">Your week: one alert, one mover</p>
              </div>
              <ul className="mt-3" aria-label="Digest items, illustrative">
                {DIGEST.map((d) => (
                  <li key={d.sym} className="po-row grid grid-cols-[76px_1fr] gap-3 px-4 py-2.5">
                    <span className="ok-num text-[13px] font-semibold leading-[20px] text-[var(--ink)]">{d.sym}</span>
                    <span className="ok-meta !text-[var(--body)]">{d.line}</span>
                  </li>
                ))}
              </ul>
              <p className="ok-axis bg-[var(--surface-2)] px-4 py-2">AI-written · illustrative</p>
            </div>
          </Clause>
        </div>
      </div>
    </section>
  );
}
