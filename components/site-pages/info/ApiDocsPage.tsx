import Pair from "@/components/site/Pair";
import RailSection from "@/components/site/RailSection";
import { Accent, Board, Button, Heading, LinkArrow, ProductCard } from "@/components/site/primitives";
import { ANCHOR, HeroText, PROSE, RULE, SectionHead, WithToc, ext } from "@/components/site-pages/info/parts";
import Toc from "@/components/site-pages/info/Toc";
import { REPO_URL } from "@/lib/constants";
import { LATEST_RELEASE } from "@/lib/changelog";

// /api-docs: how OpenStock works. Market data (#market-data), AI (#ai), background jobs (#jobs) and the stack (#stack).

const DATA_MODES = [
  { name: "Cached", cadence: "Hourly", body: "Default for the public site. Quotes are fetched once an hour and shared by every user, so cost grows with symbols, not people." },
  { name: "Realtime", cadence: "Every 15 seconds", body: "For OpenStock Cloud and self-hosting. Set NEXT_PUBLIC_OPENSTOCK_DATA_MODE=realtime and on-screen prices refresh live and email price alerts turn on." },
];

const COVERAGE = [
  ["US stocks, crypto", "Live", "Yes"],
  ["Forex", "Live", "No"],
  ["Canada, Australia", "Delayed", "No"],
  ["Saudi Arabia, Poland (Yahoo Finance)", "Delayed", "No"],
  ["India (BSE), Germany", "End of day", "No"],
];

const FLOW = ["A user signs up, or a cron fires", "Inngest runs the function", "Gemini writes the text", "MiniMax (or Siray) takes over if Gemini fails", "The email goes out"];

const JOBS = [
  { title: "Welcome email", trigger: "On sign-up", body: "An AI-written intro tailored to the country, goal, risk and industry picked at sign-up." },
  { title: "Weekly news", trigger: "Mon 09:00", body: "Summarises the week’s market news and sends it as a Kit broadcast." },
  { title: "Price alerts", trigger: "Every 5 min", body: "Checks every active alert against Finnhub quotes, and moving-average alerts against daily closes from Yahoo Finance, then emails the owner when one fires. Realtime mode only." },
  { title: "Re-engagement", trigger: "Daily 10:00", body: "Finds dormant accounts and sends a gentle nudge." },
];

const STACK = [
  ["Finnhub", "Quotes, company profiles, search and news. A pool of keys, rotated per request.", "https://finnhub.io"],
  ["TradingView", "Charts, heatmaps, technicals and market widgets, embedded live.", "https://www.tradingview.com/widget/"],
  ["Inngest", "Background jobs and schedules, with retries.", "https://www.inngest.com"],
  ["Better Auth", "Email, Google and GitHub sign-in with MongoDB sessions.", "https://www.better-auth.com"],
  ["Yahoo Finance", "Delayed quotes for Saudi Arabia and Poland, which TradingView embeds block or show only end of day.", "https://finance.yahoo.com"],
  ["Adanos", "Optional: the sentiment card, from Reddit, X, news and Polymarket.", "https://adanos.org"],
  ["AlphAI", "Optional: the scored news card on stock pages.", "https://alphai.io"],
  ["MongoDB Atlas", "Users, watchlists, named lists, alerts and rate limits.", "https://www.mongodb.com/atlas"],
  ["Kit", "Newsletter broadcasts for the weekly digest.", "https://kit.com"],
];

const TOC = [
  { id: "market-data", label: "Market data" },
  { id: "ai", label: "AI" },
  { id: "jobs", label: "Background jobs" },
  { id: "stack", label: "Stack" },
];

const ENV = "NEXT_PUBLIC_OPENSTOCK_DATA_MODE=realtime";

// The env var is one long word: set it as code and let it break instead of widening the page on phones
const ModeBody = ({ text }: { text: string }) => {
  const [before, after] = text.split(ENV);
  return after === undefined ? <>{text}</> : (
    <>
      {before}
      <code className="rounded-[4px] bg-[var(--raised)] px-[4px] py-px font-[family-name:var(--font-mono)] text-[13px] text-[var(--ink)] [overflow-wrap:anywhere]">{ENV}</code>
      {after}
    </>
  );
};

function Mode({ name, cadence, body }: { name: string; cadence: string; body: string }) {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-[12px]">
        <Heading as="h3" size="title">{name}</Heading>
        <span className="ok-pill !text-[12px]">{cadence}</span>
      </div>
      <p className={`${PROSE} mt-[16px]`}>
        <ModeBody text={body} />
      </p>
    </>
  );
}

