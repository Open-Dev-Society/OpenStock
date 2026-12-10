// Simulated market data for the terminal concept. Seeded, so every visit plays the same session,
// and entirely client-side: no API calls, no server work.

export type Instrument = {
    sym: string;
    name: string;
    exch: string;
    ccy: string; // prefix shown before prices
    price: number;
    cap: string;
    pe: number;
    vol: number; // typical daily volume, millions
};

export const UNIVERSE: Instrument[] = [
    { sym: 'NVDA', name: 'NVIDIA Corp', exch: 'NASDAQ', ccy: '$', price: 132.42, cap: '3.24T', pe: 52.1, vol: 210 },
    { sym: 'AAPL', name: 'Apple Inc', exch: 'NASDAQ', ccy: '$', price: 229.87, cap: '3.47T', pe: 35.4, vol: 48 },
    { sym: 'MSFT', name: 'Microsoft Corp', exch: 'NASDAQ', ccy: '$', price: 431.2, cap: '3.21T', pe: 35.9, vol: 21 },
    { sym: 'AMZN', name: 'Amazon.com Inc', exch: 'NASDAQ', ccy: '$', price: 214.63, cap: '2.26T', pe: 45.8, vol: 39 },
    { sym: 'GOOGL', name: 'Alphabet Inc', exch: 'NASDAQ', ccy: '$', price: 176.31, cap: '2.17T', pe: 23.4, vol: 27 },
    { sym: 'META', name: 'Meta Platforms', exch: 'NASDAQ', ccy: '$', price: 588.14, cap: '1.48T', pe: 27.6, vol: 12 },
    { sym: 'TSLA', name: 'Tesla Inc', exch: 'NASDAQ', ccy: '$', price: 352.56, cap: '1.13T', pe: 96.3, vol: 88 },
    { sym: 'AVGO', name: 'Broadcom Inc', exch: 'NASDAQ', ccy: '$', price: 167.8, cap: '784B', pe: 41.2, vol: 24 },
    { sym: 'JPM', name: 'JPMorgan Chase', exch: 'NYSE', ccy: '$', price: 243.02, cap: '684B', pe: 13.5, vol: 9 },
    { sym: 'AMD', name: 'Advanced Micro Devices', exch: 'NASDAQ', ccy: '$', price: 128.7, cap: '208B', pe: 112.4, vol: 41 },
    { sym: 'RELIANCE', name: 'Reliance Industries', exch: 'NSE', ccy: '₹', price: 1287.4, cap: '₹17.4T', pe: 25.1, vol: 11 },
    { sym: 'SAP', name: 'SAP SE', exch: 'XETRA', ccy: '€', price: 232.15, cap: '€271B', pe: 49.7, vol: 1.6 },
    { sym: '7203', name: 'Toyota Motor', exch: 'TSE', ccy: '¥', price: 2780, cap: '¥43.6T', pe: 7.9, vol: 26 },
    { sym: 'PKO', name: 'PKO Bank Polski', exch: 'WSE', ccy: 'zł', price: 56.9, cap: 'zł71B', pe: 9.4, vol: 2.3 },
    { sym: '2222', name: 'Saudi Aramco', exch: 'TADAWUL', ccy: 'SAR ', price: 27.6, cap: 'SAR 6.7T', pe: 16.2, vol: 14 },
    { sym: 'BTC', name: 'Bitcoin', exch: 'CRYPTO', ccy: '$', price: 97420, cap: '1.93T', pe: 0, vol: 38 },
];

export type TapeItem = { sym: string; price: number; dp: number };
export const TAPE: TapeItem[] = [
    { sym: 'SPX', price: 6049.88, dp: 2 }, { sym: 'NDX', price: 21622.3, dp: 2 }, { sym: 'DJI', price: 44401.9, dp: 2 },
    { sym: 'FTSE', price: 8312.1, dp: 1 }, { sym: 'DAX', price: 20384.6, dp: 1 }, { sym: 'N225', price: 39470.4, dp: 1 },
    { sym: 'SENSEX', price: 81508.5, dp: 1 }, { sym: 'WIG20', price: 2287.4, dp: 1 }, { sym: 'TASI', price: 11874.3, dp: 1 },
    { sym: 'EURUSD', price: 1.0532, dp: 4 }, { sym: 'USDJPY', price: 151.42, dp: 2 }, { sym: 'BTC', price: 97420, dp: 0 },
    { sym: 'ETH', price: 3842.6, dp: 1 }, { sym: 'GOLD', price: 2658.3, dp: 1 }, { sym: 'WTI', price: 68.41, dp: 2 },
    { sym: 'US10Y', price: 4.214, dp: 3 },
];

