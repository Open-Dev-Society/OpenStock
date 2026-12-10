import Link from "next/link";
import { getTranslations } from "next-intl/server";
import type { Messages } from "next-intl";
import { getLiveQuotes } from "@/lib/actions/finnhub.actions";
import { getYahooDailyQuotes } from "@/lib/actions/yahoo.actions";
import { singleQuoteConfig } from "@/lib/constants";
import { yahooAppSymbol } from "@/lib/yahoo";
import type { Market } from "@/lib/markets";
import { toMessageKey, type Locale } from "@/i18n/config";
import { TvWidget } from "@/components/concept/redesign-app/client";
import { LivePulseTile, PulseBody } from "@/components/concept/redesign-app/live";
import { Change } from "@/components/concept/redesign-app/ui";
import { TV, cx, paths, tvSkin } from "@/components/concept/redesign-app/lib";

const fmt = (v: number) => v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const symbolsOf = (market: Market) => [...new Set(market.groups.flatMap((g) => g.symbols.map(([s]) => s)))];
type GroupKey = keyof Messages["Markets"]["groups"];

/**
 * The four headline tiles (components/IndexPulse.tsx): Finnhub-priced markets from our shared cache, Yahoo-priced
 * markets (Tadawul, Warsaw) from Yahoo, the rest from TradingView's single-quote embed. Same calls, same split.
 */
export async function Pulse({ market, locale, dark }: { market: Market; locale: Locale; dark?: boolean }) {
  const t = await getTranslations("PulseTile");
  const grid = "grid grid-cols-1 gap-[7px] min-[420px]:grid-cols-2 xl:grid-cols-4";
  if (market.yahoo) {
    const yahoo = await getYahooDailyQuotes(market.pulse.map((p) => p.symbol));
    return (
      <div className={grid}>
        {market.pulse.map((tile) => {
          const q = yahoo[tile.symbol] ?? null;
          const app = yahooAppSymbol(tile.symbol);
          return (
            <PulseBody
              key={tile.symbol}
              href={app ? paths.stock(app) : undefined}
              label={tile.label}
              tag={tile.symbol.split(":").pop() ?? tile.symbol}
              price={q ? `${app ? `${q.currency} ` : ""}${fmt(q.price)}` : "—"}
              change={q?.changePercent}
              foot={q ? t("vsPrevClose", { change: `${q.change > 0 ? "+" : ""}${fmt(q.change)}` }) : t("unavailable")}
              dark={dark}
            />
          );
        })}
      </div>
    );
  }
  const native = market.pulse.flatMap((p) => (p.finnhub ? [p.finnhub] : []));
  const quotes = native.length ? await getLiveQuotes(native) : {};
  return (
    <div className={grid}>
      {market.pulse.map((tile) =>
        tile.finnhub ? (
          <LivePulseTile key={tile.symbol} symbol={tile.finnhub} label={tile.label} initial={quotes[tile.finnhub] ?? null} dark={dark} />
        ) : (
          <div key={tile.symbol} className={cx("rounded-[14px] p-1.5", dark ? "bg-[var(--t-panel)]" : "bg-white")}>
            <TvWidget src={`${TV}single-quote.js`} config={tvSkin(singleQuoteConfig(tile.symbol, locale), dark)} height={112} />
          </div>
        ),
      )}
    </div>
  );
}

export function PulseSkeleton({ dark }: { dark?: boolean }) {
  return (
    <div className="grid grid-cols-1 gap-[7px] min-[420px]:grid-cols-2 xl:grid-cols-4" aria-busy="true">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className={cx("h-[118px] rounded-[14px] p-3.5", dark ? "bg-[var(--t-panel)]" : "bg-white")}>
          <span className="fa-skel block h-full" />
        </div>
      ))}
    </div>
  );
}

