// Shared bits of the app concept: where things live, and TradingView embeds re-skinned for the fusion page.

export const BASE = "/concept/app";
export const paths = {
  dashboard: `${BASE}/dashboard`,
  watchlist: `${BASE}/watchlist`,
  profile: `${BASE}/profile`,
  stock: (symbol: string) => `${BASE}/stocks/${encodeURIComponent(symbol)}`,
  list: (id: string) => `${BASE}/watchlist?list=${id}`,
};

export const TV = "https://s3.tradingview.com/external-embedding/embed-widget-";

export const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

const COBALT = "#2563eb";

// The app's widget configs are dark; the concept pages are white (Simple) or the black terminal card.
// Only colours change: symbols, locale and every other setting stay as the real page sends them.
export function tvSkin<T extends Record<string, unknown>>(config: T, dark = false): T {
  const out: Record<string, unknown> = { ...config };
  if ("colorTheme" in out) out.colorTheme = dark ? "dark" : "light";
  if ("theme" in out) out.theme = dark ? "dark" : "light";
  if ("backgroundColor" in out) out.backgroundColor = dark ? "#0b0b0c" : "#ffffff";
  if ("gridColor" in out) out.gridColor = dark ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.06)";
  if ("plotLineColorGrowing" in out) {
    Object.assign(out, {
      plotLineColorGrowing: COBALT,
      plotLineColorFalling: COBALT,
      scaleFontColor: dark ? "#9aa1ad" : "#6a7282",
      belowLineFillColorGrowing: "rgba(37, 99, 235, 0.14)",
      belowLineFillColorFalling: "rgba(37, 99, 235, 0.14)",
      belowLineFillColorGrowingBottom: "rgba(37, 99, 235, 0)",
      belowLineFillColorFallingBottom: "rgba(37, 99, 235, 0)",
      symbolActiveColor: "rgba(37, 99, 235, 0.1)",
    });
  }
  return out as T;
}

// Words the real pages never needed (the view toggle and the terminal). Kept here so the concept
// doesn't touch messages/*.json; the real feature would move them there.
const WORDS = {
  en: {
    view: "View",
    simple: "Simple",
    terminal: "Terminal",
    openTabs: "Open tabs",
    menu: "Menu",
    closeMenu: "Close menu",
    account: "Account",
    resources: "Resources",
    sponsors: "Sponsors",
    command: "Ticker or function: AAPL, HEAT, NEWS",
    commandLabel: "Command line",
    noMatch: "No match for “{q}”",
    go: "GO",
    functions: "Functions",
    clocks: "Market clocks",
    open: "open",
    closed: "closed",
    hint: "⌘K search · / command line · ↵ go · esc clear",
    chart: "Chart",
    pulse: "Pulse",
    watchlist: "Watchlist",
    watchlistEmpty: "Star a stock to see it here.",
    terminalNote: "Same feeds as the simple view: our quotes, Yahoo and TradingView.",
    signedInAs: "Signed in as",
  },
  pl: {
    view: "Widok",
    simple: "Prosty",
    terminal: "Terminal",
    openTabs: "Otwarte karty",
    menu: "Menu",
    closeMenu: "Zamknij menu",
    account: "Konto",
    resources: "Zasoby",
    sponsors: "Sponsorzy",
    command: "Ticker lub funkcja: AAPL, HEAT, NEWS",
    commandLabel: "Wiersz poleceń",
    noMatch: "Brak wyników dla „{q}”",
    go: "IDŹ",
    functions: "Funkcje",
    clocks: "Zegary giełd",
    open: "otwarta",
    closed: "zamknięta",
    hint: "⌘K szukaj · / wiersz poleceń · ↵ idź · esc wyczyść",
    chart: "Wykres",
    pulse: "Puls",
    watchlist: "Obserwowane",
    watchlistEmpty: "Oznacz spółkę gwiazdką, aby ją tu zobaczyć.",
    terminalNote: "Te same źródła co widok prosty: nasze notowania, Yahoo i TradingView.",
    signedInAs: "Zalogowano jako",
  },
  ar: {
    view: "العرض",
    simple: "بسيط",
    terminal: "الطرفية",
    openTabs: "علامات التبويب المفتوحة",
    menu: "القائمة",
    closeMenu: "إغلاق القائمة",
    account: "الحساب",
    resources: "موارد",
    sponsors: "الرعاة",
    command: "رمز أو أمر: AAPL، HEAT، NEWS",
    commandLabel: "سطر الأوامر",
    noMatch: "لا نتائج لـ «{q}»",
    go: "اذهب",
    functions: "الوظائف",
    clocks: "ساعات الأسواق",
    open: "مفتوح",
    closed: "مغلق",
    hint: "⌘K بحث · / سطر الأوامر · ↵ اذهب · esc مسح",
    chart: "الرسم البياني",
    pulse: "النبض",
    watchlist: "قائمة المتابعة",
    watchlistEmpty: "ضع نجمة على سهم ليظهر هنا.",
    terminalNote: "نفس مصادر العرض البسيط: أسعارنا وYahoo وTradingView.",
    signedInAs: "مسجّل الدخول باسم",
  },
} as const;

export type Words = Record<keyof (typeof WORDS)["en"], string>;
export const words = (locale: string): Words => WORDS[(locale in WORDS ? locale : "en") as keyof typeof WORDS];

export const VIEW_COOKIE = "openstock-concept-view";
