import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export const formatTimeAgo = (timestamp: number) => {
    const now = Date.now();
    const diffInMs = now - timestamp * 1000; // Convert to milliseconds
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInMinutes = Math.floor(diffInMs / (1000 * 60));

    if (diffInHours > 24) {
        const days = Math.floor(diffInHours / 24);
        return `${days} day${days > 1 ? 's' : ''} ago`;
    } else if (diffInHours >= 1) {
        return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
    } else {
        return `${diffInMinutes} minute${diffInMinutes > 1 ? 's' : ''} ago`;
    }
};

export function delay(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

// Formatted string like "$3.10T", "$900.00B", "$25.00M" or "$999999.99"
// notAvailable: pass the translated Common.notAvailable from a component
export function formatMarketCapValue(marketCapUsd: number, notAvailable = 'N/A'): string {
    if (!Number.isFinite(marketCapUsd) || marketCapUsd <= 0) return notAvailable;

    // T, B or M; below one million, the full USD amount
    return `$${formatWithSuffix(marketCapUsd, MARKET_CAP_UNITS) ?? marketCapUsd.toFixed(2)}`;
}

type Unit = readonly [scale: number, suffix: string];
const NUMBER_UNITS: ReadonlyArray<Unit> = [[1e12, 'T'], [1e9, 'B'], [1e6, 'M'], [1e3, 'K']];
const MARKET_CAP_UNITS: ReadonlyArray<Unit> = [[1e12, 'T'], [1e9, 'B'], [1e6, 'M'], [1, '']];

// Formats with two decimals and the largest unit the value reaches, or returns undefined below them all.
// A value reaches a unit when it would round up to it in the next smaller one, so 999.999B
// reads "1.00T" instead of "1000.00B".
function formatWithSuffix(value: number, units: ReadonlyArray<Unit>): string | undefined {
    for (let i = 0; i < units.length; i++) {
        const [scale, suffix] = units[i];
        const smaller = units[i + 1]?.[0];
        const roundsUp = smaller !== undefined && Number((value / smaller).toFixed(2)) * smaller >= scale;
        if (value >= scale || roundsUp) return `${(value / scale).toFixed(2)}${suffix}`;
    }
    return undefined;
}

export const getDateRange = (days: number) => {
    const toDate = new Date();
    const fromDate = new Date();
    fromDate.setDate(toDate.getDate() - days);
    return {
        to: toDate.toISOString().split('T')[0],
        from: fromDate.toISOString().split('T')[0],
    };
};

// Get today's date range (from today to today)
export const getTodayDateRange = () => {
    const today = new Date();
    const todayString = today.toISOString().split('T')[0];
    return {
        to: todayString,
        from: todayString,
    };
};

// Calculate news per symbol based on watchlist size
export const calculateNewsDistribution = (symbolsCount: number) => {
    let itemsPerSymbol: number;
    let targetNewsCount = 6;

    if (symbolsCount < 3) {
        itemsPerSymbol = 3; // Fewer symbols, more news each
    } else if (symbolsCount === 3) {
        itemsPerSymbol = 2; // Exactly 3 symbols, 2 news each = 6 total
    } else {
        itemsPerSymbol = 1; // Many symbols, 1 news each
        targetNewsCount = 6; // Don't exceed 6 total
    }

    return { itemsPerSymbol, targetNewsCount };
};

// Check for required article fields
export const validateArticle = (article: RawNewsArticle) =>
    article.headline && article.summary && article.url && article.datetime;

// Get today's date string in YYYY-MM-DD format
export const getTodayString = () => new Date().toISOString().split('T')[0];

export const formatArticle = (
    article: RawNewsArticle,
    isCompanyNews: boolean,
    symbol?: string,
    index: number = 0,
    // Shown when Finnhub omits the source; getNews passes the NewsSources messages
    fallbackSource: string = isCompanyNews ? 'Company News' : 'Market News'
) => ({
    id: isCompanyNews ? Date.now() + Math.random() : article.id + index,
    headline: article.headline!.trim(),
    summary:
        article.summary!.trim().substring(0, isCompanyNews ? 200 : 150) + '...',
    source: article.source || fallbackSource,
    url: article.url!,
    datetime: article.datetime!,
    image: article.image || '',
    category: isCompanyNews ? 'company' : article.category || 'general',
    related: isCompanyNews ? symbol! : article.related || '',
});

export const formatChangePercent = (changePercent?: number) => {
    if (changePercent === undefined || changePercent === null) return '';
    const sign = changePercent > 0 ? '+' : '';
    return `${sign}${changePercent.toFixed(2)}%`;
};

// A price change with its sign: +12,666.63
export const formatSigned = (change: number) => change.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: 'exceptZero' });