// Heatmap: sectors and their members, sized by weight
export const SECTORS: { name: string; stocks: [string, number][] }[] = [
    { name: 'Technology', stocks: [['AAPL', 34], ['MSFT', 31], ['NVDA', 32], ['AVGO', 8], ['ORCL', 5], ['CRM', 3], ['ADBE', 2.5], ['AMD', 2.2]] },
    { name: 'Communication', stocks: [['GOOGL', 21], ['META', 15], ['NFLX', 4], ['TMUS', 2.6], ['DIS', 2]] },
    { name: 'Consumer', stocks: [['AMZN', 22], ['TSLA', 11], ['HD', 4], ['MCD', 2.1], ['NKE', 1.2]] },
    { name: 'Financials', stocks: [['BRK.B', 10], ['JPM', 7], ['V', 6], ['MA', 4.8], ['BAC', 3.3], ['GS', 1.8]] },
    { name: 'Healthcare', stocks: [['LLY', 7.5], ['UNH', 5.2], ['JNJ', 3.8], ['ABBV', 3.1], ['MRK', 2.6]] },
    { name: 'Energy', stocks: [['XOM', 4.8], ['CVX', 2.7], ['COP', 1.3]] },
    { name: 'Industrials', stocks: [['GE', 2], ['CAT', 1.9], ['RTX', 1.6], ['UBER', 1.5]] },
];

export const HEADLINES = [
    'Chipmakers extend gains as semiconductor index tops session high',
    'Treasury yields ease after softer producer-price reading',
    'Dollar slips against yen ahead of central-bank meeting',
    'Oil steadies as traders weigh supply outlook into year end',
    'European stocks edge higher, led by software and luxury names',
    'Nikkei closes firmer on exporters as yen weakens',
    'Indian benchmarks hover near record as foreign inflows return',
    'Warsaw blue chips rise with banks leading the WIG20',
    'Saudi index gains as energy heavyweights recover',
    'Bitcoin volatility cools after weekend swing',
    'Options volume concentrates in megacap tech into expiry',
    'Small caps lag as rate-cut bets are pared back',
    'Gold holds near record as real yields drift lower',
    'Megacap earnings season preview: guidance in focus',
    'Credit spreads tighten to multi-year lows',
    'Volatility index sinks below 14 as equities grind higher',
];

export const COMMANDS = [
    { code: 'HEAT', desc: 'Sector heatmap' },
    { code: 'NEWS', desc: 'News wire' },
    { code: 'WL', desc: 'Watchlist' },
    { code: 'DES', desc: 'Quote and key stats' },
    { code: '1D', desc: 'Chart: one day' },
    { code: '1W', desc: 'Chart: one week' },
    { code: '1M', desc: 'Chart: one month' },
    { code: '1Y', desc: 'Chart: one year' },
];

// Opening hours in each exchange's own time zone, weekdays only
export const CLOCKS = [
    { city: 'NYC', tz: 'America/New_York', open: [9, 30], close: [16, 0] },
    { city: 'LDN', tz: 'Europe/London', open: [8, 0], close: [16, 30] },
    { city: 'FRA', tz: 'Europe/Berlin', open: [9, 0], close: [17, 30] },
    { city: 'WAW', tz: 'Europe/Warsaw', open: [9, 0], close: [17, 0] },
    { city: 'RUH', tz: 'Asia/Riyadh', open: [10, 0], close: [15, 0], days: [0, 1, 2, 3, 4] },
    { city: 'BOM', tz: 'Asia/Kolkata', open: [9, 15], close: [15, 30] },
    { city: 'TYO', tz: 'Asia/Tokyo', open: [9, 0], close: [15, 30] },
] as const;

// Small, fast, seedable PRNG (mulberry32)
export function rng(seed: number) {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

export const hash = (s: string) => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) >>> 0;

export type Tf = '1D' | '1W' | '1M' | '1Y';
const TF_STEP: Record<Tf, [number, number]> = { '1D': [60, 330], '1W': [900, 182], '1M': [3600, 200], '1Y': [86400, 252] };

