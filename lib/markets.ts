// Markets OpenStock can show for free. Coverage was tested against the free data sources:
//   - Finnhub free: US stocks and crypto only (every other exchange returns 403).
//   - TradingView embeds: US, crypto, forex live; TSX + ASX delayed; BSE + XETRA end-of-day.
//     NSE and TVC indices (NIFTY, FTSE, DAX, N225, HSI) are blocked in embeds; LSE, Tokyo, Hong Kong and
//     others block only the candle chart (see CHART_BLOCKED_EXCHANGES in lib/utils.ts).
//   - Tadawul is blocked in embeds and on Finnhub free, so Saudi tiles and tables are priced from Yahoo Finance (lib/yahoo.ts).
//   - GPW (Warsaw) stocks, indices and charts render in embeds, but end of day only, so Polish tiles and tables use Yahoo's
//     ~15-minute delayed quotes too.
// Adding a market = adding an entry here with symbols from an exchange that renders in embeds.

import { isInternationalSymbol } from "@/lib/utils";

export type MarketId = 'us' | 'in' | 'de' | 'ca' | 'au' | 'sa' | 'pl' | 'crypto' | 'fx';

type Hours = { open: number; close: number }; // minutes of the local day

export type Market = {
    id: MarketId;
    name: string;
    short: string;
    timeZone: string;
    hours: Hours | '24/7' | '24/5';
    tradingDays?: number[]; // 0 = Sunday; Monday to Friday when unset
    feed: 'Live' | 'Delayed' | 'End of day';
    // Tiles on the dashboard. `finnhub` set = native tile with our own cached quote; otherwise a TradingView quote.
    pulse: { symbol: string; label: string; finnhub?: string }[];
    // Priced from Yahoo instead of TradingView: tiles, leaders and quotes are our own components
    yahoo?: true;
    groups: { title: string; symbols: [symbol: string, name: string][] }[];
    heatmap?: 'stocks' | 'crypto';
    news: 'stock' | 'crypto' | 'forex';
};

const hm = (h: number, m = 0) => h * 60 + m;