export const getChangeColorClass = (changePercent?: number) => {
    if (!changePercent) return 'text-gray-400';
    return changePercent > 0 ? 'text-green-500' : 'text-red-500';
};

// Under a cent (small coins, their moving averages), keep 4 significant digits: $0.00001234, not $0.00
export const formatPrice = (price: number, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency,
        ...(price !== 0 && Math.abs(price) < 0.01 ? { maximumSignificantDigits: 4 } : { minimumFractionDigits: 2 }),
    }).format(price);
};

// Alias for consistency
export const formatCurrency = formatPrice;

export function formatNumber(num?: number | null, notAvailable = 'N/A'): string {
    // Guard against missing/invalid market caps (Finnhub omits this field for many
    // symbols, e.g. ETFs). Without this, `num * 1e6` yields NaN and renders "NaN".
    if (num === undefined || num === null || !Number.isFinite(num)) return notAvailable;

    // If number is small (likely already in millions from Finnhub), multiply by 1M to get actual value
    // Typical mega-cap is > 100B. 100B in millions is 100,000.
    // If we assume typical market cap input IS millions:
    const value = num * 1000000;

    return formatWithSuffix(value, NUMBER_UNITS) ?? value.toString();
}

export const formatDateToday = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
});


// label: pass a translated "Price" from a component
export const getAlertText = (alert: Alert, label = 'Price') => {
    const condition = alert.alertType === 'upper' ? '>' : '<';
    return `${label} ${condition} ${formatPrice(alert.threshold)}`;
};

export const getFormattedTodayDate = () => new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
});

/**
 * Maps Finnhub exchange suffixes to TradingView exchange prefixes.
 * Finnhub symbols use a dot-suffix convention (e.g. "2330.TW"),
 * while TradingView uses a colon-prefix convention (e.g. "TWSE:2330").
 */
