import { cache } from 'react';
import { QUOTE_TTL_SECONDS } from '@/lib/market-data';
import { hasFinnhubCompanyData } from '@/lib/markets';
import { normalizeYahooSymbol, yahooCurrency } from '@/lib/yahoo';

// The stock page's numbers, from two free sources, server side only:
//   Yahoo's chart endpoint (no key, every listing): price, day range, volume, 52-week range, a year of daily candles
//     (for the volume average, the moving averages and the chart fallback), and pre/after-market on US listings.
//   Finnhub's metric endpoint (US listings, the app's key pool): market cap, P/E, dividend yield.
// The page itself is ISR for a day, so it never prints these: the browser reads them from /s/[ticker]/quote, which
// keeps them for the app's quote lifetime (hourly in cached mode). One Yahoo call per symbol per hour, not per view.

export type Candle = { time: number; open: number; high: number; low: number; close: number; volume: number };

export type TraderQuote = {
    symbol: string;
    name: string;
    exchange: string;
    currency: string;
    price: number;
    prevClose: number | null;
    change: number | null;
    changePercent: number | null;
    dayLow: number | null;
    dayHigh: number | null;
    open: number | null;
    volume: number | null;
    avgVolume: number | null; // mean of the last 63 full sessions (~3 months)
    low52: number | null;
    high52: number | null;
    marketCap: number | null; // in the listing's currency, whole units
    pe: number | null;
    dividendYield: number | null; // percent
    extended: { session: 'pre' | 'post'; price: number; change: number; changePercent: number; time: number } | null;
    time: number | null; // unix seconds of the last regular-session trade
    timezone: string | null; // the exchange's IANA zone
    candles: Candle[]; // a year of daily bars, oldest first
};

/** What the page needs to exist for a symbol outside the US list: a name, where it trades, its currency. */
export type Listing = { name: string; exchange: string; currency: string };

type ChartMeta = {
    currency?: string; longName?: string; shortName?: string; fullExchangeName?: string; exchangeName?: string;
    regularMarketPrice?: number; regularMarketTime?: number; previousClose?: number;
    regularMarketDayHigh?: number; regularMarketDayLow?: number; regularMarketVolume?: number;
    fiftyTwoWeekHigh?: number; fiftyTwoWeekLow?: number; hasPrePostMarketData?: boolean;
    currentTradingPeriod?: { regular?: { start: number; end: number } }; exchangeTimezoneName?: string;
};
type ChartResult = {
    meta?: ChartMeta;
    timestamp?: number[];
    indicators?: { quote?: Array<{ open?: (number | null)[]; high?: (number | null)[]; low?: (number | null)[]; close?: (number | null)[]; volume?: (number | null)[] }> };
};

const num = (n: unknown) => (typeof n === 'number' && Number.isFinite(n) ? n : null);

// App symbols as Yahoo writes them: AAPL, BRK.B -> BRK-B, PKN.WA, 2222.SR, GPW:PKN -> PKN.WA. Other suffixed listings
// (VOD.L, RELIANCE.NS) are already Yahoo's. Crypto and FX pairs have no stock page.
export function yahooSymbolFor(symbol: string): string | null {
    const upper = symbol.trim().toUpperCase();
    const mapped = normalizeYahooSymbol(upper);
    if (mapped) return mapped;
    if (upper.includes(':')) return null;
    if (/^[A-Z][A-Z0-9]{0,9}\.[A-Z]$/.test(upper)) return upper.replace('.', '-'); // US share classes
    return /^[A-Z0-9][A-Z0-9.&-]{0,19}$/.test(upper) ? upper : null;
}

