"use client";

// What a public stock page shows instead of the full one, and the links into it. The page is the same HTML for everyone:
// a browser last seen signed in (signed-in.tsx) only gets other words and links, and /stocks checks the session itself.

import Link from "next/link";
import type { ReactNode } from "react";
import { AsciiField, SectionHeading } from "@/components/site/frame";
import { useSignedIn } from "@/components/site/signed-in";
import { StarButton, useYourList } from "@/components/site/your-list";
import { REGISTERED_USERS } from "@/lib/sponsors";

const fullPage = (symbol: string) => `/stocks/${encodeURIComponent(symbol)}`;

/** To a company: its public preview, or straight to the full page when signed in. No prefetch: /s has 518 of these. */
export function StockLink({ symbol, className, children }: { readonly symbol: string; readonly className?: string; readonly children: ReactNode }) {
  const href = useSignedIn() ? fullPage(symbol) : `/s/${encodeURIComponent(symbol)}`;
  return (
    <Link href={href} prefetch={false} className={className}>
      {children}
    </Link>
  );
}

export function StarRow({ symbol, name }: { readonly symbol: string; readonly name: string }) {
  const on = useYourList().has(symbol);
  return (
    <div className="flex min-h-14 items-center gap-1 px-1 min-[768px]:px-3">
      <StarButton symbol={symbol} name={name} className="!size-11" />
      <p className="os-desc">{on ? "On your list, kept in this browser." : "Star it to add it to your list."}</p>
    </div>
  );
}

/** Stands where the chart is on the full page: what is inside, and the way in. */
export function Locked({ symbol, inside }: { readonly symbol: string; readonly inside: ReadonlyArray<{ readonly name: string; readonly what: string }> }) {
  const signedIn = useSignedIn();
  const next = `?next=${encodeURIComponent(fullPage(symbol))}`;
  return (
    <div className="relative isolate flex h-full flex-col justify-between gap-6 overflow-hidden p-[var(--cell)] min-[996px]:min-h-[516px]">
      <AsciiField columns={34} rows={9} fade="left" className="absolute right-0 top-0 -z-10 max-[767px]:hidden" />
      <SectionHeading accent={signedIn ? "is in your dashboard." : "Sign in to open it."} className="max-w-[560px] pb-2">
        {signedIn ? "The full page" : "The full page is free."}
        <br />
      </SectionHeading>
      {/* On a phone the buttons come first: the list has nothing to press */}
      <ul className="grid gap-x-8 max-[639px]:order-last border-b border-[var(--line)] bg-[var(--paper)] min-[640px]:grid-cols-2">
        {inside.map((each) => (
          <li key={each.name} className="border-t border-[var(--line)] py-2.5">
            <p className="text-[16px] font-medium leading-6">{each.name}</p>
            <p className="os-label text-[var(--muted)]">{each.what}</p>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
        <div className="flex flex-wrap gap-2">
          {signedIn ? (
            <Link href={fullPage(symbol)} prefetch={false} className="os-btn os-btn--primary">
              Open {symbol} in your dashboard
            </Link>
          ) : (
            <>
              <Link href={`/sign-in${next}`} prefetch={false} rel="nofollow" className="os-btn os-btn--primary">
                Sign in to open {symbol}
              </Link>
              <Link href={`/sign-up${next}`} prefetch={false} rel="nofollow" className="os-btn os-btn--secondary">
                Create a free account
              </Link>
            </>
          )}
        </div>
        {!signedIn && (
          <p className="os-desc">
            <b>{REGISTERED_USERS}</b> registered users
          </p>
        )}
      </div>
    </div>
  );
}
