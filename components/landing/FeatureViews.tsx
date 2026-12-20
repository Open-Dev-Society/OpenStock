"use client";

// Five of the six views. Each fills the box it's given. They show names and SEC facts, and TradingView for a chart.

import Link from "next/link";
import { useRef, useState } from "react";
import { Button, Segmented } from "@/components/site/controls";
import { SearchIcon } from "@/components/site/icons";
import { useSignedIn } from "@/components/site/signed-in";
import { StarButton, useYourList } from "@/components/site/your-list";
import CompanyLogo from "@/components/stocks/CompanyLogo";
import { withNext } from "@/lib/next-path";
import { COMPANIES, companyOf, stockPage, tvSymbol, type Company } from "./companies";
import LiveChart, { type Range } from "./LiveChart";
import { ViewBar } from "./ViewBar";

const pick = (symbols: ReadonlyArray<string>) => symbols.flatMap((symbol) => companyOf(symbol) ?? []);

/** A company on a ruled row: logo, name, what it does, star. */
function Row({ company, strong = true, className = "" }: { readonly company: Company; readonly strong?: boolean; readonly className?: string }) {
  const row = useRef<HTMLLIElement>(null);
  return (
    <li ref={row} className={`os-row-hover relative flex min-h-14 items-center gap-4 border-[var(--line)] pl-[var(--cell)] pr-1 min-[996px]:min-h-0 min-[996px]:pr-3 ${className}`}>
      <CompanyLogo ticker={company.symbol} name={company.name} size={32} />
      <Link href={stockPage(company.symbol)} className={`min-w-0 flex-1 truncate text-[16px] leading-6 after:absolute after:inset-0 min-[996px]:text-[length:var(--text-lead)] min-[996px]:leading-8 ${strong ? "" : "text-[var(--muted)]"}`}>
        {company.name}
      </Link>
      <span className="os-mono text-[var(--muted)] max-sm:hidden">{company.kind}</span>
      <span className="os-mono w-14 text-[var(--accent)]">{company.symbol}</span>
      <StarButton symbol={company.symbol} name={company.name} row={row} className="relative z-[1]" />
    </li>
  );
}

/* Search: type, and the twelve companies on this page narrow down. */
const SHOWN = 7;

export function SearchView() {
  const [query, setQuery] = useState("");
  const wanted = query.trim().toLowerCase();
  const found = COMPANIES.filter(({ symbol, name, kind }) => `${symbol} ${name} ${kind}`.toLowerCase().includes(wanted));
  return (
    <div className="os-view flex h-full flex-col">
      <label className="flex h-16 shrink-0 items-center gap-4 border-b border-[var(--line-strong)] px-[var(--cell)] min-[996px]:h-20">
        <SearchIcon className="size-5 shrink-0 text-[var(--accent)]" />
        <span className="sr-only">Search the companies on this page</span>
        <input
          type="search"
          name="company"
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Find a company"
          className="h-12 min-w-0 flex-1 bg-transparent text-[length:var(--text-h4)] leading-[var(--leading-h4)] tracking-[var(--tracking-h4)] text-[var(--ink)] placeholder:text-[var(--muted)]"
        />
        <kbd className="os-chip max-[995px]:!hidden">⌘K</kbd>
      </label>
      <ul className="min-h-[280px] flex-1 min-[996px]:grid min-[996px]:min-h-0 min-[996px]:grid-rows-[repeat(7,minmax(0,1fr))]">
        {found.slice(0, SHOWN).map((company) => (
          <Row key={company.symbol} company={company} className="border-b max-[995px]:[&:nth-child(n+6)]:hidden" />
        ))}
        {found.length === 0 && <li className="os-desc row-span-3 p-[var(--cell)]">No match among the twelve companies here. The app looks through every exchange it covers.</li>}
      </ul>
      <p role="status" className="os-mono flex h-12 shrink-0 items-center px-[var(--cell)] text-[var(--muted)]">
        {found.length} of {COMPANIES.length} companies on this page
      </p>
    </div>
  );
}

/* Watchlist: the visitor's own list, its free rows filled with companies to add. */
const ROWS = 6;
const IDEAS = ["AAPL", "MSFT", "DIS", "KO", "NVDA", "NFLX", "TSLA", "WMT", "GOOGL", "AMZN", "INTC", "META"];

export function WatchlistView() {
  const { list, has } = useYourList();
  // The visitor can star any company on the site: one from outside the twelve is counted, not drawn
  const mine = pick(list.map(({ symbol }) => symbol));
  const rows = [...mine, ...pick(IDEAS).filter(({ symbol }) => !has(symbol))].slice(0, ROWS);
  return (
    <div className="os-view flex h-full flex-col">
      <ViewBar left="Watchlist">
        <p className="shrink-0">{list.length} of 50</p>
      </ViewBar>
      <p className="os-h4 shrink-0 px-[var(--cell)] py-5">
        {list.length === 0 ? "Nothing starred yet. Start with one of these." : `${list.length} ${list.length === 1 ? "company" : "companies"} on your list.`}
      </p>
      <ul className="grid min-h-0 flex-1 min-[996px]:grid-rows-[repeat(6,minmax(0,1fr))]">
        {rows.map((company) => (
          <Row key={company.symbol} company={company} strong={has(company.symbol)} className="border-t max-[995px]:[&:nth-child(n+5)]:hidden" />
        ))}
      </ul>
      <p className="os-label shrink-0 border-t border-[var(--line)] px-[var(--cell)] py-3.5 text-[var(--muted)]">Sign in, and each one shows its price and the day&apos;s change.</p>
    </div>
  );
}

