import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import type { Messages } from 'next-intl';
import ChangePill from '@/components/ChangePill';
import CompanyLogo from '@/components/stocks/CompanyLogo';
import { getYahooDailyQuotes } from '@/lib/actions/yahoo.actions';
import { yahooAppSymbol } from '@/lib/yahoo';
import type { Market } from '@/lib/markets';
import { toMessageKey } from '@/i18n/config';

const fmt = (v: number) => v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

type GroupKey = keyof Messages['Markets']['groups'];

const symbolsOf = (market: Market) => [...new Set(market.groups.flatMap((g) => g.symbols.map(([s]) => s)))];

// Our own quotes table for Yahoo-priced markets: TradingView's market-quotes widget shows no TADAWUL values in free embeds,
// and only end-of-day GPW values.
export default async function YahooQuotesTable({ market }: { market: Market }) {
    const [quotes, t, th, tm] = await Promise.all([
        getYahooDailyQuotes(symbolsOf(market)),
        getTranslations('YahooQuotes'),
        getTranslations('WatchlistTable.headers'),
        getTranslations('Markets'),
    ]);
    const currency = Object.values(quotes)[0]?.currency;

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
                <thead>
                    <tr className="kicker">
                        <th className="px-3 py-2 text-start font-medium">{th('company')}</th>
                        <th className="px-3 py-2 text-end font-medium">{th('price')}</th>
                        <th className="px-3 py-2 text-end font-medium max-sm:hidden">{th('change')}</th>
                        <th className="whitespace-nowrap px-3 py-2 text-end font-medium">{t('changePercent')}</th>
                    </tr>
                </thead>
                {market.groups.map((group) => (
                    <tbody key={group.title}>
                        <tr>
                            <td colSpan={4} className="kicker px-3 pt-3 pb-1">{tm(`groups.${toMessageKey(group.title) as GroupKey}`)}</td>
                        </tr>
                        {group.symbols.map(([tvSymbol, name]) => {
                            const q = quotes[tvSymbol];
                            const appSymbol = yahooAppSymbol(tvSymbol);
                            return (
                                <tr key={tvSymbol} className="border-t border-line/60 transition-colors hover:bg-hover/40">
                                    <td className="px-3 py-2">
                                        <Link href={`/stocks/${appSymbol}`} className="flex items-center gap-2.5 font-semibold hover:text-brand-ink">
                                            <CompanyLogo ticker={appSymbol ?? tvSymbol} name={name} size={20} className="rounded-[4px]" />
                                            <span>{name} <span className="mono text-[11.5px] text-faint">{appSymbol}</span></span>
                                        </Link>
                                    </td>
                                    <td className="num px-3 py-2 text-end font-semibold">{q ? fmt(q.price) : '—'}</td>
                                    <td className={`num px-3 py-2 text-end max-sm:hidden ${q && q.change < 0 ? 'text-down' : 'text-up'}`}>
                                        {q ? `${q.change > 0 ? '+' : ''}${fmt(q.change)}` : '—'}
                                    </td>
                                    <td className="px-3 py-2 text-end"><ChangePill value={q?.changePercent} /></td>
                                </tr>
                            );
                        })}
                    </tbody>
                ))}
            </table>
            <p className="px-3 py-2 text-[11.5px] text-faint">{currency ? t('source', { currency }) : t('sourceNoCurrency')}</p>
        </div>
    );
}

// Today's biggest movers across the same groups, ranked by day change %
export async function YahooMovers({ market, count = 8 }: { market: Market; count?: number }) {
    const symbols = symbolsOf(market);
    const nameOf = Object.fromEntries(market.groups.flatMap((g) => g.symbols));
    const [quotes, t] = await Promise.all([getYahooDailyQuotes(symbols), getTranslations('YahooQuotes')]);
    const ranked = symbols
        .flatMap((symbol) => (quotes[symbol] ? [{ symbol, name: nameOf[symbol], quote: quotes[symbol] }] : []))
        .sort((a, b) => Math.abs(b.quote.changePercent) - Math.abs(a.quote.changePercent))
        .slice(0, count);
    const max = Math.max(0.01, ...ranked.map((r) => Math.abs(r.quote.changePercent)));

    if (ranked.length === 0) return <p className="search-list-indicator">{t('unavailable')}</p>;

    return (
        // stacked above the quotes table, eight are enough; beside it, the rest fill the column
        <ul className="flex flex-col gap-1 p-1 max-xl:[&>li:nth-child(n+9)]:hidden">
            {ranked.map(({ symbol, name, quote }) => {
                const up = quote.changePercent >= 0;
                return (
                    <li key={symbol}>
                        <Link href={`/stocks/${yahooAppSymbol(symbol)}`} className="flex items-center gap-3 rounded-[6px] px-3 py-2 transition-colors hover:bg-hover/60">
                            <CompanyLogo ticker={yahooAppSymbol(symbol) ?? symbol} name={name} size={30} />
                            <span className="min-w-0 flex-1">
                                <span dir="auto" className="block truncate text-[13.5px] font-semibold rtl:text-right">{name}</span>
                                <span className="mono block text-[11.5px] text-faint">{symbol.split(':').pop()}</span>
                            </span>
                            <span className="relative h-1.5 w-20 overflow-hidden rounded-full bg-hover">
                                <span
                                    className={`absolute inset-y-0 rounded-full ${up ? 'left-0 bg-up' : 'right-0 bg-down'}`}
                                    style={{ width: `${(Math.abs(quote.changePercent) / max) * 100}%` }}
                                />
                            </span>
                            <ChangePill value={quote.changePercent} />
                        </Link>
                    </li>
                );
            })}
        </ul>
    );
}
