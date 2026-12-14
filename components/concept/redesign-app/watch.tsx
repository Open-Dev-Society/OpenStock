"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, Plus, Search, Star, Trash2 } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { toast } from "sonner";
import CreateAlertModal from "@/components/watchlist/CreateAlertModal";
import AddToListMenu from "@/components/watchlist/AddToListMenu";
import { useLiveQuotes } from "@/hooks/useLiveQuotes";
import { removeFromWatchlist } from "@/lib/actions/watchlist.actions";
import { deleteAlert } from "@/lib/actions/alert.actions";
import { createWatchlistList, deleteWatchlistList } from "@/lib/actions/watchlist-lists.actions";
import { alertsEnabled } from "@/lib/market-data";
import { hasFinnhubQuotes } from "@/lib/markets";
import { formatNumber, formatPrice } from "@/lib/utils";
import type { getWatchlistData } from "@/lib/actions/finnhub.actions";
import { Change, Empty, Logo } from "@/components/concept/redesign-app/ui";
import { useFlash } from "@/components/concept/redesign-app/live";
import { openSearch, openSearchForList } from "@/components/concept/redesign-app/search";
import { amount, cx, paths } from "@/components/concept/redesign-app/lib";

type Row = Awaited<ReturnType<typeof getWatchlistData>>[number];
const SUGGESTIONS = ["AAPL", "NVDA", "MSFT", "TSLA", "AMZN"];

function Price({ row }: { row: Row }) {
  const flash = useFlash(row.price);
  return <span className={cx("rounded-[4px] px-1 transition-colors duration-500", flash)}>{row.price ? formatPrice(row.price, row.currency) : "—"}</span>;
}

/**
 * The starred watchlist with live prices (components/watchlist/WatchlistTable.tsx): the same getWatchlistData rows,
 * refreshed through useLiveQuotes in realtime mode, with the app's own alert and add-to-list controls. Columns drop by
 * the card's width, so the table fits a phone and the dashboard's half-width card alike. `limit` shows the first rows.
 */
