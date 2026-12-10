import { Accent, Heading, Lede, Sfx } from "@/components/concept/fusion-kit/primitives";
import RollingCounter from "@/components/concept/landing-fusion/ui/rolling-counter";

/* Watchlist, alerts and the Monday digest as one comic strip: three frames in one border. Values illustrative. */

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

export default function Tracking() {
  return (
    <section className="ok-section bg-[var(--bg)]" aria-labelledby="tracking-h">
      <div className="ok-wrap">
        <Heading id="tracking-h">
          It watches, <Accent>you live</Accent>
        </Heading>
        <Lede className="mt-4 max-w-[640px]">Lists to keep, alerts that email you, and a digest every Monday. No tab left open all day.</Lede>

        <div className="mt-8 grid border-2 border-black lg:grid-cols-[1fr_1fr_1.25fr]">
          {/* watchlist */}
          <article className="flex flex-col border-b-2 border-black p-6 lg:border-b-0 lg:border-r-2">
            <h3 className="ok-title">Watchlist</h3>
            <p className="ok-body mt-4">Star up to 50 stocks, then sort the rest into 10 named lists of your own.</p>
            <div className="po-mat mt-6">
              <div className="po-card p-3">
                <ul className="ok-track" aria-label="Named lists, examples">
                  <li className="ok-tab !h-8" data-active="true">
                    ★ Starred
                  </li>
                  <li className="ok-tab !h-8">Dividends</li>
                  <li className="ok-tab !h-8">Long</li>
                </ul>
                <ul className="mt-2" aria-label="Starred stocks, illustrative prices">
                  {STARRED.map((s) => (
                    <li key={s.sym} className="po-row flex items-center justify-between gap-3 px-2 py-2">
                      <div className="min-w-0">
                        <p className="ok-ui font-[450]">{s.sym}</p>
                        <p className="ok-meta truncate">{s.name}</p>
                      </div>
                      <div className="text-right">
                        <p className="po-num ok-ui">{s.price}</p>
                        <p className={`po-num ok-meta ${s.ch.startsWith("+") ? "!text-[var(--accent)]" : ""}`}>{s.ch}</p>
                      </div>
                    </li>
                  ))}
                </ul>
                <p className="ok-axis px-2 pt-1">4 of 50 stars · 1 of 10 lists · illustrative</p>
              </div>
            </div>
          </article>

          {/* alerts */}
          <article className="relative flex flex-col border-b-2 border-black bg-[var(--panel-fill)] p-6 lg:border-b-0 lg:border-r-2">
            <div className="relative flex flex-1 flex-col">
              <h3 className="ok-title">Email alerts</h3>
              <p className="ok-body mt-4">Alert on a price or the 20, 50, 100 or 200-day average. Checked every 5 minutes, emailed when it crosses.</p>
              <div className="po-mat relative mt-6">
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
                  <div className="mt-2 flex justify-center">
                    <RollingCounter
                      count={{ value: 182, min: 1, max: 9999 }}
                      background="#ffffff"
                      theme="light"
                      font={{ fontFamily: "var(--font-data)", fontWeight: 900, fontSize: 34, letterSpacing: "-1px" }}
                      textColor="#000000"
                      scale={100}
                      corner={10.8}
                      buttons={{ buttonColor: "#2563eb", iconColor: "#ffffff", iconSize: 16, iconWeight: 2.4 }}
                      motion={{ bounce: 45, stagger: 45, blur: 50 }}
                      sound={false}
                      soundVolume={0}
                      onChange={undefined as unknown as (v: number) => void}
                    />
                  </div>
                  <p className="ok-axis mt-2 text-center">Illustrative · checked every 5 minutes</p>
                </div>
                <Sfx className="-right-3 -top-9">
                  DING!
                </Sfx>
              </div>
            </div>
          </article>

          {/* digest */}
          <article className="flex flex-col p-6">
            <h3 className="ok-title">Monday digest</h3>
            <p className="ok-body mt-4">Every Monday, an AI-written digest of your week lands in your inbox: what moved, and why.</p>
            <div className="po-mat mt-6">
              <div className="po-card overflow-hidden">
                <div className="px-4 pt-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="ok-meta">OpenStock Digest · Monday, 7:00</p>
                    <span className="ok-pill">Weekly</span>
                  </div>
                  <p className="mt-2 font-[family-name:var(--font-text)] text-[18px] font-[450] leading-[24px] text-black">Your week: one alert, one mover</p>
                </div>
                <ul className="mt-3" aria-label="Digest items, illustrative">
                  {DIGEST.map((d) => (
                    <li key={d.sym} className="po-row grid grid-cols-[76px_1fr] gap-3 px-4 py-2.5">
                      <span className="ok-ui font-[450]">{d.sym}</span>
                      <span className="ok-meta !text-[var(--body)]">{d.line}</span>
                    </li>
                  ))}
                </ul>
                <p className="ok-axis bg-[var(--panel-fill)] px-4 py-2">AI-written · illustrative</p>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
