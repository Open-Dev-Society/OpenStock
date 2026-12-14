// Shared bits of the app concept: where things live, and TradingView embed configs for the light page.

export const BASE = "/concept/app";
export const paths = {
  dashboard: BASE,
  watchlist: `${BASE}/watchlist`,
  profile: `${BASE}/profile`,
  // The trader-focused stock page (redesign/stock-trader) is the stock view for the whole redesign
  stock: (symbol: string) => `/concept/s/${encodeURIComponent(symbol)}`,
  list: (id: string) => `${BASE}/watchlist?list=${id}`,
};

export const TV = "https://s3.tradingview.com/external-embedding/embed-widget-";

export const amount = (v: number) => v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: Math.abs(v) < 1 ? 4 : 2 });

export const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

// The app's widget configs are dark; the concept is light. Only the theme changes, and the widget's own background
// goes transparent so the card's surface shows through. Symbols, locale and every other setting stay as the app sends them.
export function tvSkin<T extends Record<string, unknown>>(config: T): T {
  const out: Record<string, unknown> = { ...config, isTransparent: true };
  if ("colorTheme" in out) out.colorTheme = "light";
  if ("theme" in out) out.theme = "light";
  delete out.backgroundColor;
  delete out.gridColor;
  return out as T;
}

// Words the real pages never needed. Kept here so the concept doesn't touch messages/*.json; the real feature
// would move them there. Missing translations fall back to English.
const EN = {
  menu: "Menu",
  closeMenu: "Close menu",
  sponsors: "Sponsors",
  greeting: "Good to see you, {name}",
  marketsLabel: "Markets",
  openNow: "open now",
  yourWatchlist: "Your watchlist",
  yourAlerts: "Your alerts",
  yourNews: "Your news",
  yourLists: "Your lists",
  viewAll: "View all",
  manage: "Manage",
  more: "+{count} more on your watchlist",
  gainers: "Gainers",
  losers: "Losers",
  noMovers: "No moves to rank right now.",
  lists: "Lists",
  newList: "New list",
  stocks: "{count, plural, one {# stock} other {# stocks}}",
  alertsShort: "{count} active",
  signedInAs: "Signed in as",
  stockPage: "Open {symbol}",
};
const WORDS: Record<string, Partial<typeof EN>> = {
  en: EN,
  pl: { menu: "Menu", closeMenu: "Zamknij menu", sponsors: "Sponsorzy", signedInAs: "Zalogowano jako" },
  ar: { menu: "القائمة", closeMenu: "إغلاق القائمة", sponsors: "الرعاة", signedInAs: "مسجّل الدخول باسم" },
};

export type Words = typeof EN;
export const words = (locale: string): Words => ({ ...EN, ...WORDS[locale] });
/** Fills {name} / {count} slots in a concept word; `{count, plural, one {…} other {…}}` picks by count. */
export const fill = (s: string, v: Record<string, string | number>) =>
  s
    .replace(/\{(\w+), plural, one \{([^}]*)\} other \{([^}]*)\}\}/g, (_, k, one, other) => (v[k] === 1 ? one : other).replace("#", String(v[k])))
    .replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ""));
