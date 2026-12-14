import { Suspense } from "react";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import type { Messages } from "next-intl";
import { CRYPTO_HEATMAP_CONFIG, STOCK_HEATMAP_CONFIG, timelineConfig } from "@/lib/constants";
import { MARKETS, MARKET_COOKIE, getMarket, isMarketOpen, marketForCountry, type MarketId } from "@/lib/markets";
import { getSession } from "@/lib/better-auth/auth";
import { getUserWatchlist } from "@/lib/actions/watchlist.actions";
import { getUserAlerts } from "@/lib/actions/alert.actions";
import { getWatchlistData } from "@/lib/actions/finnhub.actions";
import { getWatchlistLists } from "@/lib/actions/watchlist-lists.actions";
import { alertsEnabled } from "@/lib/market-data";
import { toMessageKey } from "@/i18n/config";
import { TvWidget } from "@/components/concept/redesign-app/client";
import { MarketChips } from "@/components/concept/redesign-app/controls";
import { Freshness } from "@/components/concept/redesign-app/live";
import { Movers, Pulse, PulseSkeleton, Quotes, ownMovers } from "@/components/concept/redesign-app/markets";
import { NewsList } from "@/components/concept/redesign-app/news";
import { Card, RowsSkeleton } from "@/components/concept/redesign-app/ui";
import { AlertsList, WatchTable, type AlertRow } from "@/components/concept/redesign-app/watch";
import { TV, fill, paths, tvSkin, words } from "@/components/concept/redesign-app/lib";

type FeedKey = keyof Messages["Markets"]["feed"];
const WATCH_ROWS = 8;

async function Watch({ symbols, lists, more }: { symbols: string[]; lists: { id: string; name: string }[]; more: string }) {
  return <WatchTable initialRows={await getWatchlistData(symbols.slice(0, WATCH_ROWS))} lists={lists} limit={WATCH_ROWS} moreLabel={symbols.length > WATCH_ROWS ? more : undefined} />;
}

