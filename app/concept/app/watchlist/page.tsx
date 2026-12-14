import { Suspense } from "react";
import Link from "next/link";
import { Plus, X } from "lucide-react";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getSession } from "@/lib/better-auth/auth";
import { getUserWatchlist } from "@/lib/actions/watchlist.actions";
import { getUserAlerts } from "@/lib/actions/alert.actions";
import { getWatchlistData } from "@/lib/actions/finnhub.actions";
import { getWatchlistLists } from "@/lib/actions/watchlist-lists.actions";
import { alertsEnabled } from "@/lib/market-data";
import { formatPrice } from "@/lib/utils";
import RemoveFromListButton from "@/components/watchlist/RemoveFromListButton";
import { Freshness } from "@/components/concept/redesign-app/live";
import { NewsList } from "@/components/concept/redesign-app/news";
import { SearchButton } from "@/components/concept/redesign-app/search";
import { Card, Change, Empty, Logo, RowsSkeleton } from "@/components/concept/redesign-app/ui";
import { AlertsList, ListTabs, WatchTable, type AlertRow } from "@/components/concept/redesign-app/watch";
import { paths } from "@/components/concept/redesign-app/lib";

export const metadata = { title: "Watchlist · OpenStock app concept", robots: { index: false, follow: false } };

async function Starred({ symbols, lists }: { symbols: string[]; lists: { id: string; name: string }[] }) {
  return <WatchTable initialRows={await getWatchlistData(symbols)} lists={lists} />;
}

// One named list's stocks, priced on the server through the same getWatchlistData path (components/watchlist/NamedListTable.tsx).
async function ListRows({ id, name, symbols }: { id: string; name: string; symbols: { symbol: string; company: string }[] }) {
  const [t, th, tr] = await Promise.all([getTranslations("NamedLists"), getTranslations("WatchlistTable.headers"), getTranslations("WatchlistTableRow")]);
  if (symbols.length === 0) return <Empty title={t("emptyTitle", { list: name })} body={t("emptyBody")} />;
  const rows = await getWatchlistData(symbols.map((s) => s.symbol));
  const stored = new Map(symbols.map((s) => [s.symbol, s.company]));
  return (
    <div className="@container">
      <table className="fa-table table-fixed">
        <thead>
          <tr>
            <th>{th("company")}</th>
            <th className="is-num w-[112px]">{th("price")}</th>
            <th className="is-num w-[96px] @max-[420px]:hidden">{tr("today")}</th>
            <th className="is-num w-[84px] @max-[640px]:hidden">{th("change")}</th>
            <th className="w-[48px]"><span className="sr-only">{th("action")}</span></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const company = row.name && row.name !== row.symbol ? row.name : stored.get(row.symbol) || row.name;
            return (
              <tr key={row.symbol}>
                <td>
                  <Link href={paths.stock(row.symbol)} className="group flex min-w-0 items-center gap-2.5">
                    <Logo src={row.logo} symbol={row.symbol} className="@max-[420px]:hidden" />
                    <span className="min-w-0">
                      <span className="fa-sym block truncate group-hover:text-[var(--accent)]">{row.symbol.replace("BINANCE:", "")}</span>
                      <span dir="auto" className="fa-name block truncate rtl:text-right">{company}</span>
                    </span>
                  </Link>
                </td>
                <td className="is-num">
                  {row.price ? formatPrice(row.price, row.currency) : "—"}
                  <div className="mt-0.5 @min-[420px]:hidden"><Change value={row.price ? row.changePercent : null} /></div>
                </td>
                <td className="is-num @max-[420px]:hidden"><Change value={row.price ? row.changePercent : null} /></td>
                <td className={`is-num @max-[640px]:hidden ${row.change > 0 ? "fa-up" : row.change < 0 ? "fa-down" : ""}`}>{row.price ? `${row.change > 0 ? "+" : ""}${row.change.toFixed(2)}` : "—"}</td>
                <td><div className="flex justify-end"><RemoveFromListButton listId={id} listName={name} symbol={row.symbol} /></div></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// The watchlist: starred and named lists (selection in the URL, so a list is linkable), live prices, your alerts
// (price and SMA crosses) and news for what you watch. Same server actions as app/(root)/watchlist.
export default async function WatchlistConcept({ searchParams }: { searchParams: Promise<{ list?: string }> }) {
  // Layout and page render in parallel, so the page checks too instead of throwing on the reads below
  if (!(await getSession())?.user) redirect("/sign-in");
  const [params, items, alerts, lists, t, tl] = await Promise.all([
    searchParams,
    getUserWatchlist(),
    getUserAlerts() as Promise<AlertRow[]>,
    getWatchlistLists(),
    getTranslations("WatchlistPage"),
    getTranslations("NamedLists"),
  ]);
  const symbols: string[] = items.map((i: { symbol: string }) => i.symbol);
  const activeAlerts = alerts.filter((a) => !a.triggered).length;
  const active = lists.find((l) => l.id === params.list) ?? null;
  const listOptions = lists.map(({ id, name }) => ({ id, name }));

  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div className="min-w-0">
          <h1 className="text-[22px] font-semibold leading-[28px] tracking-[-0.01em] text-[var(--ink)]">{t("title")}</h1>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[13px] text-[var(--muted)]">
            <span className="ok-num">{t("symbolCount", { count: symbols.length })}</span> <span aria-hidden="true">·</span> <Freshness className="!text-[13px]" />
          </p>
        </div>
        <SearchButton className="fa-btn"><Plus /> {t("addSymbol")}</SearchButton>
      </header>

      <ListTabs lists={lists} activeId={active?.id ?? null} starredCount={symbols.length} />

      <div className="grid gap-4 xl:grid-cols-12">
        <div className="flex min-w-0 flex-col gap-4 xl:col-span-8">
          {active ? (
            <Card yours title={<span dir="auto">{active.name}</span>} sub={t("symbolCount", { count: active.count })} action={<Link href={paths.watchlist} className="fa-icon" aria-label={tl("starred")}><X /></Link>}>
              <Suspense key={active.id} fallback={<RowsSkeleton rows={Math.max(1, Math.min(active.count, 6))} />}>
                <ListRows id={active.id} name={active.name} symbols={active.symbols} />
              </Suspense>
            </Card>
          ) : (
            <Card yours title={tl("starred")} sub={t("symbolsSub")}>
              <Suspense fallback={<RowsSkeleton rows={Math.max(1, Math.min(symbols.length, 8))} />}>
                <Starred symbols={symbols} lists={listOptions} />
              </Suspense>
            </Card>
          )}
          <Card yours title={t("newsTitle")} sub={symbols.length ? t("newsSubWatched") : t("newsSubGeneral")}>
            <Suspense fallback={<RowsSkeleton rows={6} />}>
              <NewsList symbols={active ? active.symbols.map((s) => s.symbol) : symbols} limit={8} />
            </Suspense>
          </Card>
        </div>
        <Card id="alerts" yours title={t("alertsTitle")} sub={alertsEnabled ? t("alertsSubActive", { count: activeAlerts }) : t("alertsSubCloud")} className="self-start xl:col-span-4">
          <AlertsList alerts={alerts} />
        </Card>
      </div>
    </div>
  );
}
