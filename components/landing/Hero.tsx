"use client";

// Twelve companies stand in one ruled row, in the order they were listed: each opens its page, and its star lifts a
// copy of the cell into the Your list bar. Under the row, the dashboard's index pulse, live.

import Link from "next/link";
import { useRef, type CSSProperties } from "react";
import { Button, TextLink } from "@/components/site/controls";
import { Mark } from "@/components/site/frame";
import { LINKS } from "@/components/site/links";
import { StarButton } from "@/components/site/your-list";
import CompanyLogo from "@/components/stocks/CompanyLogo";
import { REGISTERED_USERS } from "@/lib/sponsors";
import { COMPANIES, stockPage, type Company } from "./companies";
import LiveChart from "./LiveChart";
import { MarketStatus } from "./MarketStatus";
import { ViewBar } from "./ViewBar";

const PULSE = [
  ["AMEX:SPY", "S&P 500 fund"],
  ["NASDAQ:QQQ", "Nasdaq 100 fund"],
  ["AMEX:DIA", "Dow 30 fund"],
  ["AMEX:IWM", "Russell 2000 fund"],
] as const;

function Cell({ company, index }: { readonly company: Company; readonly index: number }) {
  const cell = useRef<HTMLLIElement>(null);
  return (
    <li ref={cell} className="os-rise relative h-[88px] border-b border-r border-[var(--line)]" style={{ "--delay": `${index * 40}ms` } as CSSProperties}>
      <Link
        href={stockPage(company.symbol)}
        aria-label={`Open ${company.name}, listed ${company.listed}`}
        className="os-row-hover flex size-full flex-col justify-between py-3 pl-2 focus-visible:-outline-offset-2 min-[640px]:pl-3"
      >
        <CompanyLogo ticker={company.symbol} name={company.name} size={24} />
        <span className="os-label whitespace-nowrap">{company.name}</span>
      </Link>
      <StarButton symbol={company.symbol} name={company.name} row={cell} className="!absolute right-0 top-1 !size-9" />
    </li>
  );
}

export default function Hero() {
  return (
    <section aria-label="OpenStock" className="flex flex-col">
      <div className="os-container grid min-[996px]:grid-cols-12">
        <h1 className="os-h1 px-[var(--cell)] pb-4 pt-8 min-[996px]:col-span-8 min-[996px]:self-center min-[996px]:py-8">
          Track stocks for free, with <span className="os-accent">code you can read.</span>
        </h1>
        <div className="flex flex-col gap-4 px-[var(--cell)] pb-6 min-[996px]:col-span-4 min-[996px]:justify-center min-[996px]:border-l min-[996px]:border-[var(--line)] min-[996px]:py-6">
          <p className="flex flex-wrap items-baseline gap-x-2">
            <span className="os-h2 tabular-nums">{REGISTERED_USERS}</span>
            <span className="os-desc whitespace-nowrap !text-[var(--ink)]">registered users</span>
          </p>
          <p className="os-desc">
            <b>Star a company to start your list.</b> A free account opens its full page.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button href={LINKS.getStarted}>Get started free</Button>
            <Button href="#self-host" variant="secondary">
              Self-host it
            </Button>
          </div>
        </div>
      </div>

      {/* The row: twelve companies by the year they were listed */}
      <div className="os-container os-rule-t">
        <Mark className="-left-1.5 -top-[7px]" />
        <Mark className="-right-1.5 -top-[7px]" />
        <h2 className="sr-only">Twelve companies, in the order they were listed</h2>
        <div className="relative overflow-clip">
          <ol className="-mr-px grid grid-cols-4 min-[640px]:grid-cols-6 min-[1144px]:grid-cols-12">
            {COMPANIES.map((company, index) => (
              <Cell key={company.symbol} company={company} index={index} />
            ))}
          </ol>
        </div>
      </div>

      {/* The view: the dashboard's first block, between the rails */}
      <div className="os-container os-rise os-rule-b">
        <div className="os-view mx-px">
          <ViewBar left="Indexes">
            <MarketStatus />
          </ViewBar>
          <ul className="grid grid-cols-2 min-[996px]:grid-cols-4">
            {PULSE.map(([symbol, name], index) => (
              <li key={symbol} className={`border-[var(--line)] ${index % 2 === 1 ? "border-l" : ""} ${index > 1 ? "max-[995px]:border-t" : ""} ${index === 2 ? "min-[996px]:border-l" : ""}`}>
                <LiveChart symbol={symbol} name={name} className="h-44 min-[996px]:h-64" />
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="os-container flex min-h-12 flex-wrap items-center justify-between gap-x-6 gap-y-1 px-[var(--cell)] py-3 text-[var(--muted)]">
        <p>
          From the OpenStock dashboard. Charts by{" "}
          <a href="https://www.tradingview.com/" target="_blank" rel="noopener nofollow" className="os-link os-link--ink os-link--inline">
            TradingView
          </a>
          .
        </p>
        <TextLink href={LINKS.stocks}>Browse all US stocks</TextLink>
      </div>
    </section>
  );
}
