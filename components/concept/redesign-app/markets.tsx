import Link from "next/link";
import { getTranslations } from "next-intl/server";
import type { Messages } from "next-intl";
import { getLiveQuotes } from "@/lib/actions/finnhub.actions";
import { getYahooDailyQuotes } from "@/lib/actions/yahoo.actions";
import { marketOverviewConfig, marketQuotesConfig, singleQuoteConfig } from "@/lib/constants";
import { yahooAppSymbol } from "@/lib/yahoo";
import { hasFinnhubQuotes, type Market } from "@/lib/markets";
import { formatPrice } from "@/lib/utils";
import { toMessageKey, type Locale } from "@/i18n/config";
import { TvWidget } from "@/components/concept/redesign-app/client";
import { LivePulseTile, PulseBody } from "@/components/concept/redesign-app/live";
import { Change } from "@/components/concept/redesign-app/ui";
import { TV, amount, paths, tvSkin, type Words } from "@/components/concept/redesign-app/lib";

type GroupKey = keyof Messages["Markets"]["groups"];
const symbolsOf = (market: Market) => [...new Set(market.groups.flatMap((g) => g.symbols.map(([s]) => s)))];
// US listings are grouped as NASDAQ:AAPL for TradingView; Finnhub prices the bare ticker. Binance pairs keep the prefix.
const finnhubSymbol = (tv: string) => (tv.startsWith("BINANCE:") ? tv : tv.split(":").pop()!);
const pulseGrid = "grid grid-cols-2 lg:grid-cols-4 [&>*]:shadow-[inset_-1px_-1px_0_var(--line)]";

export const translatedGroups = async (market: Market) => {
  const tm = await getTranslations("Markets");
  return market.groups.map((g) => ({ ...g, title: tm(`groups.${toMessageKey(g.title) as GroupKey}`) }));
};

/**
 * The four headline tiles (components/IndexPulse.tsx): Finnhub-priced markets from our shared cache, Yahoo-priced
 * markets (Tadawul, Warsaw) from Yahoo, the rest from TradingView's single-quote embed. Same calls, same split.
 */
export async function Pulse({ market, locale }: { market: Market; locale: Locale }) {
  const t = await getTranslations("PulseTile");
  if (market.yahoo) {
    const yahoo = await getYahooDailyQuotes(market.pulse.map((p) => p.symbol));
    return (
      <div className={pulseGrid}>
        {market.pulse.map((tile) => {
          const q = yahoo[tile.symbol] ?? null;
          const app = yahooAppSymbol(tile.symbol);
          return (
            <PulseBody
              key={tile.symbol}
              href={app ? paths.stock(app) : undefined}
              label={tile.label}
              tag={tile.symbol.split(":").pop() ?? tile.symbol}
              price={q ? formatPrice(q.price, q.currency) : "—"}
              change={q?.changePercent}
              foot={q ? `${q.change > 0 ? "+" : ""}${amount(q.change)}` : t("unavailable")}
            />
          );
        })}
      </div>
    );
  }
  const native = market.pulse.flatMap((p) => (p.finnhub ? [p.finnhub] : []));
  const quotes = native.length ? await getLiveQuotes(native) : {};
  return (
    <div className={pulseGrid}>
      {market.pulse.map((tile) =>
        tile.finnhub ? (
          <LivePulseTile key={tile.symbol} symbol={tile.finnhub} label={tile.label} initial={quotes[tile.finnhub] ?? null} />
        ) : (
          <div key={tile.symbol} className="p-1">
            <TvWidget src={`${TV}single-quote.js`} config={tvSkin(singleQuoteConfig(tile.symbol, locale))} height={96} />
          </div>
        ),
      )}
    </div>
  );
}

export function PulseSkeleton() {
  return (
    <div className={pulseGrid} aria-busy="true">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="h-[96px] p-3.5">
          <span className="fa-skel block h-full" />
        </div>
      ))}
    </div>
  );
}

/** Markets whose movers we rank from our own quotes (Yahoo, or Finnhub for US and crypto); the rest show TradingView's leaders. */
export const ownMovers = (market: Market) => !!market.yahoo || symbolsOf(market).every((s) => hasFinnhubQuotes(finnhubSymbol(s)));

type Move = { symbol: string; name: string; price: number; currency?: string; changePercent: number };

/**
 * Today's biggest gainers and losers among the market's groups. Yahoo-priced markets use the same Yahoo quotes the
 * app's YahooMovers ranks; US and crypto use our shared Finnhub quote cache (getLiveQuotes, the path the pulse
 * tiles use); markets neither can price keep the app's TradingView leaders widget.
 */