// The dashboard: the market you follow (pulse, movers, heatmap or quotes, stories) around what is yours (watchlist with
// live prices, alerts, lists, news for your symbols). Every number comes from the app's own feeds; DB reads render
// first and everything from Finnhub or Yahoo streams in behind skeletons.
export default async function DashboardConcept({ searchParams }: { searchParams: Promise<{ market?: string }> }) {
  const [{ market: requested }, jar, session, locale] = await Promise.all([searchParams, cookies(), getSession(), getLocale()]);
  // Layout and page render in parallel, so the page checks too instead of throwing on the reads below
  if (!session?.user) redirect("/sign-in");
  const market = getMarket(requested ?? jar.get(MARKET_COOKIE)?.value ?? marketForCountry(session.user.country));
  const [t, tm, tw, tl, tp, items, alerts, lists] = await Promise.all([
    getTranslations("Dashboard"),
    getTranslations("Markets"),
    getTranslations("TradingViewWidget"),
    getTranslations("NamedLists"),
    getTranslations("WatchlistPage"),
    getUserWatchlist(),
    getUserAlerts() as Promise<AlertRow[]>,
    getWatchlistLists(),
  ]);
  const w = words(locale);
  const symbols: string[] = items.map((i: { symbol: string }) => i.symbol);
  const activeAlerts = alerts.filter((a) => !a.triggered).length;
  const open = isMarketOpen(market);
  const feed = toMessageKey(market.feed) as FeedKey;
  const names = Object.fromEntries(MARKETS.map((m) => [m.id, tm(`names.${m.id}`)])) as Record<MarketId, string>;
  const expand = { fullScreen: tw("fullScreen"), exitFullScreen: tw("exitFullScreen"), exitFullScreenHint: tw("exitFullScreenHint") };
  const heatmap = market.heatmap === "stocks"
    ? { src: "stock-heatmap.js", config: { ...STOCK_HEATMAP_CONFIG, locale }, title: t("stockHeatmapTitle") }
    : market.heatmap === "crypto"
      ? { src: "crypto-coins-heatmap.js", config: { ...CRYPTO_HEATMAP_CONFIG, locale }, title: t("cryptoHeatmapTitle") }
      : null;
  const firstName = session.user.name?.split(" ")[0] ?? "";

  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
        <div className="min-w-0">
          <h1 className="text-[22px] font-semibold leading-[28px] tracking-[-0.01em] text-[var(--ink)]">{fill(w.greeting, { name: firstName })}</h1>
          <p className="mt-0.5 text-[13px] text-[var(--muted)]">{t("sub", { market: names[market.id], status: open ? "open" : "closed", feed })}</p>
        </div>
        <Freshness />
      </header>

      <MarketChips active={market.id} openIds={MARKETS.filter((m) => isMarketOpen(m)).map((m) => m.id)} names={names} label={w.marketsLabel} openLabel={w.openNow} />

      {/* Keyed so switching markets swaps the market blocks instead of reusing old widgets */}
      <div key={market.id} className="flex flex-col gap-4">
        <section aria-label={t("pulseTitle")} className="fa-card">
          <Suspense fallback={<PulseSkeleton />}>
            <Pulse market={market} locale={locale} />
          </Suspense>
        </section>

        <div className="grid gap-4 xl:grid-cols-12">
          <Card
            yours
            title={w.yourWatchlist}
            sub={tp("symbolCount", { count: symbols.length })}
            action={<Link href={paths.watchlist} className="fa-link">{w.viewAll} <ArrowRight className="rtl:-scale-x-100" /></Link>}
            className="xl:col-span-8"
          >
            <Suspense fallback={<RowsSkeleton rows={Math.max(1, Math.min(symbols.length, WATCH_ROWS))} />}>
              <Watch symbols={symbols} lists={lists.map(({ id, name }) => ({ id, name }))} more={fill(w.more, { count: symbols.length - WATCH_ROWS })} />
            </Suspense>
          </Card>

          <div className="flex min-w-0 flex-col gap-4 xl:col-span-4">
            <Card
              yours
              title={w.yourAlerts}
              sub={alertsEnabled ? fill(w.alertsShort, { count: activeAlerts }) : tp("alertsSubCloud")}
              action={alerts.length > 0 ? <Link href={`${paths.watchlist}#alerts`} className="fa-link">{w.manage}</Link> : undefined}
            >
              <AlertsList alerts={alerts} limit={5} />
            </Card>
            <Card yours title={w.yourLists} sub={tl("starred") + " · " + symbols.length}>
              <ul className="fa-chips p-3.5">
                {lists.map((l) => (
                  <li key={l.id} className="min-w-0 max-w-full">
                    <Link href={paths.list(l.id)} className="fa-chip max-w-full"><span dir="auto" className="truncate">{l.name}</span> <span className="ok-num">{l.count}</span></Link>
                  </li>
                ))}
                <li><Link href={paths.watchlist} className="fa-chip !text-[var(--accent)]">+ {w.newList}</Link></li>
              </ul>
            </Card>
          </div>
        </div>

        <div className="grid gap-4 xl:grid-cols-12">
          {heatmap ? (
            <Card title={heatmap.title} sub={t("heatmapSub")} className="xl:col-span-8">
              <TvWidget src={`${TV}${heatmap.src}`} config={tvSkin(heatmap.config)} height={440} labels={expand} />
            </Card>
          ) : (
            <Card title={t("quotesTitle")} sub={t("quotesSub", { market: names[market.id] })} className="xl:col-span-8">
              <Suspense fallback={<RowsSkeleton rows={8} />}>
                <Quotes market={market} locale={locale} />
              </Suspense>
            </Card>
          )}
          <Card title={ownMovers(market) ? t("moversTitle") : t("leadersTitle")} sub={ownMovers(market) ? t("moversSub") : t("leadersSub")} className="xl:col-span-4">
            <Suspense fallback={<RowsSkeleton rows={8} />}>
              <Movers market={market} locale={locale} w={w} />
            </Suspense>
          </Card>
        </div>

        <div className="grid gap-4 xl:grid-cols-12">
          <Card yours title={w.yourNews} sub={symbols.length ? tp("newsSubWatched") : tp("newsSubGeneral")} className="xl:col-span-5">
            <Suspense fallback={<RowsSkeleton rows={6} />}>
              <NewsList symbols={symbols} />
            </Suspense>
          </Card>
          <Card title={t("storiesTitle")} sub={t("storiesSub")} className="xl:col-span-7">
            <TvWidget src={`${TV}timeline.js`} config={tvSkin(timelineConfig(market.news, locale))} height={460} />
          </Card>
        </div>
      </div>
    </div>
  );
}
