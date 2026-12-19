// The twelve companies the landing page shows, in the order they were listed. Names and dates only, never a price:
// public pages may not show our quote providers' figures (__tests__/public-seo.test.ts).

export type Company = {
  readonly symbol: string;
  readonly name: string;
  readonly kind: string;
  /** The year its shares were first sold to the public. */
  readonly listed: number;
  readonly exchange: "NYSE" | "Nasdaq";
};

export const COMPANIES: ReadonlyArray<Company> = [
  { symbol: "KO", name: "Coca-Cola", kind: "Drinks", listed: 1919, exchange: "NYSE" },
  { symbol: "DIS", name: "Disney", kind: "Films and parks", listed: 1957, exchange: "NYSE" },
  { symbol: "WMT", name: "Walmart", kind: "Shops", listed: 1970, exchange: "Nasdaq" },
  { symbol: "INTC", name: "Intel", kind: "Chips", listed: 1971, exchange: "Nasdaq" },
  { symbol: "AAPL", name: "Apple", kind: "Devices", listed: 1980, exchange: "Nasdaq" },
  { symbol: "MSFT", name: "Microsoft", kind: "Software", listed: 1986, exchange: "Nasdaq" },
  { symbol: "AMZN", name: "Amazon", kind: "Online shop", listed: 1997, exchange: "Nasdaq" },
  { symbol: "NVDA", name: "Nvidia", kind: "Chips", listed: 1999, exchange: "Nasdaq" },
  { symbol: "NFLX", name: "Netflix", kind: "Films and series", listed: 2002, exchange: "Nasdaq" },
  { symbol: "GOOGL", name: "Alphabet", kind: "Search", listed: 2004, exchange: "Nasdaq" },
  { symbol: "TSLA", name: "Tesla", kind: "Cars", listed: 2010, exchange: "Nasdaq" },
  { symbol: "META", name: "Meta", kind: "Social networks", listed: 2012, exchange: "Nasdaq" },
];

export const companyOf = (symbol: string) => COMPANIES.find((each) => each.symbol === symbol);
export const stockPage = (symbol: string) => `/s/${encodeURIComponent(symbol)}`;
export const tvSymbol = ({ exchange, symbol }: Company) => `${exchange.toUpperCase()}:${symbol}`;