const FINNHUB_TO_TRADINGVIEW_EXCHANGE: Record<string, string> = {
    // Asia-Pacific
    '.TW': 'TWSE',   // Taiwan Stock Exchange
    '.TWO': 'TPEX',  // Taiwan OTC Exchange
    '.T': 'TSE',     // Tokyo Stock Exchange
    '.HK': 'HKEX',   // Hong Kong
    '.SS': 'SSE',    // Shanghai
    '.SZ': 'SZSE',   // Shenzhen
    '.KS': 'KRX',    // Korea Exchange
    '.KQ': 'KRX',    // KOSDAQ (Korea)
    '.SI': 'SGX',    // Singapore
    '.AX': 'ASX',    // Australian Securities Exchange
    '.NZ': 'NZX',    // New Zealand
    '.BO': 'BSE',    // Bombay Stock Exchange
    '.NS': 'BSE',    // NSE listing: NSE is blocked in free TradingView embeds, the same ticker renders on BSE
    '.BK': 'SET',    // Stock Exchange of Thailand
    '.JK': 'IDX',    // Indonesia Stock Exchange
    '.KL': 'MYX',    // Bursa Malaysia

    // Europe
    '.L': 'LSE',     // London Stock Exchange
    '.IL': 'LSE',    // London (IOB international)
    '.DE': 'XETR',   // Deutsche Boerse (Xetra)
    '.F': 'FWB',     // Frankfurt Stock Exchange
    '.PA': 'EURONEXT', // Euronext Paris
    '.AS': 'EURONEXT', // Euronext Amsterdam
    '.BR': 'EURONEXT', // Euronext Brussels
    '.LS': 'EURONEXT', // Euronext Lisbon
    '.MI': 'MIL',    // Borsa Italiana (Milan)
    '.MC': 'BME',    // Bolsa de Madrid
    '.ST': 'OMXSTO', // Stockholm (Nasdaq Nordic)
    '.HE': 'OMXHEX', // Helsinki (Nasdaq Nordic)
    '.CO': 'OMXCOP', // Copenhagen (Nasdaq Nordic)
    '.OL': 'OSL',    // Oslo Stock Exchange
    '.SW': 'SIX',    // SIX Swiss Exchange
    '.VI': 'VIE',    // Vienna Stock Exchange
    '.WA': 'GPW',    // Warsaw Stock Exchange
    '.PR': 'PSECZ',  // Prague Stock Exchange (TradingView's PSE is the Philippines)
    '.AT': 'ATHEX',  // Athens Stock Exchange
    '.IS': 'BIST',   // Borsa Istanbul

    // Americas
    '.TO': 'TSX',    // Toronto Stock Exchange
    '.V': 'TSXV',    // TSX Venture Exchange
    '.SA': 'BMFBOVESPA', // B3 (Brazil)
    '.MX': 'BMV',    // Bolsa Mexicana de Valores
    '.BA': 'BCBA',   // Buenos Aires Stock Exchange

    // Middle East & Africa
    '.TA': 'TASE',   // Tel Aviv Stock Exchange
    '.JO': 'JSE',    // Johannesburg Stock Exchange
    '.SR': 'TADAWUL', // Saudi Exchange (2222.SR -> TADAWUL:2222)
};

// Exchanges whose candle chart TradingView refuses in free embeds ("This symbol doesn't exist"), each confirmed
// with two tickers. Financials, technicals and profile still work for them.
// ponytail: static list, re-test with a real browser user agent if TradingView changes its licensing.
const CHART_BLOCKED_EXCHANGES = new Set(['TSE', 'HKEX', 'LSE', 'KRX', 'TWSE', 'SGX', 'NZX', 'SET', 'MYX', 'BIST', 'TSXV', 'BMV', 'JSE', 'TADAWUL']);

export const isChartEmbeddable = (tvSymbol: string) => !CHART_BLOCKED_EXCHANGES.has(tvSymbol.split(':')[0]);

/** Search results with the company whose ticker was typed in front: "btcusdt" is BINANCE:BTCUSDT too. */
export const exactTickerFirst = <T extends { symbol: string }>(found: T[], query: string): T[] => {
    const typed = query.trim().toUpperCase();
    const exact = found.findIndex(({ symbol }) => symbol.toUpperCase() === typed || symbol.toUpperCase() === `BINANCE:${typed}`);
    return exact > 0 ? [found[exact], ...found.slice(0, exact), ...found.slice(exact + 1)] : found;
};

const US_EXCHANGES = new Set(['NASDAQ', 'NYSE', 'AMEX', 'CBOE', 'OTC']);

/** The reverse of formatSymbolForTradingView, for links out of TradingView's boxes: NASDAQ:AAPL → AAPL, XETR:SAP → SAP.DE. */
export function appSymbolFromTradingView(tvSymbol: string): string | null {
    const match = /^([A-Z0-9_]{1,15}):([A-Z0-9._&-]{1,24})$/i.exec(tvSymbol.trim());
    if (!match) return null;
    const [exchange, ticker] = [match[1].toUpperCase(), match[2].toUpperCase()];
    if (US_EXCHANGES.has(exchange)) return ticker;
    const suffix = Object.entries(FINNHUB_TO_TRADINGVIEW_EXCHANGE).find(([, name]) => name === exchange)?.[0];
    return suffix ? `${ticker.replace(/_/g, '-')}${suffix}` : `${exchange}:${ticker}`;
}

export const tradingViewSymbolUrl = (tvSymbol: string) => `https://www.tradingview.com/symbols/${tvSymbol.replace(':', '-')}/`;