async function chart(yahooSymbol: string, query: string, ttl: number): Promise<ChartResult | null> {
    try {
        const res = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(yahooSymbol)}?${query}`, {
            headers: { 'User-Agent': 'Mozilla/5.0' },
            next: { revalidate: ttl },
            signal: AbortSignal.timeout(5000),
        });
        if (!res.ok) return null;
        return ((await res.json()) as { chart?: { result?: ChartResult[] } })?.chart?.result?.[0] ?? null;
    } catch (e) {
        console.error('Yahoo chart error', yahooSymbol, e);
        return null;
    }
}

/** Name, exchange and currency for a listing, kept a day (the page's own lifetime, so it doesn't shorten the ISR). */
export const getListing = cache(async (symbol: string): Promise<Listing | null> => {
    const yahooSymbol = yahooSymbolFor(symbol);
    if (!yahooSymbol) return null;
    const meta = (await chart(yahooSymbol, 'interval=1d&range=5d', 86400))?.meta;
    if (!meta || num(meta.regularMarketPrice) == null) return null;
    return {
        name: meta.longName || meta.shortName || symbol,
        exchange: meta.fullExchangeName || meta.exchangeName || '',
        currency: meta.currency || yahooCurrency(yahooSymbol),
    };
});

function candlesOf(result: ChartResult): Candle[] {
    const q = result.indicators?.quote?.[0];
    return (result.timestamp ?? []).flatMap((time, i) => {
        const [open, high, low, close] = [q?.open?.[i], q?.high?.[i], q?.low?.[i], q?.close?.[i]].map(num);
        return open != null && high != null && low != null && close != null ? [{ time, open, high, low, close, volume: num(q?.volume?.[i]) ?? 0 }] : [];
    });
}

// The latest intraday bar, when it falls outside the regular session: that's the pre-market or after-hours price
function extendedOf(result: ChartResult | null, regularPrice: number): TraderQuote['extended'] {
    const regular = result?.meta?.currentTradingPeriod?.regular;
    if (!result || !regular) return null;
    const bars = candlesOf(result);
    const last = bars[bars.length - 1];
    if (!last || (last.time >= regular.start && last.time < regular.end)) return null;
    const session = last.time >= regular.end ? 'post' : 'pre';
    const change = last.close - regularPrice;
    return { session, price: last.close, change, changePercent: (change / regularPrice) * 100, time: last.time };
}

type FinnhubMetric = { metric?: Record<string, number | null | undefined> };

async function finnhubMetrics(symbol: string) {
    const key = (process.env.FINNHUB_API_KEYS || process.env.NEXT_PUBLIC_FINNHUB_API_KEY || process.env.FINNHUB_API_KEY || '').split(',')[0]?.trim();
    if (!key || !hasFinnhubCompanyData(symbol)) return null;
    try {
        // Token in a header, as the app's Finnhub client does: the data cache key is the same whichever key served it
        const res = await fetch(`https://finnhub.io/api/v1/stock/metric?symbol=${encodeURIComponent(symbol)}&metric=all`, {
            headers: { 'X-Finnhub-Token': key },
            next: { revalidate: 3600 },
            signal: AbortSignal.timeout(5000),
        });
        if (!res.ok) return null;
        const m = ((await res.json()) as FinnhubMetric).metric ?? {};
        const cap = num(m.marketCapitalization);
        return { marketCap: cap != null ? cap * 1e6 : null, pe: num(m.peTTM) ?? num(m.peBasicExclExtraTTM), dividendYield: num(m.dividendYieldIndicatedAnnual) };
    } catch (e) {
        console.error('Finnhub metric error', symbol, e);
        return null;
    }
}

export const getTraderQuote = cache(async (symbol: string): Promise<TraderQuote | null> => {
    const yahooSymbol = yahooSymbolFor(symbol);
    if (!yahooSymbol) return null;
    const [daily, metrics] = await Promise.all([chart(yahooSymbol, 'interval=1d&range=1y', QUOTE_TTL_SECONDS), finnhubMetrics(symbol)]);
    const meta = daily?.meta;
    const candles = daily ? candlesOf(daily) : [];
    const price = num(meta?.regularMarketPrice) ?? candles[candles.length - 1]?.close;
    if (!daily || !meta || price == null) return null;

    // Only US listings have pre/after-market data; the 1-minute call is skipped elsewhere
    const intraday = meta.hasPrePostMarketData ? await chart(yahooSymbol, 'interval=1m&range=1d&includePrePost=true', QUOTE_TTL_SECONDS) : null;
    // On a 1y range chartPreviousClose is the close a year ago: yesterday is the second-last daily bar
    const prevClose = num(intraday?.meta?.previousClose) ?? (candles.length > 1 ? candles[candles.length - 2].close : null);
    const change = prevClose != null ? price - prevClose : null;
    const full = candles.slice(-64, -1).map((c) => c.volume).filter((v) => v > 0);

    return {
        symbol,
        name: meta.longName || meta.shortName || symbol,
        exchange: meta.fullExchangeName || meta.exchangeName || '',
        currency: meta.currency || yahooCurrency(yahooSymbol),
        price,
        prevClose,
        change,
        changePercent: change != null && prevClose ? (change / prevClose) * 100 : null,
        dayLow: num(meta.regularMarketDayLow),
        dayHigh: num(meta.regularMarketDayHigh),
        open: candles[candles.length - 1]?.open ?? null,
        volume: num(meta.regularMarketVolume),
        avgVolume: full.length ? full.reduce((a, b) => a + b, 0) / full.length : null,
        low52: num(meta.fiftyTwoWeekLow),
        high52: num(meta.fiftyTwoWeekHigh),
        marketCap: metrics?.marketCap ?? null,
        pe: metrics?.pe ?? null,
        dividendYield: metrics?.dividendYield ?? null,
        extended: extendedOf(intraday, price),
        time: num(meta.regularMarketTime),
        timezone: meta.exchangeTimezoneName ?? null,
        candles,
    };
});
