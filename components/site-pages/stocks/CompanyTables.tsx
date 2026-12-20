"use client";

// The 518 companies on /s, one table per sector. Every company is a plain link in the server HTML. The rows are as light
// as they can be: no component per star or link (one click handler serves them all), the columns are styled by position
// in stock-pages.css, and the icon is drawn there. What reaches the browser besides the HTML is a short tuple per company.

import { useRouter } from "next/navigation";
import { memo, type MouseEvent } from "react";
import { useSignedIn } from "@/components/site/signed-in";
import { addToList, flyToBar, removeFromList, useYourList } from "@/components/site/your-list";

/** symbol, name, industry, exchange, index, logo file, 1 when the logo needs a light plate */
export type Row = readonly [symbol: string, name: string, industry: string, exchange: string, index: string, logo?: string, light?: 1];
export type Sector = { readonly sector: string; readonly anchor: string; readonly rows: ReadonlyArray<Row> };

const COLUMNS = ["Ticker", "Industry", "Exchange", "Index"];

const Company = memo(function Company({ row: [symbol, name, industry, exchange, index, logo, light], base, starred }: { readonly row: Row; readonly base: string; readonly starred: boolean }) {
  return (
    <tr>
      <th scope="row">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element -- a few KB from our own domain, already sized */}
          {logo ? <img src={`/logos/${logo}`} alt="" width={32} height={32} loading="lazy" className={light && "light"} /> : <i aria-hidden="true">{name[0]}</i>}
          <p>
            <a href={`${base}${encodeURIComponent(symbol)}`}>{name}</a>
            <span>{`${symbol} · ${exchange}`}</span>
          </p>
        </div>
      </th>
      <td>{symbol}</td>
      <td>{industry}</td>
      <td>{exchange}</td>
      <td>{index}</td>
      <td>
        <button type="button" aria-pressed={starred} aria-label={starred ? `Remove ${name} from your list` : `Add ${name} to your list`} />
      </td>
    </tr>
  );
});

export const CompanyTables = memo(function CompanyTables({ sectors }: { readonly sectors: ReadonlyArray<Sector> }) {
  const router = useRouter();
  const { has } = useYourList();
  const base = useSignedIn() ? "/stocks/" : "/s/"; // signed in: straight to the full page

  const click = (event: MouseEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    const row = target.closest<HTMLTableRowElement>("tbody tr");
    const link = row?.querySelector("a");
    if (!row || !link) return;
    if (target.closest("button")) {
      const symbol = row.cells[1].textContent ?? "";
      if (has(symbol)) return removeFromList(symbol);
      const cell = row.querySelector<HTMLElement>("th > div");
      if (cell) flyToBar(cell);
      return addToList({ symbol, name: link.textContent ?? symbol });
    }
    // A plain press stays in the app; with a modifier, or another button, the browser does what it always does
    if (!target.closest("a") || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    router.push(link.getAttribute("href") ?? "/s");
  };

  return (
    <div onClick={click}>
      {sectors.map(({ sector, anchor, rows }) => (
        <table key={sector} id={anchor} data-sector={sector} className="sk-table">
          <colgroup>
            {[0, 1, 2, 3, 4, 5].map((each) => (
              <col key={each} />
            ))}
          </colgroup>
          <thead>
            <tr>
              <th scope="col">
                <h2>
                  {sector} <span className="os-mono">{rows.length}<span className="sr-only"> companies</span></span>
                </h2>
              </th>
              {COLUMNS.map((each) => (
                <th key={each} scope="col">{each}</th>
              ))}
              <th scope="col"><span className="sr-only">Your list</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <Company key={row[0]} row={row} base={base} starred={has(row[0])} />
            ))}
          </tbody>
        </table>
      ))}
    </div>
  );
});