/** Today's biggest moves across the market's groups, ranked by day change (YahooMovers). */
export async function YahooMovers({ market, count = 8, dark }: { market: Market; count?: number; dark?: boolean }) {
  const symbols = symbolsOf(market);
  const nameOf = Object.fromEntries(market.groups.flatMap((g) => g.symbols));
  const [quotes, t] = await Promise.all([getYahooDailyQuotes(symbols), getTranslations("YahooQuotes")]);
  const ranked = symbols
    .flatMap((symbol) => (quotes[symbol] ? [{ symbol, name: nameOf[symbol], quote: quotes[symbol] }] : []))
    .sort((a, b) => Math.abs(b.quote.changePercent) - Math.abs(a.quote.changePercent))
    .slice(0, count);
  const max = Math.max(0.01, ...ranked.map((r) => Math.abs(r.quote.changePercent)));
  if (ranked.length === 0) return <p className="ok-meta p-4">{t("unavailable")}</p>;
  return (
    <ul>
      {ranked.map(({ symbol, name, quote }) => {
        const up = quote.changePercent >= 0;
        return (
          <li key={symbol} className="po-row">
            <Link href={paths.stock(yahooAppSymbol(symbol) ?? symbol)} className={cx("flex items-center gap-3 px-4 py-2.5 transition-colors", dark ? "hover:bg-white/5" : "hover:bg-[#f8faff]")}>
              <span className="min-w-0 flex-1">
                <span dir="auto" className="ok-ui block truncate !text-inherit rtl:text-right">{name}</span>
                <span className={cx("block font-[family-name:var(--font-mono)] text-[11.5px]", dark ? "text-[var(--t-faint)]" : "text-[var(--muted)]")}>{symbol.split(":").pop()}</span>
              </span>
              <span className={cx("relative h-1.5 w-16 overflow-hidden rounded-full sm:w-20", dark ? "bg-white/10" : "bg-[var(--tab-track)]")} aria-hidden="true">
                <span className={cx("absolute inset-y-0 rounded-full", up ? "start-0 bg-[var(--accent)]" : "end-0", !up && (dark ? "bg-white" : "bg-black"))} style={{ width: `${(Math.abs(quote.changePercent) / max) * 100}%` }} />
              </span>
              <Change value={quote.changePercent} className="w-[78px] justify-center" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Our own quotes table for Yahoo-priced markets (YahooQuotesTable). */
export async function YahooQuotes({ market, dark }: { market: Market; dark?: boolean }) {
  const [quotes, t, th, tm] = await Promise.all([
    getYahooDailyQuotes(symbolsOf(market)),
    getTranslations("YahooQuotes"),
    getTranslations("WatchlistTable.headers"),
    getTranslations("Markets"),
  ]);
  const currency = Object.values(quotes)[0]?.currency;
  return (
    <div className="overflow-x-auto">
      <table className={cx("fa-table", dark && "!text-[var(--t-text)]")}>
        <thead>
          <tr>
            <th>{th("company")}</th>
            <th className="is-num">{th("price")}</th>
            <th className="is-num max-sm:hidden">{th("change")}</th>
            <th className="is-num">{t("changePercent")}</th>
          </tr>
        </thead>
        {market.groups.map((group) => (
          <tbody key={group.title}>
            <tr className="!shadow-none">
              <td colSpan={4} className="ok-chip !pb-1 !pt-4 !text-[var(--accent)]">{tm(`groups.${toMessageKey(group.title) as GroupKey}`)}</td>
            </tr>
            {group.symbols.map(([tvSymbol, name]) => {
              const q = quotes[tvSymbol];
              const app = yahooAppSymbol(tvSymbol);
              return (
                <tr key={tvSymbol} className={dark ? "!shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] hover:!bg-white/5" : undefined}>
                  <td>
                    <Link href={paths.stock(app ?? tvSymbol)} className="hover:text-[var(--accent)]">
                      {name} <span className="font-[family-name:var(--font-mono)] text-[11px] opacity-60">{app}</span>
                    </Link>
                  </td>
                  <td className="is-num">{q ? fmt(q.price) : "—"}</td>
                  <td className={cx("is-num max-sm:hidden", q && q.change >= 0 ? "fa-up" : "")}>{q ? `${q.change > 0 ? "+" : ""}${fmt(q.change)}` : "—"}</td>
                  <td className="is-num"><Change value={q?.changePercent} /></td>
                </tr>
              );
            })}
          </tbody>
        ))}
      </table>
      <p className={cx("ok-axis px-3 py-2", dark && "!text-[var(--t-faint)]")}>{currency ? t("source", { currency }) : t("sourceNoCurrency")}</p>
    </div>
  );
}