export type Bar = { time: number; open: number; high: number; low: number; close: number; volume: number };

// Walks backwards from the live price, so the last bar always meets the quote
export function candles(inst: Instrument, tf: Tf, last: number, now: number): Bar[] {
    const [step, n] = TF_STEP[tf];
    const r = rng(hash(inst.sym + tf));
    const vol = tf === '1Y' ? 0.018 : tf === '1M' ? 0.006 : tf === '1W' ? 0.0035 : 0.0012;
    const end = Math.floor(now / step) * step;
    const bars: Bar[] = [];
    let close = last;
    let drift = (r() - 0.45) * vol * 0.4;
    for (let i = 0; i < n; i++) {
        if (i % 40 === 0) drift = (r() - 0.45) * vol * 0.4;
        const open = close / (1 + drift + (r() - 0.5) * vol * 2);
        const high = Math.max(open, close) * (1 + r() * vol * 0.9);
        const low = Math.min(open, close) * (1 - r() * vol * 0.9);
        const volume = inst.vol * 1e6 * (0.4 + r() * 1.2) * (step / 86400 + 0.02);
        bars.push({ time: end - i * step, open, high, low, close, volume });
        close = open;
    }
    return bars.reverse();
}

export const sma = (bars: Bar[], n: number) =>
    bars.flatMap((b, i) => (i < n - 1 ? [] : [{ time: b.time, value: bars.slice(i - n + 1, i + 1).reduce((s, x) => s + x.close, 0) / n }]));

export const fmt = (v: number, dp = 2) => v.toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp });
export const dpFor = (p: number) => (p >= 10000 ? 0 : p >= 1000 ? 1 : 2);
export const pct = (v: number) => `${v >= 0 ? '+' : ''}${v.toFixed(2)}%`;

// Heatmap names that aren't in the watchlist, so every cell opens a chart
const EXTRA_NAMES: Record<string, string> = {
    ORCL: 'Oracle Corp', CRM: 'Salesforce', ADBE: 'Adobe Inc', NFLX: 'Netflix', TMUS: 'T-Mobile US', DIS: 'Walt Disney',
    HD: 'Home Depot', MCD: "McDonald's", NKE: 'Nike Inc', 'BRK.B': 'Berkshire Hathaway', V: 'Visa Inc', MA: 'Mastercard',
    BAC: 'Bank of America', GS: 'Goldman Sachs', LLY: 'Eli Lilly', UNH: 'UnitedHealth', JNJ: 'Johnson & Johnson',
    ABBV: 'AbbVie', MRK: 'Merck & Co', XOM: 'Exxon Mobil', CVX: 'Chevron', COP: 'ConocoPhillips', GE: 'GE Aerospace',
    CAT: 'Caterpillar', RTX: 'RTX Corp', UBER: 'Uber Technologies',
};
const NASDAQ_EXTRA = new Set(['ADBE', 'NFLX', 'TMUS']);
// Rough real-world levels, so a trader doesn't spot a $550 Exxon
const EXTRA_PRICE: Record<string, number> = {
    ORCL: 172.4, CRM: 338.9, ADBE: 512.6, NFLX: 905.3, TMUS: 241.7, DIS: 113.8, HD: 412.5, MCD: 291.2, NKE: 76.4,
    'BRK.B': 471.9, V: 316.4, MA: 529.8, BAC: 46.7, GS: 598.1, LLY: 788.3, UNH: 512.4, JNJ: 147.9, ABBV: 178.6,
    MRK: 99.8, XOM: 112.6, CVX: 153.2, COP: 101.4, GE: 179.3, CAT: 388.7, RTX: 119.5, UBER: 66.9,
};

export const ALL: Instrument[] = [
    ...UNIVERSE,
    ...Object.entries(EXTRA_NAMES).map(([sym, name]) => {
        const r = rng(hash(sym));
        return { sym, name, exch: NASDAQ_EXTRA.has(sym) ? 'NASDAQ' : 'NYSE', ccy: '$', price: EXTRA_PRICE[sym], cap: `${Math.round(60 + r() * 700)}B`, pe: Math.round((10 + r() * 40) * 10) / 10, vol: Math.round((2 + r() * 20) * 10) / 10 };
    }),
];
