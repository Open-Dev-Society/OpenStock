"use client";

import Link from "next/link";
import { MARKETS, MARKET_COOKIE, type MarketId } from "@/lib/markets";
import { paths } from "@/components/concept/redesign-app/lib";

/**
 * The nine markets as chips. The choice is remembered in the app's own market cookie (components/MarketSwitcher.tsx),
 * so the real dashboard opens on it too. A green dot marks the ones trading now.
 */
export function MarketChips({ active, openIds, names, label, openLabel }: { active: MarketId; openIds: MarketId[]; names: Record<MarketId, string>; label: string; openLabel: string }) {
  return (
    <nav aria-label={label}>
      <ul className="fa-chips">
        {MARKETS.map((m) => {
          const open = openIds.includes(m.id);
          return (
            <li key={m.id}>
              <Link
                href={`${paths.dashboard}?market=${m.id}`}
                scroll={false}
                onClick={() => { document.cookie = `${MARKET_COOKIE}=${m.id}; path=/; max-age=31536000; samesite=lax`; }}
                aria-current={m.id === active ? "page" : undefined}
                className="fa-chip"
              >
                <span className={open ? "fa-dot is-open" : "fa-dot"} aria-hidden="true" />
                {names[m.id]}
                {open && <span className="sr-only">({openLabel})</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
