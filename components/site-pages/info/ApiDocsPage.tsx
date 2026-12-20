// /api-docs: the two data modes with what each market gets (#market-data), the email path step by step (#ai), the three
// jobs as a timetable (#jobs) and the services as linked cells (#stack).

import { Button } from "@/components/site/controls";
import { Mark, SectionDivider, SectionHeading } from "@/components/site/frame";
import { LINKS } from "@/components/site/links";
import { PageHead } from "@/components/site/page-head";
import { Reveal } from "@/components/site/reveal";
import { LATEST_RELEASE } from "@/lib/changelog";
import { CellGrid, CellLink } from "./cells";

const DATA_MODES = [
  { name: "Cached", cadence: "Hourly", body: "Default for the public site. Quotes are fetched once an hour and shared by every user, so cost grows with symbols, not people." },
  {
    name: "Realtime",
    cadence: "Every 15 seconds",
    body: <>For OpenStock Cloud and self-hosting. Set <code className="os-code text-[var(--ink)]">NEXT_PUBLIC_OPENSTOCK_DATA_MODE=realtime</code> and on-screen prices refresh live and email price alerts turn on.</>,
  },
];

const COVERAGE = [
  ["US stocks, crypto", "See the chart’s label", "Yes"],
  ["Forex", "See the chart’s label", "No"],
  ["Canada, Australia", "Delayed", "No"],
  ["India (BSE), Germany", "End of day", "No"],
  ["Poland", "End of day", "Delayed, from Yahoo Finance; no alerts"],
  ["Saudi Arabia", "Not allowed in embeds", "Delayed, from Yahoo Finance; no alerts"],
];

const FLOW = ["A user signs up, or a cron fires", "Inngest runs the function", "Gemini writes the text", "MiniMax (or Siray) takes over if Gemini fails", "The email goes out"];

const JOBS = [
  { title: "Welcome email", trigger: "On sign-up", body: "An AI-written intro tailored to the country, goal, risk and industry picked at sign-up." },
  { title: "Weekly news", trigger: "Mon 09:00", body: "Summarises the week’s market news and sends it as a Kit broadcast." },
  { title: "Price alerts", trigger: "Every 5 min", body: "Checks every active alert against Finnhub quotes, and moving-average alerts against daily closes from Yahoo Finance, then emails the owner when one fires. Realtime mode only." },
];

const STACK = [
  ["Finnhub", "Quotes, company profiles, search and news. A pool of keys, rotated per request.", "https://finnhub.io"],
  ["TradingView", "Charts, heatmaps, technicals and market widgets, embedded.", "https://www.tradingview.com/widget/"],
  ["Inngest", "Background jobs and schedules, with retries.", "https://www.inngest.com"],
  ["Better Auth", "Email, Google and GitHub sign-in with MongoDB sessions.", "https://www.better-auth.com"],
  ["Yahoo Finance", "Delayed quotes for Saudi Arabia, which TradingView blocks in embeds, and Poland, which it shows only end of day.", "https://finance.yahoo.com"],
  ["Adanos", "Optional: the sentiment card, from Reddit, X, news and Polymarket.", "https://adanos.org"],
  ["AlphAI", "Optional: the scored news card on stock pages.", "https://alphai.io"],
  ["MongoDB Atlas", "Users, watchlists, named lists, alerts and rate limits.", "https://www.mongodb.com/atlas"],
  ["Kit", "Newsletter broadcasts for the weekly digest.", "https://kit.com"],
];