export const MARKETS: Market[] = [
    {
        id: 'us', name: 'United States', short: 'US', timeZone: 'America/New_York', hours: { open: hm(9, 30), close: hm(16) }, feed: 'Live',
        pulse: [
            { symbol: 'AMEX:SPY', label: 'S&P 500', finnhub: 'SPY' },
            { symbol: 'NASDAQ:QQQ', label: 'Nasdaq 100', finnhub: 'QQQ' },
            { symbol: 'AMEX:DIA', label: 'Dow 30', finnhub: 'DIA' },
            { symbol: 'AMEX:IWM', label: 'Russell 2000', finnhub: 'IWM' },
        ],
        groups: [
            { title: 'Financial', symbols: [['NYSE:JPM', 'JPMorgan Chase'], ['NYSE:BAC', 'Bank of America'], ['NYSE:WFC', 'Wells Fargo'], ['NYSE:GS', 'Goldman Sachs'], ['NYSE:MA', 'Mastercard'], ['NYSE:V', 'Visa']] },
            { title: 'Technology', symbols: [['NASDAQ:AAPL', 'Apple'], ['NASDAQ:MSFT', 'Microsoft'], ['NASDAQ:NVDA', 'NVIDIA'], ['NASDAQ:GOOGL', 'Alphabet'], ['NASDAQ:META', 'Meta'], ['NASDAQ:AMD', 'AMD']] },
            { title: 'Consumer', symbols: [['NASDAQ:AMZN', 'Amazon'], ['NASDAQ:TSLA', 'Tesla'], ['NASDAQ:WMT', 'Walmart'], ['NASDAQ:COST', 'Costco'], ['NYSE:KO', 'Coca-Cola'], ['NASDAQ:NFLX', 'Netflix']] },
        ],
        heatmap: 'stocks', news: 'stock',
    },
    {
        id: 'in', name: 'India', short: 'IN', timeZone: 'Asia/Kolkata', hours: { open: hm(9, 15), close: hm(15, 30) }, feed: 'End of day',
        pulse: [
            { symbol: 'BSE:SENSEX', label: 'Sensex' },
            { symbol: 'BSE:RELIANCE', label: 'Reliance' },
            { symbol: 'BSE:TCS', label: 'TCS' },
            { symbol: 'BSE:HDFCBANK', label: 'HDFC Bank' },
        ],
        groups: [
            { title: 'Banks', symbols: [['BSE:HDFCBANK', 'HDFC Bank'], ['BSE:ICICIBANK', 'ICICI Bank'], ['BSE:SBIN', 'State Bank of India'], ['BSE:KOTAKBANK', 'Kotak Mahindra'], ['BSE:AXISBANK', 'Axis Bank']] },
            { title: 'Technology', symbols: [['BSE:TCS', 'TCS'], ['BSE:INFY', 'Infosys'], ['BSE:WIPRO', 'Wipro'], ['BSE:HCLTECH', 'HCLTech'], ['BSE:TECHM', 'Tech Mahindra']] },
            { title: 'Industry', symbols: [['BSE:RELIANCE', 'Reliance'], ['BSE:LT', 'Larsen & Toubro'], ['BSE:ONGC', 'ONGC'], ['BSE:NTPC', 'NTPC'], ['BSE:TATASTEEL', 'Tata Steel']] },
        ],
        news: 'stock',
    },
    {
        id: 'de', name: 'Germany', short: 'DE', timeZone: 'Europe/Berlin', hours: { open: hm(9), close: hm(17, 30) }, feed: 'End of day',
        pulse: [
            { symbol: 'XETR:SAP', label: 'SAP' },
            { symbol: 'XETR:SIE', label: 'Siemens' },
            { symbol: 'XETR:ALV', label: 'Allianz' },
            { symbol: 'XETR:DTE', label: 'Deutsche Telekom' },
        ],
        groups: [
            { title: 'Industry', symbols: [['XETR:SIE', 'Siemens'], ['XETR:BAS', 'BASF'], ['XETR:BMW', 'BMW'], ['XETR:MBG', 'Mercedes-Benz'], ['XETR:VOW3', 'Volkswagen']] },
            { title: 'Finance', symbols: [['XETR:ALV', 'Allianz'], ['XETR:MUV2', 'Munich Re'], ['XETR:DBK', 'Deutsche Bank'], ['XETR:CBK', 'Commerzbank']] },
            { title: 'Technology', symbols: [['XETR:SAP', 'SAP'], ['XETR:IFX', 'Infineon'], ['XETR:DTE', 'Deutsche Telekom'], ['XETR:ADS', 'Adidas']] },
        ],
        news: 'stock',
    },
    {
        id: 'ca', name: 'Canada', short: 'CA', timeZone: 'America/Toronto', hours: { open: hm(9, 30), close: hm(16) }, feed: 'Delayed',
        pulse: [
            { symbol: 'TSX:RY', label: 'Royal Bank' },
            { symbol: 'TSX:SHOP', label: 'Shopify' },
            { symbol: 'TSX:ENB', label: 'Enbridge' },
            { symbol: 'TSX:TD', label: 'TD Bank' },
        ],
        groups: [
            { title: 'Banks', symbols: [['TSX:RY', 'Royal Bank'], ['TSX:TD', 'TD Bank'], ['TSX:BNS', 'Scotiabank'], ['TSX:BMO', 'Bank of Montreal']] },
            { title: 'Energy', symbols: [['TSX:ENB', 'Enbridge'], ['TSX:CNQ', 'Canadian Natural'], ['TSX:SU', 'Suncor']] },
            { title: 'Growth', symbols: [['TSX:SHOP', 'Shopify'], ['TSX:CNR', 'CN Rail'], ['TSX:CP', 'CPKC']] },
        ],
        news: 'stock',
    },
    {
        id: 'au', name: 'Australia', short: 'AU', timeZone: 'Australia/Sydney', hours: { open: hm(10), close: hm(16) }, feed: 'Delayed',
        pulse: [
            { symbol: 'ASX:CBA', label: 'CommBank' },
            { symbol: 'ASX:BHP', label: 'BHP' },
            { symbol: 'ASX:CSL', label: 'CSL' },
            { symbol: 'ASX:NAB', label: 'NAB' },
        ],
        groups: [
            { title: 'Banks', symbols: [['ASX:CBA', 'CommBank'], ['ASX:NAB', 'NAB'], ['ASX:WBC', 'Westpac'], ['ASX:ANZ', 'ANZ'], ['ASX:MQG', 'Macquarie']] },
            { title: 'Resources', symbols: [['ASX:BHP', 'BHP'], ['ASX:FMG', 'Fortescue'], ['ASX:RIO', 'Rio Tinto']] },
            { title: 'Consumer & health', symbols: [['ASX:CSL', 'CSL'], ['ASX:WES', 'Wesfarmers'], ['ASX:WOW', 'Woolworths']] },
        ],
        news: 'stock',
    },
    {
        id: 'sa', name: 'Saudi Arabia', short: 'SA', timeZone: 'Asia/Riyadh', hours: { open: hm(10), close: hm(15) }, tradingDays: [0, 1, 2, 3, 4], feed: 'Delayed', yahoo: true,
        pulse: [
            { symbol: 'TADAWUL:TASI', label: 'TASI' },
            { symbol: 'TADAWUL:2222', label: 'Aramco' },
            { symbol: 'TADAWUL:1120', label: 'Al Rajhi' },
            { symbol: 'TADAWUL:7010', label: 'STC' },
        ],
        groups: [
            { title: 'Banks', symbols: [['TADAWUL:1120', 'Al Rajhi Bank'], ['TADAWUL:1180', 'Saudi National Bank'], ['TADAWUL:1150', 'Alinma Bank'], ['TADAWUL:1010', 'Riyad Bank'], ['TADAWUL:1060', 'SAB']] },
            { title: 'Energy & materials', symbols: [['TADAWUL:2222', 'Saudi Aramco'], ['TADAWUL:2010', 'SABIC'], ['TADAWUL:2082', 'ACWA Power'], ['TADAWUL:1111', 'Tadawul Group']] },
            { title: 'Telecom & consumer', symbols: [['TADAWUL:7010', 'STC Group'], ['TADAWUL:7020', 'Mobily'], ['TADAWUL:7030', 'Zain KSA'], ['TADAWUL:2280', 'Almarai'], ['TADAWUL:4300', 'Dar Alarkan']] },
        ],
        news: 'stock',
    },
    {
        id: 'pl', name: 'Poland', short: 'PL', timeZone: 'Europe/Warsaw', hours: { open: hm(9), close: hm(17) }, feed: 'Delayed', yahoo: true,
        pulse: [
            { symbol: 'GPW:WIG20', label: 'WIG20' },
            { symbol: 'GPW:WIG', label: 'WIG' },
            { symbol: 'GPW:MWIG40', label: 'mWIG40' },
            { symbol: 'GPW:SWIG80', label: 'sWIG80' },
        ],
        groups: [
            { title: 'Banks & insurance', symbols: [['GPW:PKO', 'PKO Bank Polski'], ['GPW:PEO', 'Bank Pekao'], ['GPW:PZU', 'PZU'], ['GPW:MBK', 'mBank'], ['GPW:ALR', 'Alior Bank']] },
            { title: 'Energy & industry', symbols: [['GPW:PKN', 'Orlen'], ['GPW:KGH', 'KGHM'], ['GPW:PGE', 'PGE'], ['GPW:TPE', 'Tauron'], ['GPW:BDX', 'Budimex']] },
            { title: 'Consumer & tech', symbols: [['GPW:DNP', 'Dino Polska'], ['GPW:LPP', 'LPP'], ['GPW:ALE', 'Allegro'], ['GPW:CDR', 'CD Projekt'], ['GPW:ZAB', 'Żabka']] },
        ],
        news: 'stock',
    },
    {
        id: 'crypto', name: 'Crypto', short: 'Crypto', timeZone: 'UTC', hours: '24/7', feed: 'Live',
        pulse: [
            { symbol: 'BINANCE:BTCUSDT', label: 'Bitcoin', finnhub: 'BINANCE:BTCUSDT' },
            { symbol: 'BINANCE:ETHUSDT', label: 'Ethereum', finnhub: 'BINANCE:ETHUSDT' },
            { symbol: 'BINANCE:SOLUSDT', label: 'Solana', finnhub: 'BINANCE:SOLUSDT' },
            { symbol: 'BINANCE:BNBUSDT', label: 'BNB', finnhub: 'BINANCE:BNBUSDT' },
        ],
        groups: [
            { title: 'Majors', symbols: [['BINANCE:BTCUSDT', 'Bitcoin'], ['BINANCE:ETHUSDT', 'Ethereum'], ['BINANCE:SOLUSDT', 'Solana'], ['BINANCE:BNBUSDT', 'BNB'], ['BINANCE:XRPUSDT', 'XRP']] },
            { title: 'More', symbols: [['BINANCE:ADAUSDT', 'Cardano'], ['BINANCE:DOGEUSDT', 'Dogecoin'], ['BINANCE:AVAXUSDT', 'Avalanche'], ['BINANCE:LINKUSDT', 'Chainlink'], ['BINANCE:DOTUSDT', 'Polkadot']] },
        ],
        heatmap: 'crypto', news: 'crypto',
    },
    {
        id: 'fx', name: 'Forex', short: 'FX', timeZone: 'America/New_York', hours: '24/5', feed: 'Live',
        pulse: [
            { symbol: 'FX:EURUSD', label: 'EUR / USD' },
            { symbol: 'FX:GBPUSD', label: 'GBP / USD' },
            { symbol: 'FX:USDJPY', label: 'USD / JPY' },
            { symbol: 'FX:AUDUSD', label: 'AUD / USD' },
        ],
        groups: [
            { title: 'Majors', symbols: [['FX:EURUSD', 'EUR / USD'], ['FX:GBPUSD', 'GBP / USD'], ['FX:USDJPY', 'USD / JPY'], ['FX:USDCHF', 'USD / CHF']] },
            { title: 'Commodity FX', symbols: [['FX:AUDUSD', 'AUD / USD'], ['FX:USDCAD', 'USD / CAD'], ['FX:NZDUSD', 'NZD / USD']] },
        ],
        news: 'forex',
    },
];