export async function Movers({ market, locale, w }: { market: Market; locale: Locale; w: Words }) {
  const symbols = symbolsOf(market);
  const nameOf = Object.fromEntries(market.groups.flatMap((g) => g.symbols));
  let moves: Move[];
  if (market.yahoo) {
    const quotes = await getYahooDailyQuotes(symbols);
    moves = symbols.flatMap((s) => (quotes[s] ? [{ symbol: yahooAppSymbol(s) ?? s, name: nameOf[s], price: quotes[s].price, currency: quotes[s].currency, changePercent: quotes[s].changePercent }] : []));
  } else if (ownMovers(market)) {
    const quotes = await getLiveQuotes(symbols.map(finnhubSymbol));
    moves = symbols.flatMap((s) => {
      const q = quotes[finnhubSymbol(s)];
      return q?.c && q.dp != null ? [{ symbol: finnhubSymbol(s), name: nameOf[s], price: q.c, currency: s.startsWith("BINANCE:") ? undefined : "USD", changePercent: q.dp }] : [];
    });
  } else {
    return <TvWidget src={`${TV}market-overview.js`} config={tvSkin(marketOverviewConfig(await translatedGroups(market), locale))} height={420} />;
  }

  const sorted = [...moves].sort((a, b) => b.changePercent - a.changePercent);
  const gainers = sorted.filter((m) => m.changePercent > 0).slice(0, 5);
  const losers = sorted.filter((m) => m.changePercent < 0).reverse().slice(0, 5);
  if (!gainers.length && !losers.length) return <p className="fa-card-sub p-4">{w.noMovers}</p>;

  return (
    // Side by side in a wide card, stacked in the dashboard's narrow column or on a phone
    <div className="@container">
    <div className="grid [&>*+*]:shadow-[inset_0_1px_0_var(--line)] @min-[520px]:grid-cols-2 @min-[520px]:[&>*+*]:shadow-[inset_1px_0_0_var(--line)]">
      {[{ title: w.gainers, rows: gainers }, { title: w.losers, rows: losers }].map(({ title, rows }) => (
        <div key={title} className="min-w-0">
          <p className="fa-side-label px-3.5 pb-1 pt-2.5">{title}</p>
          {rows.length === 0 ? (
            <p className="fa-card-sub px-3.5 pb-3">—</p>
          ) : (
            <ul>
              {rows.map((m) => (
                <li key={m.symbol}>
                  <Link href={paths.stock(m.symbol)} className="flex h-10 items-center gap-2 px-3.5 transition-colors hover:bg-[var(--bg)]">
                    <span className="min-w-0 flex-1">
                      <span className="fa-sym block truncate !text-[12.5px]">{m.symbol.replace("BINANCE:", "")}</span>
                    </span>
                    <span className="ok-num shrink-0 text-[12.5px] text-[var(--body)]">{m.currency ? formatPrice(m.price, m.currency) : amount(m.price)}</span>
                    <Change value={m.changePercent} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </div>
    </div>
  );
}

/** Quotes by group: our own table for Yahoo-priced markets (YahooQuotesTable), TradingView's elsewhere (as the app). */
export async function Quotes({ market, locale }: { market: Market; locale: Locale }) {
  const groups = await translatedGroups(market);
  if (!market.yahoo) return <TvWidget src={`${TV}market-quotes.js`} config={tvSkin(marketQuotesConfig(groups, locale))} height={440} />;
  const [quotes, t, th] = await Promise.all([getYahooDailyQuotes(symbolsOf(market)), getTranslations("YahooQuotes"), getTranslations("WatchlistTable.headers")]);
  const currency = Object.values(quotes)[0]?.currency;
  return (
    <div>
      <table className="fa-table table-fixed">
        <thead>
          <tr>
            <th>{th("company")}</th>
            <th className="is-num w-[104px]">{th("price")}</th>
            <th className="is-num w-[92px]">{t("changePercent")}</th>
          </tr>
        </thead>
        {groups.map((group) => (
          <tbody key={group.title}>
            <tr className="fa-group">
              <td colSpan={3}>{group.title}</td>
            </tr>
            {group.symbols.map(([tvSymbol, name]) => {
              const q = quotes[tvSymbol];
              const app = yahooAppSymbol(tvSymbol) ?? tvSymbol;
              return (
                <tr key={tvSymbol}>
                  <td className="truncate">
                    <Link href={paths.stock(app)} className="hover:text-[var(--accent)]">
                      <span dir="auto">{name}</span> <span className="ok-num text-[11px] text-[var(--subtle)]">{app}</span>
                    </Link>
                  </td>
                  <td className="is-num">{q ? amount(q.price) : "—"}</td>
                  <td className="is-num"><Change value={q?.changePercent} /></td>
                </tr>
              );
            })}
          </tbody>
        ))}
      </table>
      <p className="fa-card-sub px-3.5 py-2">{currency ? t("source", { currency }) : t("sourceNoCurrency")}</p>
    </div>
  );
}

