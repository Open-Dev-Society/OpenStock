"use client";

// The search on /s. The list itself is server HTML (every company a plain link); this only hides the rows that don't
// match, so no list is sent twice and a keystroke never renders 518 rows.

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/site/controls";
import { SectionHeading } from "@/components/site/frame";
import { SearchIcon } from "@/components/site/icons";
import { LINKS } from "@/components/site/links";
import { StarButton } from "@/components/site/your-list";
import { rank } from "./find";

type Match = { readonly name: string; readonly symbol: string; readonly href: string };

/** The star at the end of a row. Pressing it sends a copy of the company's cell to the list bar. */
export function RowStar({ symbol, name }: { readonly symbol: string; readonly name: string }) {
  const cell = useRef<HTMLElement | null>(null);
  return (
    <span ref={(element) => void (cell.current = element?.closest("tr")?.querySelector<HTMLElement>("[data-fly]") ?? null)}>
      <StarButton symbol={symbol} name={name} row={cell} className="relative z-[1] mx-auto !size-11" />
    </span>
  );
}

export function Finder({ sectors, total, children }: { readonly sectors: ReadonlyArray<string>; readonly total: number; /** the tables, one per sector */ readonly children: ReactNode }) {
  const [query, setQuery] = useState("");
  const [sector, setSector] = useState("");
  const [count, setCount] = useState(total);
  const [first, setFirst] = useState<Match | null>(null);
  const field = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const show = (nextQuery: string, nextSector: string) => {
    setQuery(nextQuery);
    setSector(nextSector);
    let found = 0;
    let best = Infinity;
    let top: Match | null = null;
    for (const group of list.current?.querySelectorAll<HTMLElement>("table[data-sector]") ?? []) {
      const wanted = nextSector === "" || group.dataset.sector === nextSector;
      let inGroup = 0;
      for (const row of group.querySelectorAll<HTMLElement>("tr[data-find]")) {
        const score = wanted ? rank(row.dataset.find ?? "", nextQuery) : -1;
        row.hidden = score < 0;
        if (score < 0) continue;
        inGroup += 1;
        const link = score < best ? row.querySelector("a") : null;
        if (link === null) continue;
        best = score;
        top = { name: row.dataset.name ?? "", symbol: row.dataset.symbol ?? "", href: link.getAttribute("href") ?? "" };
      }
      group.hidden = inGroup === 0;
      found += inGroup;
    }
    setCount(found);
    setFirst(nextQuery.trim() === "" ? null : top);
  };
  const open = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (first !== null) router.push(first.href);
  };

  return (
    <>
      <div className="os-container grid min-[996px]:grid-cols-12">
        <div className="os-cell max-[995px]:pb-0 min-[996px]:col-span-4 min-[996px]:self-center">
          <SectionHeading accent={`all ${total}`}>Search</SectionHeading>
        </div>
        <form role="search" onSubmit={open} className="os-cell grid content-center gap-x-4 gap-y-3 min-[640px]:grid-cols-[minmax(0,1fr)_240px] min-[996px]:col-span-8 min-[996px]:border-l min-[996px]:border-[var(--line)]">
          <div className="os-field">
            <label htmlFor="stocks-search">Company, ticker or industry</label>
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-[var(--accent)]" />
              <input
                ref={field}
                id="stocks-search"
                type="search"
                value={query}
                onChange={(event) => show(event.target.value, sector)}
                placeholder="Apple, AAPL or banks"
                autoComplete="off"
                spellCheck={false}
                enterKeyHint="go"
                aria-describedby="stocks-search-hint"
                className="os-input !min-h-14 !pl-12 !text-[18px]"
              />
            </div>
          </div>
          <div className="os-field">
            <label htmlFor="stocks-sector">Sector</label>
            <select id="stocks-sector" value={sector} onChange={(event) => show(query, event.target.value)} className="os-input !min-h-14 cursor-pointer !text-[16px] transition-colors hover:!border-[var(--accent)]">
              <option value="">All sectors</option>
              {sectors.map((each) => (
                <option key={each} value={each}>
                  {each}
                </option>
              ))}
            </select>
          </div>
          <p id="stocks-search-hint" className={`os-desc ${first === null ? "max-[639px]:hidden" : ""}`}>
            {first === null ? (count === 0 ? "Nothing to open yet." : "Press Enter to open the best match.") : `Press Enter to open ${first.name} (${first.symbol}).`}
          </p>
          <p role="status" className="os-mono self-center text-[var(--muted)] min-[640px]:text-right">
            {count} of {total} companies
          </p>
        </form>
      </div>

      <div ref={list} hidden={count === 0} data-filtered={count < total || undefined}>
        {children}
      </div>
      {count === 0 && (
        <div className="os-container os-cell os-rule-t os-rule-b flex flex-col items-start gap-6 !py-10">
          <p className="os-read max-w-[720px] [overflow-wrap:anywhere]">
            <b>No company here matches “{query.trim().slice(0, 60)}”{sector === "" ? "" : ` in ${sector}`}.</b> These pages cover the S&amp;P 500 and the Nasdaq-100. The app searches further.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={() => {
                show("", "");
                field.current?.focus();
              }}
            >
              Clear the search
            </Button>
            <Button href={LINKS.getStarted} variant="secondary">
              Search in the app
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