// Finnhub's US symbol list tags each listing with its venue's MIC; TradingView names the same venues its own way.
// NYSE Arca listings (SPY) live under AMEX on TradingView, Cboe BZX listings (ARKK) under CBOE.
const US_MIC_TO_TRADINGVIEW_EXCHANGE: Record<string, string> = {
    XNAS: 'NASDAQ',
    XNYS: 'NYSE',
    XASE: 'AMEX',
    ARCX: 'AMEX',
    BATS: 'CBOE',
    OOTC: 'OTC',
};

export const tradingViewExchangeForMic = (mic?: string | null) => (mic && US_MIC_TO_TRADINGVIEW_EXCHANGE[mic.toUpperCase()]) || null;

// Prefix a bare US ticker with its exchange (AAPL → NASDAQ:AAPL). The technical-analysis widget answers
// "Permission denied" for bare US tickers and "Invalid symbol" for the wrong exchange, so an unknown one stays bare.
export function qualifyTradingViewSymbol(tvSymbol: string, exchange: string | null): string {
    if (!tvSymbol || !exchange || tvSymbol.includes(':')) return tvSymbol;
    return `${exchange}:${tvSymbol}`;
}

// Finnhub writes share classes and symbols with - or &; on these exchanges TradingView only knows its own spelling
// (the Finnhub one shows "This symbol doesn't exist"): BAJAJ-AUTO.NS → BSE:BAJAJ_AUTO, M&M.NS → BSE:M_M,
// ERIC-B.ST → OMXSTO:ERIC_B, NOVO-B.CO → OMXCOP:NOVO_B, BT-A.L → LSE:BT.A. TSX accepts RCI-B as is.
const TICKER_SEPARATOR: Record<string, string> = { BSE: '_', OMXSTO: '_', OMXCOP: '_', LSE: '.' };

// Listed outside the US (has a known exchange suffix like .L, .T, .NS). Class shares such as BRK.B are not.
export function isInternationalSymbol(symbol: string): boolean {
    const upper = symbol.toUpperCase();
    return Object.keys(FINNHUB_TO_TRADINGVIEW_EXCHANGE).some((suffix) => upper.endsWith(suffix.toUpperCase()));
}

export function formatSymbolForTradingView(symbol: string): string {
    if (!symbol) return '';
    const upperSymbol = symbol.toUpperCase();

    // Check for known exchange suffixes, trying longer suffixes first
    // to avoid ".TWO" matching ".TW" prematurely
    const suffixes = Object.keys(FINNHUB_TO_TRADINGVIEW_EXCHANGE)
        .sort((a, b) => b.length - a.length);

    for (const suffix of suffixes) {
        if (upperSymbol.endsWith(suffix.toUpperCase())) {
            const exchange = FINNHUB_TO_TRADINGVIEW_EXCHANGE[suffix];
            let ticker = upperSymbol.slice(0, -suffix.length);
            // Finnhub pads Hong Kong codes (0700.HK); TradingView doesn't (HKEX:700)
            if (exchange === 'HKEX') ticker = ticker.replace(/^0+(?=\d)/, '');
            if (TICKER_SEPARATOR[exchange]) ticker = ticker.replace(/[-&]/g, TICKER_SEPARATOR[exchange]);
            return `${exchange}:${ticker}`;
        }
    }

    return upperSymbol;
}

// For values interpolated into email HTML
export const escapeHtml = (value: string) =>
    value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

// The welcome intro is AI output from a prompt that includes sign-up fields, so it is untrusted HTML.
// Keep its text and plain <strong>, drop every other tag (links, images, styles), and wrap it ourselves.
export const sanitizeEmailIntro = (html: string) => {
    const text = html
        .replace(/<strong\b[^>]*>/gi, '<strong>') // keep the emphasis balanced, drop its attributes
        .replace(/<(?!\/?strong>)[^>]*>/gi, '')
        .replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
        .trim();
    const safe = escapeHtml(text).replace(/&lt;(\/?)strong&gt;/gi, '<$1strong>');
    return `<p class="mobile-text" style="margin: 0 0 30px 0; font-size: 16px; line-height: 1.6; color: #CCDADC;">${safe}</p>`;
};
