"use client";

// Features. One list in the markup: on a laptop each item's view lies over the left two thirds and the one in step
// shows; on a phone the same items run down the page, each with its view under its name.

import { useEffect, useRef, useState, type CSSProperties, type FocusEvent, type ReactNode } from "react";
import { Button } from "@/components/site/controls";
import { SectionDivider, SectionHeading } from "@/components/site/frame";
import { LINKS } from "@/components/site/links";
import { Reveal, type RevealKind } from "@/components/site/reveal";
import { AlertView } from "./AlertView";
import { ChartView, DigestView, PagesView, SearchView, WatchlistView } from "./FeatureViews";
import styles from "./features.module.css";

type Feature = {
  readonly name: string;
  readonly lead: string;
  readonly rest: string;
  /** Its share of the scroll: the alert needs longer. */
  readonly share: number;
  readonly enter: RevealKind;
  readonly view: (active: boolean) => ReactNode;
};

const FEATURES: ReadonlyArray<Feature> = [
  { name: "Search", lead: "Type a name or a ticker.", rest: "⌘K finds any company we cover and opens it as a tab.", share: 1.2, enter: "wipe-left", view: () => <SearchView /> },
  { name: "Watchlist", lead: "Star up to 50 stocks.", rest: "Sort them into ten named lists if you like.", share: 1, enter: "wipe-right", view: () => <WatchlistView /> },
  { name: "Alerts", lead: "Pick a price or an average.", rest: "You get an email when it crosses.", share: 1.5, enter: "fade", view: (active) => <AlertView active={active} /> },
  { name: "Charts", lead: "TradingView, full screen.", rest: "With candles, technicals, financials and what people say about the stock.", share: 1, enter: "wipe-up", view: () => <ChartView /> },
  { name: "Company pages", lead: "Everything on one page.", rest: "Chart, financials and SEC filings, with a free account.", share: 1, enter: "wipe-left", view: () => <PagesView /> },
  { name: "Monday digest", lead: "One email a week.", rest: "AI sums up the news on what you watch.", share: 1.2, enter: "wipe-down", view: () => <DigestView /> },
];