export function WatchTable({ initialRows, lists = [], limit, moreLabel }: { initialRows: Row[]; lists?: { id: string; name: string }[]; limit?: number; moreLabel?: string }) {
  const t = useTranslations("WatchlistTableRow");
  const th = useTranslations("WatchlistTable.headers");
  const tb = useTranslations("WatchlistButton");
  const router = useRouter();
  const [baseRows, setBaseRows] = useState(initialRows);
  const [busy, setBusy] = useState<string | null>(null);
  useEffect(() => setBaseRows(initialRows), [initialRows]);
  const shownRows = limit ? baseRows.slice(0, limit) : baseRows;
  const live = useLiveQuotes(shownRows.map((r) => r.symbol));

  const rows = shownRows.map((r) => {
    const q = live[r.symbol];
    return q?.c ? { ...r, price: q.c, change: q.d ?? r.change, changePercent: q.dp ?? r.changePercent } : r;
  });

  const unstar = async (row: Row) => {
    setBusy(row.symbol);
    try {
      await removeFromWatchlist(row.symbol);
      setBaseRows((cur) => cur.filter((r) => r.symbol !== row.symbol));
      toast.success(tb("removed", { symbol: row.symbol }));
      router.refresh();
    } catch {
      toast.error(tb("updateFailed"));
    } finally {
      setBusy(null);
    }
  };

  if (rows.length === 0) {
    return (
      <Empty title={t("emptyTitle")} body={t("emptyBody")}>
        <button type="button" onClick={openSearch} className="fa-btn"><Search /> {t("searchStocks")}</button>
        {SUGGESTIONS.map((s) => <Link key={s} href={paths.stock(s)} className="fa-chip ok-num">{s}</Link>)}
      </Empty>
    );
  }

  return (
    <div className="@container">
      <table className="fa-table table-fixed">
        <thead>
          <tr>
            <th>{th("company")}</th>
            <th className="is-num w-[112px] @max-[420px]:w-[100px] @max-[420px]:!ps-1">{th("price")}</th>
            <th className="is-num w-[96px] @max-[420px]:hidden">{t("today")}</th>
            <th className="is-num w-[84px] @max-[640px]:hidden">{th("change")}</th>
            <th className="is-num w-[96px] @max-[760px]:hidden">{th("marketCap")}</th>
            <th className="w-[104px] @max-[420px]:w-[96px]"><span className="sr-only">{th("action")}</span></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.symbol}>
              <td>
                <Link href={paths.stock(row.symbol)} className="group flex min-w-0 items-center gap-2.5">
                  <Logo src={row.logo} symbol={row.symbol} className="@max-[420px]:hidden" />
                  <span className="min-w-0">
                    <span className="fa-sym block truncate group-hover:text-[var(--accent)]">{row.symbol.replace("BINANCE:", "")}</span>
                    <span dir="auto" className="fa-name block truncate rtl:text-right" title={row.name}>{row.name}</span>
                  </span>
                </Link>
              </td>
              <td className="is-num @max-[420px]:!ps-1">
                <Price row={row} />
                <div className="mt-0.5 @min-[420px]:hidden"><Change value={row.price ? row.changePercent : null} /></div>
              </td>
              <td className="is-num @max-[420px]:hidden"><Change value={row.price ? row.changePercent : null} /></td>
              <td className={cx("is-num @max-[640px]:hidden", row.change > 0 ? "fa-up" : row.change < 0 ? "fa-down" : "")}>{row.price ? `${row.change > 0 ? "+" : ""}${amount(row.change)}` : "—"}</td>
              <td className="is-num text-[var(--muted)] @max-[760px]:hidden">{row.marketCap ? formatNumber(row.marketCap) : "—"}</td>
              <td>
                <div className="flex items-center justify-end gap-0.5">
                  <span className="contents">
                    <AddToListMenu symbol={row.symbol} company={row.name} lists={lists} />
                    {hasFinnhubQuotes(row.symbol) ? (
                      <CreateAlertModal symbol={row.symbol} currentPrice={row.price} currency={row.currency}>
                        <button type="button" className="fa-icon" title={t("setAlertLabel", { symbol: row.symbol })} aria-label={t("setAlertLabel", { symbol: row.symbol })}>
                          <Bell />
                        </button>
                      </CreateAlertModal>
                    ) : (
                      <span className="fa-icon opacity-40" title={t("alertsUnavailable")}><Bell /></span>
                    )}
                  </span>
                  <button type="button" onClick={() => unstar(row)} disabled={busy === row.symbol} className="fa-icon is-yours" title={tb("removeLabel", { symbol: row.symbol })} aria-label={tb("removeLabel", { symbol: row.symbol })} aria-pressed="true">
                    <Star fill="currentColor" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {moreLabel && (
        <Link href={paths.watchlist} className="fa-link block px-3.5 py-2.5 shadow-[inset_0_1px_0_var(--line)]">{moreLabel}</Link>
      )}
    </div>
  );
}

export type AlertRow = {
  _id: string;
  symbol: string;
  targetPrice: number;
  condition: "ABOVE" | "BELOW";
  target?: "PRICE" | "SMA";
  smaPeriod?: number;
  triggered?: boolean;
  active?: boolean;
  expiresAt?: string;
};

const statusOf = (alert: AlertRow) => {
  if (alert.triggered) return { key: "triggered", cls: "is-fired" } as const;
  if (!alertsEnabled) return { key: "paused", cls: "" } as const;
  if (alert.expiresAt && new Date(alert.expiresAt) < new Date()) return { key: "expired", cls: "" } as const;
  if (alert.active === false) return { key: "paused", cls: "" } as const;
  return { key: "watching", cls: "is-on" } as const;
};

