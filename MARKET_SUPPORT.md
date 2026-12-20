# Market support

What OpenStock can show depends on free data sources: TradingView embeds and Finnhub, plus Yahoo Finance for Saudi Arabia and Poland. This table was tested on the free plans (September 2026; Saudi Arabia and Poland in November 2026). Paid Finnhub or TradingView plans unlock more.

| Market | Charts and widgets (TradingView embeds) | Our quotes, watchlist prices, alerts (Finnhub free) |
|---|---|---|
| 🇺🇸 United States (NYSE, Nasdaq, AMEX) | Live or delayed, as the chart's label says | Yes |
| Crypto (Binance pairs, e.g. `BINANCE:BTCUSDT`) | Live or delayed, as the chart's label says | Yes |
| Forex (e.g. `FX:EURUSD`) | Live or delayed, as the chart's label says | No |
| 🇨🇦 Canada (TSX) | Delayed | No |
| 🇦🇺 Australia (ASX) | Delayed | No |
| 🇸🇦 Saudi Arabia (Tadawul, `.SR`) | Blocked in embeds; quotes come from Yahoo Finance (delayed) | No (Yahoo prices the dashboard, stock header and watchlist) |
| 🇵🇱 Poland (GPW Warsaw, `.WA`; WIG20, WIG, mWIG40, sWIG80) | End of day, charts included; quotes come from Yahoo Finance (delayed) | No (Yahoo prices the dashboard, stock header and watchlist) |
| 🇮🇳 India, through BSE (`.BO`; `.NS` symbols are charted on BSE) | End of day | No |
| 🇩🇪 Germany (Xetra) | End of day | No |
| India NSE (charted on BSE instead) | Blocked in embeds | No |
| London, Tokyo, Hong Kong, Korea, Taiwan, Singapore, New Zealand, Thailand, Malaysia, Istanbul, TSX Venture, Mexico, Johannesburg | Candle chart blocked; financials, technicals and profile work | No |
| Index tickers such as NIFTY, FTSE 100, DAX, Nikkei 225, Hang Seng | Blocked in embeds | No |

## What that means in the app

- **Dashboard:** pick a market (US, India, Germany, Canada, Australia, Saudi Arabia, Poland, Crypto, Forex). US and crypto tiles use our own cached quotes; Saudi and Polish tiles, movers and quotes use delayed Yahoo Finance quotes, because TradingView blocks Tadawul in embeds and has Warsaw only end of day; the others use TradingView quote tiles.
- **Stock pages:** symbols Finnhub can price get the full header (price, day range, market cap), refreshed hourly on the community site and about every 15 seconds in realtime mode. Saudi and Polish symbols get a delayed Yahoo Finance price. Others get TradingView's quote panel. US stocks go to TradingView's widgets with their real exchange (NASDAQ, NYSE, AMEX and so on), so the Technicals gauge shows a reading for them.
- **Alerts:** an OpenStock Cloud feature (or self-hosted in realtime mode). US stocks and crypto only, because the alert checker needs a quote source it can call every five minutes. Moving-average alerts (SMA 20, 50, 100 or 200 days) work out the average from free Yahoo Finance daily closes.
- **Search:** Finnhub search returns listings worldwide. On exchanges whose chart is blocked, the stock page links to the chart on TradingView instead (the list is `CHART_BLOCKED_EXCHANGES` in `lib/utils.ts`, each confirmed with two tickers).

## Adding a market

Add an entry to `lib/markets.ts` with symbols from an exchange that renders in TradingView embeds (open one symbol in a quote widget first). To price and alert on more exchanges, you need a data plan that covers them.