export default function ApiDocsPage() {
  const version = `v${LATEST_RELEASE.id.replaceAll("-", ".")}`;
  return (
    <>
      <RailSection line={false} streams className="ok-section" aria-label="Architecture">
        <div className="ok-wrap">
          <Pair
            className="max-lg:[&_.ok-halftone]:hidden"
            split={[680, 519]}
            fill="right"
            tone={{ side: "left", corner: "tr" }}
            left={
              <HeroText
                kicker="Architecture"
                title={<>How OpenStock <Accent>works.</Accent></>}
                lede="A transparent look at the event-driven, multi-provider system behind your market data and emails."
              />
            }
            right={
              <dl className="flex h-full flex-col justify-center">
                <dt className="ok-chip !text-[var(--muted)]">Current release</dt>
                <dd className="ok-figure ok-num mt-[12px] !text-[40px] !leading-[44px] !tracking-[-2px] sm:!text-[52px] sm:!leading-[56px]">{version}</dd>
                <dt className="ok-chip mt-[32px] !text-[var(--muted)]">AI</dt>
                <dd className="mt-[8px]"><span className="ok-pill !text-[13px]">Gemini with MiniMax fallback</span></dd>
                <dt className="ok-chip mt-[24px] !text-[var(--muted)]">License</dt>
                <dd className="mt-[8px]"><span className="ok-pill !text-[13px]">Open source · AGPL-3.0</span></dd>
              </dl>
            }
          />
        </div>
      </RailSection>

      <RailSection className="ok-section" aria-label="How it works">
        <div className="ok-wrap">
          <WithToc toc={<Toc items={TOC} />}>
            <div className="flex flex-col gap-[64px] md:gap-[96px]">
              <section id="market-data" className={ANCHOR} aria-labelledby="market-data-h">
                <SectionHead
                  id="market-data-h"
                  kicker="Market data"
                  title={<>Two data modes, <Accent>one cache</Accent></>}
                  lede="Charts always stream from TradingView. Everything we price ourselves goes through a shared cache with timeouts, so a slow provider never stalls a page."
                />
                <Pair className="mt-[32px]" split={[600, 599]} fill="right" left={<Mode {...DATA_MODES[0]} />} right={<Mode {...DATA_MODES[1]} />} />
                <ProductCard className="relative z-[2] mt-[24px]" cardClassName="px-[16px] pb-[12px] pt-[16px] sm:px-[20px]">
                  <table className="w-full border-collapse text-left">
                    <caption className="ok-ui-title pb-[12px] text-left !text-[18px]">Coverage by market</caption>
                    <thead>
                      <tr className="ok-axis">
                        <th scope="col" className="pb-[8px] font-normal">Market</th>
                        <th scope="col" className="w-[22%] pb-[8px] pe-[12px] font-normal">Charts</th>
                        <th scope="col" className="w-[30%] pb-[8px] font-normal">Our quotes and alerts</th>
                      </tr>
                    </thead>
                    <tbody>
                      {COVERAGE.map(([market, charts, quotes]) => (
                        <tr key={market} className="ok-ui shadow-[inset_0_1px_0_0_var(--hairline)]">
                          <th scope="row" className="py-[12px] pe-[12px] font-normal text-[var(--ink)]">{market}</th>
                          <td className="py-[12px] pe-[12px] text-[var(--muted)]">{charts}</td>
                          <td className="py-[12px]">
                            {quotes === "Yes" ? <span className="ok-pill">Yes</span> : <span className="ok-meta ps-[9px]">No</span>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </ProductCard>
                <Button href={`${REPO_URL}/blob/main/MARKET_SUPPORT.md`} variant="light" className="mt-[24px]">
                  Full market support notes
                </Button>
              </section>

              <section id="ai" className={ANCHOR} aria-labelledby="ai-h">
                <div className="grid items-start gap-[32px] xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                  <SectionHead
                    id="ai-h"
                    kicker="AI"
                    title={<>Emails that don’t go down with a <Accent>provider</Accent></>}
                    lede="Welcome emails and news summaries are written by Gemini 2.5 Flash-Lite. If it fails, the request is retried on MiniMax (MiniMax-M3.1-Flash by default), or on Siray when that is the only fallback key set. Set MINIMAX_MODEL to MiniMax-M3 or keep your configured model override."
                  />
                  <ProductCard className="relative z-[2]" cardClassName="p-[8px]">
                    <ol>
                      {FLOW.map((step, i) => (
                        <li key={step} className="po-row flex items-center gap-[12px] px-[12px] py-[12px]">
                          <span
                            className={`grid size-[32px] flex-none place-items-center rounded-full font-[family-name:var(--font-data)] text-[15px] font-black ${i === FLOW.length - 1 ? "bg-[var(--accent)] text-[var(--accent-ink)]" : "bg-[var(--tint-1)] text-[var(--accent)]"}`}
                            aria-hidden="true"
                          >
                            {i + 1}
                          </span>
                          <span className="ok-ui !text-[15px]">{step}</span>
                        </li>
                      ))}
                    </ol>
                  </ProductCard>
                </div>
              </section>

              <section id="jobs" className={ANCHOR} aria-labelledby="jobs-h">
                <SectionHead id="jobs-h" kicker="Background jobs" title={<>Four jobs keep things <Accent>moving</Accent></>} />
                <Board cols={2} className="mt-[32px]">
                  {JOBS.map(({ title, trigger, body }) => (
                    <div key={title} className="flex flex-col p-[24px]">
                      <p className="ok-typing !text-[18px] !text-[var(--accent)]">{trigger}</p>
                      <Heading as="h3" size="title" className="mt-[12px]">{title}</Heading>
                      <p className={`${PROSE} mt-[12px]`}>{body}</p>
                    </div>
                  ))}
                </Board>
              </section>

              <section id="stack" className={ANCHOR} aria-labelledby="stack-h">
                <SectionHead id="stack-h" kicker="Stack" title={<>Built on services you can <Accent>inspect</Accent></>} />
                <ul className={`mt-[32px] border-t-2 ${RULE}`}>
                  {STACK.map(([name, body, url]) => (
                    <li key={name} className={`border-b-2 ${RULE}`}>
                      <a href={url} {...ext} className="group flex flex-col gap-[4px] py-[16px] sm:flex-row sm:items-baseline sm:gap-[24px]">
                        <span className="flex w-[176px] flex-none items-center gap-[6px] font-[family-name:var(--font-display)] text-[26px] uppercase leading-[26px] text-[var(--ink)] transition-colors group-hover:text-[var(--accent)]">
                          {name}
                          <LinkArrow external className="text-[18px] text-[var(--muted)] transition-colors group-hover:text-[var(--accent)]" />
                        </span>
                        <span className={PROSE}>{body}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </WithToc>
        </div>
      </RailSection>
    </>
  );
}
