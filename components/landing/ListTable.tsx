"use client";

// The visitor's list as a ruled table: never fewer than four rows, and a free row opens a picker in its own place.

import { useEffect, useRef, useState } from "react";

import Link from "next/link";
import { Mark } from "@/components/site/frame";
import { PlusIcon } from "@/components/site/icons";
import { Reveal } from "@/components/site/reveal";
import type { Starred } from "@/components/site/star-list";
import { StarButton, useYourList } from "@/components/site/your-list";
import CompanyLogo from "@/components/stocks/CompanyLogo";
import { COMPANIES, companyOf, stockPage } from "./companies";

const GRID = "grid grid-cols-[48px_32px_minmax(0,1fr)_auto] gap-x-3 pr-[var(--cell)] sm:grid-cols-[56px_32px_minmax(0,1fr)_minmax(0,auto)_56px] sm:gap-x-4";

function CompanyRow({ company }: { readonly company: Starred }) {
  return (
    <div className={`os-row-hover os-wipe-right relative h-16 items-center ${GRID}`}>
      <StarButton {...company} className="relative z-[1] justify-self-end" />
      <CompanyLogo ticker={company.symbol} name={company.name} size={32} />
      <Link href={stockPage(company.symbol)} className="truncate text-[16px] font-medium leading-6 after:absolute after:inset-0">
        {company.name}
      </Link>
      <p className="os-label text-[var(--muted)] max-sm:hidden">{companyOf(company.symbol)?.kind}</p>
      <p className="os-mono text-right text-[var(--muted)]">{company.symbol}</p>
    </div>
  );
}

export function ListTable() {
  const { list: companies, has, add } = useYourList();
  const [open, setOpen] = useState<number | undefined>(undefined);
  const list = useRef<HTMLUListElement>(null);
  const focusRow = useRef<number | undefined>(undefined);
  const left = COMPANIES.filter((company) => !has(company.symbol));
  const rows = Math.max(4, companies.length + (left.length > 0 ? 1 : 0));

  // A row that was pressed is replaced by another: focus stays at that place in the list.
  useEffect(() => {
    const at = focusRow.current;
    if (at === undefined) return;
    focusRow.current = undefined;
    const row = list.current?.children[Math.min(at, list.current.children.length - 1)];
    row?.querySelector("button")?.focus({ preventScroll: true });
  }, [companies]);

  return (
    <div className="os-rule-t os-rule-b os-rule-l relative bg-[var(--paper)] max-[995px]:border-r max-[995px]:border-[var(--line)]">
      <Mark className="-left-[7px] -top-[7px]" />
      <Mark className="-right-[7px] -top-[7px]" />
      <Mark className="-bottom-[7px] -left-[7px]" />
      <Mark className="-bottom-[7px] -right-[7px]" />
      <div className="os-label flex h-12 items-center justify-between gap-4 px-[var(--cell)]">
        <p className="font-medium">Your list</p>
        <p className="text-[var(--muted)]">Kept in this browser</p>
      </div>
      <ul ref={list} aria-label="Your list" className="[&_:is(a,button):focus-visible]:-outline-offset-2">
        {Array.from({ length: rows }, (_, index) => {
          const company = companies[index];
          return (
            <Reveal key={index} as="li" kind="wipe-down" delay={Math.min(index, 5) * 90} className="os-rule-t">
              {company !== undefined ? (
                <div
                  key={company.symbol}
                  onClickCapture={(event) => {
                    if ((event.target as Element).closest("button") !== null) focusRow.current = index;
                  }}
                >
                  <CompanyRow company={company} />
                </div>
              ) : (
                <div
                  onKeyDown={(event) => {
                    if (event.key !== "Escape" || open !== index) return;
                    setOpen(undefined);
                    event.currentTarget.querySelector("button")?.focus();
                  }}
                >
                  <button
                    type="button"
                    aria-expanded={open === index}
                    onClick={() => setOpen(open === index ? undefined : index)}
                    className={`os-row-hover group h-16 w-full cursor-pointer items-center text-left ${GRID}`}
                  >
                    <span className={`grid size-10 place-items-center justify-self-end text-[var(--accent)] transition-transform duration-[var(--dur-base)] ease-[var(--ease-out)] motion-reduce:transition-none ${open === index ? "rotate-45" : "group-hover:rotate-90"}`}>
                      <PlusIcon />
                    </span>
                    <span className="col-span-3 text-[16px] leading-6 sm:col-span-4">Add a company</span>
                  </button>
                  {open === index && (
                    <div role="group" aria-label="Companies to add" className="os-rise overflow-hidden">
                      <div className="-ml-px grid grid-cols-2 sm:grid-cols-3">
                        {left.map((each) => (
                          <button
                            key={each.symbol}
                            type="button"
                            aria-label={`Add ${each.name}`}
                            onClick={() => {
                              focusRow.current = index + 1;
                              setOpen(undefined);
                              add(each);
                            }}
                            className="os-row-hover os-rule-l os-rule-t flex min-h-12 cursor-pointer items-center justify-between gap-2 px-4 text-left"
                          >
                            <span className="os-label flex items-center gap-3">
                              <CompanyLogo ticker={each.symbol} name={each.name} size={24} />
                              {each.name}
                            </span>
                            <span className="os-mono text-[var(--muted)]">{each.symbol}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </Reveal>
          );
        })}
      </ul>
    </div>
  );
}
