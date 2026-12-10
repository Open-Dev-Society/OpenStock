"use client";

import Link from "next/link";
import { MARKETS, MARKET_COOKIE, type MarketId } from "@/lib/markets";
import { VIEW_COOKIE, cx, paths } from "@/components/concept/redesign-app/lib";

const remember = (name: string, value: string) => {
  document.cookie = `${name}=${value}; path=/; max-age=31536000; samesite=lax`;
};

/**
 * The nine markets as the landing's market strip: square cells on black rules. The choice is remembered in the
 * app's own market cookie (components/MarketSwitcher.tsx), so the real dashboard opens on it too.
 */
export function MarketStrip({ active, openIds, names, status, view }: { active: MarketId; openIds: MarketId[]; names: Record<MarketId, string>; status: { open: string; closed: string; label: string }; view: "simple" | "terminal" }) {
  return (
    <nav aria-label={status.label} className="border-2 border-black bg-black">
      <ul className="grid grid-cols-3 gap-[2px] md:grid-cols-9">
        {MARKETS.map((m, i) => {
          const selected = m.id === active;
          const open = openIds.includes(m.id);
          return (
            <li key={m.id} className="min-w-0">
              <Link
                href={`${paths.dashboard}?market=${m.id}${view === "terminal" ? "&view=terminal" : ""}`}
                onClick={() => remember(MARKET_COOKIE, m.id)}
                aria-current={selected ? "page" : undefined}
                className={cx("flex h-full min-h-[92px] flex-col justify-between gap-2 p-2.5 transition-colors", selected ? "bg-black text-white" : "bg-white text-black hover:bg-[var(--tint-1)]")}
              >
                <span className={cx("font-[family-name:var(--font-mono)] text-[10.5px]", selected ? "text-white/60" : "text-[var(--muted)]")}>{String(i + 1).padStart(2, "0")}</span>
                <span className="font-[family-name:var(--font-display)] text-[20px] uppercase leading-[19px] [overflow-wrap:anywhere]">{names[m.id]}</span>
                <span className={cx("flex items-center gap-1.5 font-[family-name:var(--font-text)] text-[11.5px]", selected ? "text-white/70" : "text-[var(--muted)]")}>
                  <span className={cx("size-1.5 shrink-0 rounded-full", open ? "fa-live bg-[var(--accent)]" : selected ? "bg-white/30" : "bg-black/20")} aria-hidden="true" />
                  {open ? status.open : status.closed}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Simple or Terminal: the same feeds in two layouts. Kept in a cookie so the server renders the chosen one. */
export function ViewToggle({ view, market, labels }: { view: "simple" | "terminal"; market: MarketId; labels: { view: string; simple: string; terminal: string } }) {
  return (
    <div role="group" aria-label={labels.view} className="ok-track shrink-0">
      {(["simple", "terminal"] as const).map((v) => (
        <Link
          key={v}
          href={`${paths.dashboard}?market=${market}&view=${v}`}
          onClick={() => remember(VIEW_COOKIE, v)}
          aria-current={view === v ? "true" : undefined}
          data-active={view === v}
          className="ok-tab !h-9"
        >
          <span className={cx("size-1.5 rounded-full", view === v ? "bg-[var(--accent)]" : "bg-[var(--tint-4)]")} aria-hidden="true" />
          {labels[v]}
        </Link>
      ))}
    </div>
  );
}