export default function ApiDocsPage() {
  return (
    <>
      <PageHead title="How OpenStock" accent="works." lead={<b>A transparent look at the event-driven, multi-provider system behind your market data and emails.</b>}>
        <Button href={LINKS.github}>Read the code</Button>
        <ul className="flex w-full flex-wrap gap-2 pt-2">
          <li className="os-chip">v{LATEST_RELEASE.id.replaceAll("-", ".")}</li>
          <li className="os-chip">Gemini with MiniMax fallback</li>
          <li className="os-chip">Open source · AGPL-3.0</li>
        </ul>
      </PageHead>

      <section id="market-data" className="os-section">
        <SectionDivider index={1} total={4} label="Market data" />
        <div className="os-container os-head flex flex-col gap-5">
          <SectionHeading accent="one cache." className="pb-2">Two data modes,</SectionHeading>
          <Reveal as="p" className="os-read max-w-[700px]">
            <b>Charts always stream from TradingView.</b> Everything we price ourselves goes through a shared cache with timeouts, so a slow provider never stalls a page.
          </Reveal>
        </div>
        <div className="os-container os-rule-t grid min-[768px]:grid-cols-2">
          {DATA_MODES.map(({ name, cadence, body }, index) => (
            <div key={name} className="flex min-w-0 flex-col gap-4 border-[var(--line)] p-[var(--cell)] max-[767px]:[&+div]:border-t min-[768px]:gap-6 min-[768px]:[&+div]:border-l">
              <h3 className="os-h4">{name}</h3>
              <Reveal delay={index * 80} className="flex flex-col gap-3">
                <p className="os-h3 os-accent">{cadence}</p>
                {/* The env var name is one long word; let it break instead of widening the page on phones */}
                <p className="os-desc max-w-[480px] [overflow-wrap:anywhere]">{body}</p>
              </Reveal>
            </div>
          ))}
        </div>
        <div className="os-container os-rule-t">
          <table className="w-full border-collapse text-left">
            <caption className="sr-only">What each market gets</caption>
            <thead>
              <tr className="os-mono align-bottom text-[var(--muted)]">
                <th scope="col" className="w-[42%] px-[var(--cell)] py-4 font-normal min-[768px]:w-1/2">Market</th>
                <th scope="col" className="px-2 py-4 font-normal min-[768px]:px-3">Charts</th>
                <th scope="col" className="px-[var(--cell)] py-4 font-normal">Our quotes and alerts</th>
              </tr>
            </thead>
            <tbody>
              {COVERAGE.map(([market, charts, quotes]) => (
                <tr key={market} className="os-rule-t os-row-hover">
                  <th scope="row" className="px-[var(--cell)] py-4 font-medium">{market}</th>
                  <td className="px-2 py-4 text-[var(--muted)] min-[768px]:px-3">{charts}</td>
                  <td className={`px-[var(--cell)] py-4 ${quotes === "Yes" ? "font-medium text-[var(--accent)]" : "text-[var(--muted)]"}`}>{quotes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="os-container os-cell os-rule-t os-rule-b">
          <Button href={`${LINKS.github}/blob/main/MARKET_SUPPORT.md`} variant="secondary">Full market support notes</Button>
        </div>
      </section>

      <section id="ai" className="os-section">
        <SectionDivider index={2} total={4} label="AI" />
        <div className="os-container os-head flex flex-col gap-5">
          <SectionHeading accent="with a provider." className="pb-2 min-[996px]:w-3/4">Emails that don’t go down</SectionHeading>
          <Reveal as="p" className="os-read max-w-[760px] [overflow-wrap:anywhere]">
            <b>Welcome emails and news summaries are written by Gemini 2.5 Flash-Lite.</b> If it fails, the request is retried on MiniMax (MiniMax-M3.1-Flash by default), or on Siray when that is the only fallback key set. Set MINIMAX_MODEL to MiniMax-M3 or keep your configured model override.
          </Reveal>
        </div>
        <ol className="os-container os-rule-t os-rule-b grid min-[996px]:grid-cols-5">
          {FLOW.map((step, index) => (
            <li key={step} className="relative flex items-baseline gap-4 border-[var(--line)] p-[var(--cell)] max-[995px]:[&+li]:border-t min-[996px]:flex-col min-[996px]:gap-10 min-[996px]:[&+li]:border-l">
              {index > 0 && <Mark className="-left-[7px] -top-[7px] max-[995px]:hidden" />}
              <span className="os-mono text-[var(--accent)]">{index + 1}</span>
              <Reveal as="span" kind="from-left" delay={index * 90} className="font-medium">{step}</Reveal>
            </li>
          ))}
        </ol>
      </section>

      <section id="jobs" className="os-section">
        <SectionDivider index={3} total={4} label="Background jobs" />
        <div className="os-container os-head">
          <SectionHeading accent="things moving." className="pb-2">Three jobs keep</SectionHeading>
        </div>
        <ul className="os-container os-rule-t">
          {JOBS.map(({ title, trigger, body }) => (
            <li key={title} className="os-rule-b os-row-hover grid min-[768px]:grid-cols-[3fr_3fr_6fr] min-[768px]:[&>*+*]:border-l min-[768px]:[&>*+*]:border-[var(--line)] min-[768px]:[&>*]:py-6">
              <p className="os-mono px-[var(--cell)] pt-5 !leading-8 text-[var(--accent)]">{trigger}</p>
              <h3 className="os-h4 px-[var(--cell)]">{title}</h3>
              <div className="px-[var(--cell)] pb-5 pt-2">
                <Reveal as="p" className="os-desc min-[768px]:pt-1">{body}</Reveal>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section id="stack" className="os-section">
        <SectionDivider index={4} total={4} label="Stack" />
        <div className="os-container os-head">
          <SectionHeading accent="you can inspect." className="pb-2">Built on services</SectionHeading>
        </div>
        <CellGrid columns="min-[640px]:grid-cols-2 min-[996px]:grid-cols-3">
          {STACK.map(([name, body, url]) => (
            <li key={name}>
              <CellLink href={url}>
                <span className="os-h4 underline-offset-4 group-hover:underline group-focus-visible:underline">{name}</span>
                <span className="os-desc">{body}</span>
              </CellLink>
            </li>
          ))}
        </CellGrid>
      </section>
    </>
  );
}