/** Your alerts, price and SMA crosses (components/watchlist/AlertsPanel.tsx): same statuses, same delete action. */
export function AlertsList({ alerts, limit }: { alerts: AlertRow[]; limit?: number }) {
  const t = useTranslations("AlertsPanel");
  const format = useFormatter();
  const router = useRouter();
  const [pendingId, setPendingId] = useState<string | null>(null);

  const remove = async (alert: AlertRow) => {
    setPendingId(alert._id);
    try {
      await deleteAlert(alert._id);
      toast.success(t("removed", { symbol: alert.symbol }));
      router.refresh();
    } catch {
      toast.error(t("removeFailed"));
    } finally {
      setPendingId(null);
    }
  };

  if (alerts.length === 0) {
    return alertsEnabled
      ? <Empty title={t("emptyTitle")} body={t("emptyBody")} />
      : <Empty title={t("cloudTitle")} body={t("cloudBody")}><Link href="/#data" className="fa-btn fa-btn-quiet">{t("seeCloud")}</Link></Empty>;
  }

  return (
    <>
      {!alertsEnabled && (
        <p className="fa-card-sub px-3.5 pt-2.5">
          {t.rich("movedNotice", { link: (chunks) => <Link href="/#data" className="fa-link">{chunks}</Link> })}
        </p>
      )}
      <ul className="fa-rows">
        {(limit ? alerts.slice(0, limit) : alerts).map((alert) => {
          const status = statusOf(alert);
          return (
            <li key={alert._id} className="flex min-h-12 items-center gap-2.5 px-3.5 py-1.5">
              <Link href={paths.stock(alert.symbol)} className="min-w-0 flex-1">
                <span className="fa-sym block">{alert.symbol.replace("BINANCE:", "")}</span>
                <span className="ok-num block truncate text-[12px] text-[var(--subtle)]">
                  {alert.target === "SMA"
                    ? t(alert.condition === "ABOVE" ? "aboveSma" : "belowSma", { period: alert.smaPeriod ?? 0, price: formatPrice(alert.targetPrice) })
                    : t(alert.condition === "ABOVE" ? "above" : "below", { price: formatPrice(alert.targetPrice) })}
                  {alert.expiresAt && !alert.triggered && ` · ${t("until", { date: format.dateTime(new Date(alert.expiresAt), { month: "short", day: "numeric" }) })}`}
                </span>
              </Link>
              <span className={cx("fa-pill", status.cls)}>{t(`status.${status.key}`)}</span>
              <button type="button" onClick={() => remove(alert)} disabled={pendingId === alert._id} className="fa-icon" title={t("removeTitle")} aria-label={t("removeLabel", { symbol: alert.symbol })}>
                <Trash2 />
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}

/** Starred plus your named lists, as chips; create and delete a list (components/watchlist/NamedListTabs.tsx). */
export function ListTabs({ lists, activeId, starredCount }: { lists: { id: string; name: string; count: number }[]; activeId: string | null; starredCount: number }) {
  const t = useTranslations("NamedLists");
  const router = useRouter();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const active = lists.find((l) => l.id === activeId) ?? null;

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      const result = await createWatchlistList(name);
      if ("error" in result) return void toast.error(result.error);
      setName("");
      router.push(paths.list(result.id));
      router.refresh();
    } catch {
      toast.error(t("createFailed"));
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!active || busy || !window.confirm(t("deleteConfirm", { list: active.name }))) return;
    setBusy(true);
    try {
      const result = await deleteWatchlistList(active.id);
      if ("error" in result) return void toast.error(result.error);
      router.push(paths.watchlist);
      router.refresh();
    } catch {
      toast.error(t("deleteFailed"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2.5">
      <ul className="fa-chips min-w-0">
        <li>
          <Link href={paths.watchlist} aria-current={!activeId ? "page" : undefined} className="fa-chip">
            <Star className="size-3.5 text-[var(--rose)]" fill="currentColor" /> {t("starred")} <span className="ok-num">{starredCount}</span>
          </Link>
        </li>
        {lists.map((list) => (
          <li key={list.id} className="min-w-0 max-w-full">
            <Link href={paths.list(list.id)} aria-current={activeId === list.id ? "page" : undefined} className="fa-chip max-w-full">
              <span dir="auto" className="truncate">{list.name}</span> <span className="ok-num">{list.count}</span>
            </Link>
          </li>
        ))}
      </ul>
      <form onSubmit={create} className="flex items-center gap-1.5">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t("newListName")} aria-label={t("newListName")} className="fa-input !h-[30px] w-36" />
        <button type="submit" disabled={busy || !name.trim()} className="fa-btn fa-btn-quiet !min-h-[30px]" title={t("createTitle")}>
          <Plus /> {t("create")}
        </button>
      </form>
      {active && (
        <div className="flex items-center gap-1.5 sm:ms-auto">
          <button type="button" onClick={() => openSearchForList(active.id, active.name)} className="fa-btn !min-h-[30px]">
            <Plus /> {t("addStock")}
          </button>
          <button type="button" onClick={remove} disabled={busy} className="fa-btn fa-btn-danger !min-h-[30px]" title={t("deleteTitle", { list: active.name })}>
            <Trash2 /> {t("delete")}
          </button>
        </div>
      )}
    </div>
  );
}
