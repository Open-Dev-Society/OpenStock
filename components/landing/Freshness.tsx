"use client";

// Data and price. The moment: the same hour drawn twice on one ruler, once with the free plan's single refresh and once
// with the 240 of the other two. Pointing at any minute says how old the price would be on each.

import { useState } from "react";

import { HOUR, HourRuler, HourStrip, spell } from "./hour";
import { Button, Segmented } from "@/components/site/controls";
import { Mark, SectionDivider, SectionHeading } from "@/components/site/frame";
import { LINKS } from "@/components/site/links";
import { Reveal } from "@/components/site/reveal";

type Plan = "community" | "cloud" | "self-host";

const OPTIONS = [
  { value: "community", label: "Community · Free" },
  { value: "cloud", label: "Cloud · Paid" },
  { value: "self-host", label: "Self-host · Free" },
] as const;

const PLANS: Record<Plan, { readonly every: number; readonly price: string; readonly detail: string; readonly action: string; readonly href: string }> = {
  community: {
    every: HOUR,
    price: "Free",
    detail: "This site. Everyone shares the same hourly quotes.",
    action: "Get started free",
    href: LINKS.getStarted,
  },
  cloud: {
    every: 15,
    price: "$5 a month",
    detail: "Coming soon. The same app with price alerts by email, and nothing to set up.",
    action: "Get notified on Discord",
    href: LINKS.discord,
  },
  "self-host": {
    every: 15,
    price: "Free",
    detail: "Your own server and Finnhub keys, with price alerts by email.",
    action: "See the setup",
    href: "#self-host",
  },
};

const BANDS = [
  { every: HOUR, count: "1", unit: "update an hour", oldest: "Up to 1 hour old", who: "Community" },
  { every: 15, count: "240", unit: "updates an hour", oldest: "Up to 15 s old", who: "Cloud, Self-host" },
] as const;

export default function Freshness() {
  const [plan, setPlan] = useState<Plan>("community");
  const [at, setAt] = useState(47 * 60 + 10);
  const { every, price, detail, action, href } = PLANS[plan];

  return (
    <section id="data" aria-label="Data and price" className="os-section">
      <SectionDivider index={4} total={8} label="Data" />

      <div className="os-container os-head grid gap-6 min-[996px]:grid-cols-12 min-[996px]:items-end">
        <SectionHeading accent="a price?" className="min-[996px]:col-span-7">
          How fresh do you need
        </SectionHeading>
        <Reveal as="p" delay={90} className="os-read min-[996px]:col-span-5 min-[996px]:col-start-8">
          <b>Charts are the same, free or paid.</b> They come from TradingView, some exchanges are delayed, and each chart shows its own label. A paid plan refreshes the quotes beside them more often, and adds email alerts.
        </Reveal>
      </div>

      <Reveal kind="fade" className="os-container os-rule-t flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-[var(--cell)] py-4">
        <Segmented label="Plan" options={OPTIONS} value={plan} onChange={setPlan} className="max-sm:w-full max-sm:[&>button]:flex-1 max-sm:[&>button]:whitespace-nowrap" />
        <p className="text-[length:var(--text-body)] text-[var(--muted)]">Point at any minute to compare the two.</p>
      </Reveal>

      <div className="os-container os-rule-t os-rule-b has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-[var(--accent)]">
        <Mark className="-left-1.5 -top-[7px]" />
        <Mark className="-right-1.5 -top-[7px]" />
        <Mark className="-bottom-[7px] -left-1.5" />
        <Mark className="-bottom-[7px] -right-1.5" />

        <input
          type="range"
          min={0}
          max={HOUR - 1}
          step={1}
          value={at}
          onChange={(event) => setAt(Number(event.target.value))}
          onKeyDown={(event) => {
            const step = { ArrowRight: 20, ArrowUp: 20, ArrowLeft: -20, ArrowDown: -20 }[event.key];
            if (step === undefined) return;
            event.preventDefault();
            setAt((now) => Math.min(HOUR - 1, Math.max(0, now + step)));
          }}
          aria-label="Moment in the hour"
          aria-valuetext={`${spell(at)} into the hour, the price is ${spell(at)} old on Community and ${spell(at % 15)} old on Cloud or Self-host`}
          className="sr-only left-0 top-0"
        />

        {BANDS.map((band, index) => {
          const chosen = band.every === every;
          return (
            <div key={band.count} className={`grid min-[996px]:grid-cols-[278px_1fr] ${index === 0 ? "" : "border-t border-[var(--line)]"}`}>
              <div className={`relative flex items-baseline justify-between gap-x-4 px-[var(--cell)] py-4 transition-colors duration-[var(--dur-base)] motion-reduce:transition-none max-[995px]:flex-wrap min-[996px]:flex-col min-[996px]:justify-center min-[996px]:border-r min-[996px]:border-[var(--line)] ${chosen ? "bg-[var(--tint)]" : ""}`}>
                <span aria-hidden="true" className={`absolute inset-y-0 left-0 w-0.5 origin-top bg-[var(--accent)] transition-transform duration-[var(--dur-base)] ease-[var(--ease-out)] motion-reduce:transition-none ${chosen ? "" : "scale-y-0"}`} />
                <p className="os-mono text-[var(--muted)] max-[995px]:w-full">{band.who}</p>
                <h3 className="flex items-baseline gap-3 min-[996px]:mt-1">
                  <span className="os-h2">{band.count}</span>
                  <span className="os-label whitespace-nowrap">{band.unit}</span>
                </h3>
                <p className="os-mono min-[996px]:mt-1">{band.oldest}</p>
              </div>
              <Reveal kind="wipe-right" delay={index * 120} className="min-w-0">
                <HourStrip every={band.every} at={at} onRead={setAt} strong={chosen} className="h-28 min-[996px]:h-44" />
              </Reveal>
            </div>
          );
        })}
        <div className="grid border-t border-[var(--line-strong)] min-[996px]:grid-cols-[278px_1fr]">
          <p className="os-mono flex items-center border-r border-[var(--line)] px-[var(--cell)] text-[var(--muted)] max-[995px]:hidden">Minutes</p>
          <HourRuler />
        </div>
      </div>

      <div className="os-container os-rule-b" aria-live="polite">
        <div key={plan} className="os-rise grid min-h-[168px] content-start gap-4 p-[var(--cell)] min-[996px]:min-h-[104px] min-[996px]:grid-cols-12 min-[996px]:content-center min-[996px]:items-center">
          <h3 className="os-h4 min-[996px]:col-span-3">{price}</h3>
          <p className="os-desc min-[996px]:col-span-6">{detail}</p>
          <div className="min-[996px]:col-span-3 min-[996px]:justify-self-end">
            <Button href={href} variant={plan === "community" ? "primary" : "secondary"}>
              {action}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