export default function Features() {
  const [{ active, previous }, setStep] = useState<{ readonly active: number; readonly previous?: number }>({ active: 0 });
  const steps = useRef<Array<HTMLDivElement | null>>([]);
  const panel = useRef<HTMLDivElement>(null);

  const show = (next: number) => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setStep((now) => (now.active === next ? now : still ? { active: next } : { active: next, previous: now.active }));
  };

  // While the panel is pinned, the step lying across the middle of the window is the one on show.
  useEffect(() => {
    const watch = new IntersectionObserver(
      (entries) => {
        const entered = entries.find((entry) => entry.isIntersecting);
        if (entered !== undefined) show(steps.current.indexOf(entered.target as HTMLDivElement));
      },
      { rootMargin: "-50% 0px -49% 0px" },
    );
    steps.current.forEach((step) => step && watch.observe(step));
    return () => watch.disconnect();
  }, []);

  // Scrolls to the middle of a step, or as near to it as the panel stays pinned.
  const go = (index: number, behavior: ScrollBehavior = "smooth") => {
    const box = steps.current[index]?.getBoundingClientRect();
    const held = panel.current;
    const stage = held?.parentElement?.getBoundingClientRect();
    if (box === undefined || held === null || stage === undefined || getComputedStyle(held).position !== "sticky") return show(index);
    const pin = parseFloat(getComputedStyle(held).top);
    const first = stage.top - pin;
    const last = stage.bottom - pin - held.offsetHeight;
    window.scrollBy({ top: Math.min(last, Math.max(first, box.top + box.height / 2 - window.innerHeight / 2)), behavior });
  };

  // Tabbing through a view makes the browser scroll to each control, and that scroll would move on to the next step and
  // hide the one in focus. With the panel pinned first, every control is already on screen.
  const pinForKeyboard = (event: FocusEvent<HTMLElement>, index: number) => {
    const held = panel.current;
    if (held === null || event.target instanceof HTMLInputElement || !event.target.matches(":focus-visible")) return;
    const { top } = held.getBoundingClientRect();
    if (getComputedStyle(held).position === "sticky" && Math.abs(top - parseFloat(getComputedStyle(held).top)) > 1) go(index, "instant");
  };

  return (
    <section id="features" aria-label="Features" className="os-section">
      <SectionDivider index={2} total={8} label="Features" />
      <div className={`os-container ${styles.stage}`}>
        <div aria-hidden="true" className={`pointer-events-none absolute inset-0 flex-col ${styles.steps}`}>
          {FEATURES.map((feature, index) => (
            <div
              key={feature.name}
              ref={(element) => {
                steps.current[index] = element;
              }}
              style={{ flex: `${feature.share} 0 0` }}
            />
          ))}
        </div>

        <div ref={panel} className={`flex flex-col ${styles.panel}`}>
          <div className="flex flex-1 flex-col min-[996px]:ml-[66.6667%] min-[996px]:border-l min-[996px]:border-[var(--line)]">
            <SectionHeading accent="your list" className="px-[var(--cell)] pb-8 pt-10 min-[996px]:pb-7 min-[996px]:pt-6">
              Everything on
            </SectionHeading>

            <ul className="[--row:56px] min-[996px]:border-b min-[996px]:border-[var(--line)]">
              {FEATURES.map((feature, index) => {
                const on = index === active;
                return (
                  <li key={feature.name}>
                    <div className="relative border-t border-[var(--line)] max-[995px]:px-[var(--cell)] max-[995px]:py-5">
                      <h3 className={`os-h4 transition-colors duration-[var(--dur-base)] min-[996px]:flex min-[996px]:h-[calc(var(--row)-1px)] min-[996px]:items-center min-[996px]:px-[var(--cell)] ${on ? "" : "min-[996px]:!text-[var(--muted)]"}`}>{feature.name}</h3>
                      <button
                        type="button"
                        aria-label={`Show ${feature.name}`}
                        aria-current={on ? "step" : undefined}
                        onClick={() => go(index)}
                        className="os-row-hover absolute inset-0 hidden cursor-pointer -outline-offset-2! min-[996px]:block"
                      />
                      {index === 0 && (
                        // The accent tick on the right rail slides to the name in step: every row above that one is closed
                        <span
                          aria-hidden="true"
                          style={{ "--at": active } as CSSProperties}
                          className="pointer-events-none absolute right-0 top-0 z-[1] hidden h-[var(--row)] w-0.5 translate-y-[calc(var(--at)*var(--row))] bg-[var(--accent)] transition-transform duration-[var(--dur-base)] ease-[var(--ease-out)] motion-reduce:transition-none min-[996px]:block"
                        />
                      )}
                      {/* Opens to the height of its own words, however many lines they take */}
                      <div className={`grid transition-[grid-template-rows] duration-[var(--dur-base)] ease-[var(--ease-out)] motion-reduce:transition-none ${on ? "grid-rows-[1fr]" : "grid-rows-[1fr] min-[996px]:grid-rows-[0fr]"}`}>
                        <div className="min-h-0 overflow-hidden">
                          <p className={`os-desc max-[995px]:mt-1 min-[996px]:px-[var(--cell)] min-[996px]:pb-5 ${on ? "" : "min-[996px]:invisible"}`}>
                            <b>{feature.lead}</b> {feature.rest}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div
                      inert={index === previous}
                      onFocus={(event) => pinForKeyboard(event, index)}
                      onAnimationEnd={(event) => {
                        // Wiped over: the view beneath can go.
                        if (event.target === event.currentTarget) setStep((now) => (now.active === index ? { active: index } : now));
                      }}
                      className={`border-t border-[var(--line)] min-[996px]:absolute min-[996px]:inset-y-0 min-[996px]:left-0 min-[996px]:w-2/3 min-[996px]:border-t-0 ${
                        on ? `min-[996px]:z-[2] ${previous === undefined ? "" : "os-wipe-left"}` : index === previous ? "min-[996px]:z-[1]" : "min-[996px]:invisible"
                      }`}
                    >
                      <Reveal kind={feature.enter} className="h-full">
                        {feature.view(on)}
                      </Reveal>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="mt-auto border-t border-[var(--line)] px-[var(--cell)] py-5 min-[996px]:border-t-0">
              <Button href={LINKS.getStarted} className="max-[995px]:w-full">
                Get started free
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
