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
const TF_STEP: Record<Tf, [number, number]> = { '1D': [300, 110], '1W': [900, 182], '1M': [3600, 200], '1Y': [86400, 252] };

export type Bar = { time: number; open: number; high: number; low: number; close: number; volume: number };

// Walks backwards from the live price, so the last bar always meets the quote
export function candles(inst: Instrument, tf: Tf, last: number, now: number): Bar[] {
    const [step, n] = TF_STEP[tf];
    const r = rng(hash(inst.sym + tf));
    const vol = tf === '1Y' ? 0.018 : tf === '1M' ? 0.006 : tf === '1W' ? 0.0035 : 0.0022;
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

// ---------- nine markets, as the real dashboard has them ----------

const mk = (sym: string, name: string, exch: string, ccy: string, price: number, cap: string, pe: number, vol: number): Instrument => ({ sym, name, exch, ccy, price, cap, pe, vol });

// Stocks and pairs the other markets add to the watchlist universe
export const MARKET_INSTRUMENTS: Instrument[] = [
    mk('TCS', 'Tata Consultancy Services', 'NSE', '₹', 4180.5, '₹15.1T', 31.2, 2.1), mk('HDFCBANK', 'HDFC Bank', 'NSE', '₹', 1781.2, '₹13.6T', 19.8, 9.4),
    mk('INFY', 'Infosys', 'NSE', '₹', 1921.4, '₹8.0T', 28.7, 6.2), mk('ICICIBANK', 'ICICI Bank', 'NSE', '₹', 1309.8, '₹9.2T', 18.9, 12.6),
    mk('SIE', 'Siemens AG', 'XETRA', '€', 186.4, '€149B', 18.1, 1.4), mk('ALV', 'Allianz SE', 'XETRA', '€', 296.3, '€115B', 12.4, 0.8),
    mk('DTE', 'Deutsche Telekom', 'XETRA', '€', 29.42, '€146B', 13.6, 7.9), mk('MBG', 'Mercedes-Benz Group', 'XETRA', '€', 54.61, '€53B', 5.2, 3.1),
    mk('RY', 'Royal Bank of Canada', 'TSX', 'C$', 176.2, 'C$249B', 14.7, 4.3), mk('SHOP', 'Shopify', 'TSX', 'C$', 155.4, 'C$201B', 98.2, 3.8),
    mk('TD', 'Toronto-Dominion Bank', 'TSX', 'C$', 77.9, 'C$136B', 16.9, 7.2), mk('ENB', 'Enbridge', 'TSX', 'C$', 61.3, 'C$133B', 21.4, 6.1),
    mk('BHP', 'BHP Group', 'ASX', 'A$', 41.2, 'A$209B', 12.3, 8.4), mk('CBA', 'Commonwealth Bank', 'ASX', 'A$', 154.1, 'A$258B', 27.9, 2.2),
    mk('CSL', 'CSL Ltd', 'ASX', 'A$', 281.3, 'A$136B', 33.1, 0.9), mk('NAB', 'National Australia Bank', 'ASX', 'A$', 38.9, 'A$120B', 16.8, 5.6),
    mk('1120', 'Al Rajhi Bank', 'TADAWUL', 'SAR ', 95.4, 'SAR 382B', 20.2, 3.1), mk('2010', 'SABIC', 'TADAWUL', 'SAR ', 68.9, 'SAR 207B', 41.6, 1.4),
    mk('7010', 'Saudi Telecom', 'TADAWUL', 'SAR ', 42.3, 'SAR 211B', 15.3, 2.7),
    mk('PKN', 'Orlen', 'WSE', 'zł', 52.4, 'zł61B', 6.8, 3.2), mk('PZU', 'PZU', 'WSE', 'zł', 45.1, 'zł39B', 11.2, 1.9),
    mk('KGH', 'KGHM Polska Miedź', 'WSE', 'zł', 121.6, 'zł24B', 9.7, 0.9), mk('CDR', 'CD Projekt', 'WSE', 'zł', 194.2, 'zł19B', 46.3, 0.6),
    mk('ETH', 'Ethereum', 'CRYPTO', '$', 3842.6, '463B', 0, 21), mk('SOL', 'Solana', 'CRYPTO', '$', 228.4, '109B', 0, 4.4),
    mk('XRP', 'XRP', 'CRYPTO', '$', 2.31, '132B', 0, 9.1), mk('BNB', 'BNB', 'CRYPTO', '$', 712.3, '103B', 0, 1.8),
    mk('EURUSD', 'Euro / US Dollar', 'FX', '', 1.0532, '—', 0, 0), mk('USDJPY', 'US Dollar / Yen', 'FX', '¥', 151.42, '—', 0, 0),
    mk('GBPUSD', 'Pound / US Dollar', 'FX', '', 1.2738, '—', 0, 0), mk('USDINR', 'US Dollar / Rupee', 'FX', '₹', 84.86, '—', 0, 0),
    mk('USDPLN', 'US Dollar / Złoty', 'FX', 'zł', 4.051, '—', 0, 0),
];
ALL.push(...MARKET_INSTRUMENTS);

// Index tiles the other markets add (the tape already has the US, Europe, Asia ones)
TAPE.push({ sym: 'NIFTY', price: 24612.4, dp: 1 }, { sym: 'MDAX', price: 26510.8, dp: 1 }, { sym: 'TSX', price: 25402.6, dp: 1 },
    { sym: 'ASX200', price: 8421.7, dp: 1 }, { sym: 'WIG', price: 85310.2, dp: 1 }, { sym: 'TOTAL', price: 3.41, dp: 2 }, { sym: 'DXY', price: 106.84, dp: 2 });

export type MarketId = 'us' | 'in' | 'de' | 'ca' | 'au' | 'sa' | 'pl' | 'crypto' | 'fx';
export type Market = { id: MarketId; name: string; code: string; indices: { sym: string; name: string }[]; leaders: string[]; heatmap?: 'stocks' | 'crypto' };
export const MARKETS: Market[] = [
    { id: 'us', name: 'United States', code: 'US', indices: [{ sym: 'SPX', name: 'S&P 500' }, { sym: 'NDX', name: 'Nasdaq 100' }, { sym: 'DJI', name: 'Dow Jones' }, { sym: 'US10Y', name: 'US 10Y yield' }], leaders: ['NVDA', 'AAPL', 'MSFT', 'AMZN', 'GOOGL', 'META', 'TSLA', 'AVGO', 'JPM', 'AMD'], heatmap: 'stocks' },
    { id: 'in', name: 'India', code: 'IN', indices: [{ sym: 'NIFTY', name: 'Nifty 50' }, { sym: 'SENSEX', name: 'Sensex' }, { sym: 'USDINR', name: 'USD / INR' }], leaders: ['RELIANCE', 'TCS', 'HDFCBANK', 'INFY', 'ICICIBANK'] },
    { id: 'de', name: 'Germany', code: 'DE', indices: [{ sym: 'DAX', name: 'DAX' }, { sym: 'MDAX', name: 'MDAX' }, { sym: 'EURUSD', name: 'EUR / USD' }], leaders: ['SAP', 'SIE', 'ALV', 'DTE', 'MBG'] },
    { id: 'ca', name: 'Canada', code: 'CA', indices: [{ sym: 'TSX', name: 'S&P/TSX' }, { sym: 'WTI', name: 'WTI crude' }], leaders: ['RY', 'SHOP', 'TD', 'ENB'] },
    { id: 'au', name: 'Australia', code: 'AU', indices: [{ sym: 'ASX200', name: 'S&P/ASX 200' }, { sym: 'GOLD', name: 'Gold' }], leaders: ['BHP', 'CBA', 'CSL', 'NAB'] },
    { id: 'sa', name: 'Saudi Arabia', code: 'SA', indices: [{ sym: 'TASI', name: 'Tadawul All Share' }, { sym: 'WTI', name: 'WTI crude' }], leaders: ['2222', '1120', '2010', '7010'] },
    { id: 'pl', name: 'Poland', code: 'PL', indices: [{ sym: 'WIG20', name: 'WIG20' }, { sym: 'WIG', name: 'WIG' }, { sym: 'USDPLN', name: 'USD / PLN' }], leaders: ['PKO', 'PKN', 'PZU', 'KGH', 'CDR'] },
    { id: 'crypto', name: 'Crypto', code: 'CR', indices: [{ sym: 'BTC', name: 'Bitcoin' }, { sym: 'ETH', name: 'Ethereum' }, { sym: 'TOTAL', name: 'Total cap ($T)' }], leaders: ['BTC', 'ETH', 'SOL', 'XRP', 'BNB'], heatmap: 'crypto' },
    { id: 'fx', name: 'Forex', code: 'FX', indices: [{ sym: 'DXY', name: 'US Dollar Index' }, { sym: 'EURUSD', name: 'EUR / USD' }, { sym: 'USDJPY', name: 'USD / JPY' }], leaders: ['EURUSD', 'USDJPY', 'GBPUSD', 'USDINR', 'USDPLN'] },
];
// Markets the real app prices from Yahoo, with a movers table in place of a heatmap
export const YAHOO_MARKETS: MarketId[] = ['sa', 'pl'];

export const CRYPTO_HEAT: [string, number][] = [['BTC', 1930], ['ETH', 463], ['XRP', 132], ['SOL', 109], ['BNB', 103]];

// ---------- per-stock research, simulated ----------

export const SECTOR_OF: Record<string, string> = Object.fromEntries(SECTORS.flatMap((s) => s.stocks.map(([sym]) => [sym, s.name])));

export type Sentiment = { source: 'Reddit' | 'X' | 'News' | 'Polymarket'; score: number; volume: number; note: string };
export function sentiment(sym: string): Sentiment[] {
    const r = rng(hash(sym + 'sent'));
    const s = () => Math.round((r() * 1.6 - 0.6) * 100) / 100;
    const p = Math.round(35 + r() * 45);
    return [
        { source: 'Reddit', score: s(), volume: Math.round(200 + r() * 4000), note: 'mentions in investing communities, 24h' },
        { source: 'X', score: s(), volume: Math.round(800 + r() * 20000), note: 'posts mentioning the ticker, 24h' },
        { source: 'News', score: s(), volume: Math.round(4 + r() * 40), note: 'articles, 24h' },
        { source: 'Polymarket', score: (p - 50) / 50, volume: p, note: `chance it closes the month higher` },
    ];
}

export type AiNews = { h: string; score: number; means: string; source: string; ago: number };
const NEWS_T: [string, string][] = [
    ['{n} moves with its sector as investors rotate between growth and value', 'A sector-wide move rather than company news, so it can reverse when the rotation does.'],
    ['Analysts revisit price targets for {n} ahead of its next earnings report', 'Target changes can move the stock short term; the guidance on the earnings call matters more.'],
    ['Options traders position for a larger move in {s}', 'Heavy options activity often means a bigger swing is expected, in either direction.'],
    ['{n} is among the most-held names in large index funds', 'Index flows can push the price around rebalancing dates, independent of the business.'],
    ['Rate expectations shift, weighing on richly valued peers of {n}', 'Higher-rate fears hit companies valued on far-off profits hardest.'],
    ['Industry data points to steadier demand in {n}\'s main markets', 'Steadier demand supports revenue estimates, a modest positive for the stock.'],
];
export function aiNews(sym: string, name: string): AiNews[] {
    const r = rng(hash(sym + 'news'));
    const src = ['Reuters', 'Bloomberg', 'CNBC', 'MarketWatch', 'Financial Times', 'Barron\'s'];
    return NEWS_T.map(([h, means]) => ({ h: h.replace('{n}', name).replace('{s}', sym), means, score: 2 + Math.floor(r() * 9), source: src[Math.floor(r() * src.length)], ago: Math.round(20 + r() * 2600) }))
        .sort((a, b) => b.score - a.score);
}

export type Filing = { form: string; title: string; daysAgo: number };
export const filings = (sym: string): Filing[] => {
    const r = rng(hash(sym + 'sec'));
    return [
        { form: '4', title: 'Statement of changes in beneficial ownership', daysAgo: 1 + Math.floor(r() * 6) },
        { form: '8-K', title: 'Current report', daysAgo: 8 + Math.floor(r() * 12) },
        { form: '10-Q', title: 'Quarterly report', daysAgo: 30 + Math.floor(r() * 25) },
        { form: 'DEF 14A', title: 'Proxy statement', daysAgo: 120 + Math.floor(r() * 60) },
        { form: '10-K', title: 'Annual report', daysAgo: 220 + Math.floor(r() * 90) },
    ];
};
export const isUS = (exch: string) => exch === 'NASDAQ' || exch === 'NYSE';
export const dividendYield = (sym: string, pe: number) => (pe === 0 ? 0 : Math.round(rng(hash(sym + 'div'))() * 3.2 * 100) / 100);