export const DEFAULT_MARKET: MarketId = 'us';
export const MARKET_COOKIE = 'openstock-market';

export const getMarket = (id?: string | null) => MARKETS.find((m) => m.id === id) ?? MARKETS[0];

const COUNTRY_MARKET: Record<string, MarketId> = { IN: 'in', DE: 'de', CA: 'ca', AU: 'au', SA: 'sa', PL: 'pl' };
export const marketForCountry = (country?: string | null): MarketId => COUNTRY_MARKET[country ?? ''] ?? DEFAULT_MARKET;

// Finnhub free can price (and so alert on) US listings and Binance pairs only.
export const hasFinnhubQuotes = (symbol: string) => {
    const upper = symbol.toUpperCase();
    if (upper.startsWith('BINANCE:')) return true;
    return !upper.includes(':') && !isInternationalSymbol(upper);
};

// Company data (profile, metrics, company news) on Finnhub free: US listings only, not crypto pairs; elsewhere it answers 403
export const hasFinnhubCompanyData = (symbol: string) => !symbol.includes(':') && hasFinnhubQuotes(symbol);

// Is the market trading right now, in its own time zone? Holidays aren't modelled.
export function isMarketOpen(market: Market, date = new Date()) {
    if (market.hours === '24/7') return true;
    const parts = Object.fromEntries(
        new Intl.DateTimeFormat('en-US', { timeZone: market.timeZone, weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
            .formatToParts(date).map((p) => [p.type, p.value]),
    );
    const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday);
    const minutes = Number(parts.hour) * 60 + Number(parts.minute);
    if (market.hours === '24/5') {
        // FX: Sunday 17:00 to Friday 17:00, New York time
        if (day === 6) return false;
        if (day === 0) return minutes >= hm(17);
        if (day === 5) return minutes < hm(17);
        return true;
    }
    return (market.tradingDays ?? [1, 2, 3, 4, 5]).includes(day) && minutes >= market.hours.open && minutes < market.hours.close;
}