/* Charts: the first company on the visitor's list, to the edges of the view. */
const SPANS = [
  { value: "1M", label: "1 month" },
  { value: "12M", label: "1 year" },
  { value: "60M", label: "5 years" },
] as const;

export function ChartView() {
  const { list } = useYourList();
  const company = pick(list.map(({ symbol }) => symbol))[0] ?? companyOf("GOOGL") ?? COMPANIES[0];
  const [range, setRange] = useState<Range>("12M");
  return (
    <div className="os-view flex h-full flex-col">
      <ViewBar left={`Charts / ${company.symbol}`}>
        <p className="shrink-0">TradingView</p>
      </ViewBar>
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-4 p-[var(--cell)]">
        <p className="flex items-center gap-4">
          <CompanyLogo ticker={company.symbol} name={company.name} size={40} />
          <span className="os-h3">{company.name}</span>
        </p>
        <Segmented label="How far back" value={range} onChange={setRange} options={SPANS} className="!bg-[var(--paper)]" />
      </div>
      <div className="relative min-h-72 flex-1 border-t border-[var(--line)] min-[996px]:min-h-0">
        <LiveChart symbol={tvSymbol(company)} name={company.name} range={range} className="!absolute inset-0" />
      </div>
    </div>
  );
}

/* Company pages: facts from SEC filings, set large. Only ones that don't go stale; the page has the filings. */
const PAGES = {
  AAPL: { sector: "Information Technology", yearEnds: "Late September", incorporated: "California" },
  WMT: { sector: "Consumer Staples", yearEnds: "31 January", incorporated: "Delaware" },
  DIS: { sector: "Communication Services", yearEnds: "Around 30 September", incorporated: "Delaware" },
  TSLA: { sector: "Consumer Discretionary", yearEnds: "31 December", incorporated: "Texas" },
} as const;
type Page = keyof typeof PAGES;
const PAGE_OPTIONS = (Object.keys(PAGES) as Page[]).map((value) => ({ value, label: value }));

export function PagesView() {
  const [symbol, setSymbol] = useState<Page>("AAPL");
  const signedIn = useSignedIn();
  const company = companyOf(symbol) ?? COMPANIES[0];
  const { sector, yearEnds, incorporated } = PAGES[symbol];
  const facts = [
    ["Listed since", String(company.listed)],
    ["Exchange", company.exchange],
    ["Financial year ends", yearEnds],
    ["Incorporated in", incorporated],
  ];
  return (
    <div className="os-view flex h-full flex-col">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] px-[var(--cell)] py-3">
        <Segmented label="Company" value={symbol} onChange={setSymbol} className="!bg-[var(--paper)]" options={PAGE_OPTIONS} />
        <Button href={signedIn ? `/stocks/${symbol}` : withNext("/sign-in", `/stocks/${symbol}`)} variant="secondary" className="!bg-[var(--control)]">
          Open the {symbol} page
        </Button>
      </div>
      <div key={symbol} className="os-wipe-right flex min-h-0 flex-1 flex-col">
        <div className="flex shrink-0 items-center gap-5 px-[var(--cell)] py-8">
          <CompanyLogo ticker={symbol} name={company.name} size={56} />
          <div>
            <p className="os-h2">{company.name}</p>
            <p className="os-label mt-1 text-[var(--muted)]">{sector}. Filings from SEC EDGAR.</p>
          </div>
        </div>
        <dl className="grid min-h-0 flex-1 grid-cols-2 min-[996px]:grid-rows-2">
          {facts.map(([name, value], index) => (
            <div key={name} className={`flex flex-col justify-between gap-6 border-t border-[var(--line)] p-[var(--cell)] ${index % 2 === 1 ? "border-l" : ""}`}>
              <dt className="os-label text-[var(--muted)]">{name}</dt>
              <dd className="os-h4 max-sm:!text-[18px] max-sm:!leading-6">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

/* Monday digest: the email itself, a sheet running off the view's corner. */
export function DigestView() {
  const { list } = useYourList();
  const mine = pick(list.map(({ symbol }) => symbol));
  const about = [...mine, ...pick(["AAPL", "NVDA", "DIS"]).filter((each) => !mine.includes(each))].slice(0, 3);
  return (
    <div className="os-view flex h-full flex-col">
      <ViewBar left="Inbox / OpenStock">
        <p className="shrink-0">Example</p>
      </ViewBar>
      <div className="ml-[var(--cell)] mt-[var(--cell)] flex min-h-0 flex-1 flex-col border-l border-t border-[var(--line-strong)] bg-[var(--paper)] min-[996px]:ml-16 min-[996px]:mt-10">
        <div className="shrink-0 p-[var(--cell)]">
          <p className="os-h2">Your week</p>
          <p className="os-desc mt-2">The news on what you watch, in a few lines each.</p>
        </div>
        <ul className="grid min-h-0 flex-1 min-[996px]:grid-rows-3">
          {about.map((company) => (
            <li key={company.symbol} className="flex items-center gap-4 border-t border-[var(--line)] px-[var(--cell)] py-4 min-[996px]:py-0">
              <CompanyLogo ticker={company.symbol} name={company.name} size={32} />
              <div className="min-w-0">
                <p className="text-[16px] font-medium leading-6">{company.name}</p>
                <p className="os-label text-[var(--muted)]">The week&apos;s headlines, summed up by AI.</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="os-label shrink-0 border-t border-[var(--line)] px-[var(--cell)] py-3.5 text-[var(--muted)]">It arrives on Monday, before the US market opens.</p>
      </div>
    </div>
  );
}
