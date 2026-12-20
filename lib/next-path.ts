// Where to go after signing in: /sign-in?next=/stocks/AAPL. Anyone can write that link, so this is an allow-list of
// this app's own pages, not a filter for bad ones: a scheme, "//", a backslash, a control character or an encoded form
// of any of them matches nothing here. Run it on the server, on every value that came from a URL.

const PAGE = /^\/(?:dashboard(?:\?market=[a-z]{1,12})?|watchlist(?:\?list=[A-Za-z0-9]{1,32})?|profile)$/;
// One segment holding a symbol: BRK.B, BINANCE:BTCUSDT, M&M.NS. Links write ":" and "&" encoded, and nothing else is.
const STOCK = /^\/stocks\/([A-Za-z0-9](?:[A-Za-z0-9.:&_-]|%3A|%26){0,40})$/i;
// What a page may print: a plain ticker, so a link can't put its own words in our heading
const TICKER = /^[A-Z0-9&]{1,10}(?:[.-][A-Z0-9]{1,4})?$/;

const stockIn = (value: string) => STOCK.exec(value)?.[1].replace(/%3A/gi, ':').replace(/%26/g, '&');

/** The path if it's one of the app's pages, else null. */
export function safeNext(value: unknown): string | null {
    if (typeof value !== 'string') return null;
    if (PAGE.test(value)) return value;
    const symbol = stockIn(value);
    return symbol ? `/stocks/${encodeURIComponent(symbol)}` : null;
}

/** The ticker a next path opens, for "Sign in to open AAPL". */
export function nextTicker(next: string | null): string | null {
    const symbol = next && stockIn(next)?.toUpperCase();
    return symbol && TICKER.test(symbol) ? symbol : null;
}

/** /sign-in or /sign-up, carrying next when it's safe. */
export function withNext(page: '/sign-in' | '/sign-up', next: unknown): string {
    const path = safeNext(next);
    return path ? `${page}?next=${encodeURIComponent(path).replaceAll('%2F', '/')}` : page;
}

/** Middleware tells the (root) layout which page was asked for: a layout can't see its own URL. */
export const NEXT_HEADER = 'x-openstock-next';
