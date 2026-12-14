import { Accent, Heading, Kicker, Lede, Num, Serial } from "@/components/concept/fusion-kit/primitives";
import Pair from "@/components/concept/fusion-kit/Pair";
import { CandleSvg, LineSvg, candles } from "@/components/concept/fusion-kit/charts";

// The listing board: each market, where it trades and how fresh its charts are (MARKET_SUPPORT.md, free plans).
const MARKETS = [
  { name: "United States", where: "NYSE · Nasdaq · AMEX", feed: "Live" },
  { name: "Crypto", where: "Binance pairs", feed: "Live" },
  { name: "Forex", where: "Currency pairs", feed: "Live" },
  { name: "Canada", where: "TSX", feed: "Delayed" },
  { name: "Australia", where: "ASX", feed: "Delayed" },
  { name: "Saudi Arabia", where: "Tadawul", feed: "Delayed" },
  { name: "India", where: "BSE", feed: "End of day" },
  { name: "Germany", where: "Xetra", feed: "End of day" },
  { name: "Poland", where: "GPW Warsaw", feed: "End of day" },
];

// illustrative prices; one result per market type
const RESULTS = [
  { sym: "SHOP", name: "Shopify Inc", where: "Canada · TSX", price: "C$158.20" },
  { sym: "BHP", name: "BHP Group", where: "Australia · ASX", price: "A$43.10" },
  { sym: "2222", name: "Saudi Aramco", where: "Saudi Arabia · Tadawul", price: "SAR 27.40" },
  { sym: "PKO", name: "PKO Bank Polski", where: "Poland · GPW", price: "zł 68.90" },
  { sym: "EUR/USD", name: "Euro / US Dollar", where: "Forex", price: "1.0842" },
];

const LINE = [100, 101, 100.4, 102, 101.6, 103.2, 102.8, 104.1, 103.5, 105.2, 104.8, 106.3, 107.1, 106.4, 108.2];

function SimpleQuote() {
  return (
    <div className="po-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="ok-ui-title">AAPL</p>
          <p className="ok-meta">Apple Inc. · Nasdaq</p>
        </div>
        <span className="ok-pill ok-pill-rose">★ In your list</span>
      </div>
      <p className="mt-3 flex items-baseline gap-3">
        <Num className="text-[30px] leading-[36px] text-[var(--ink)]">$189.20</Num>
        <Num move="up" className="text-[14px]">▲ +1.4% today</Num>
      </p>
      <ul className="ok-track mt-3 w-fit" aria-label="Range">
        {["1D", "1W", "1M", "1Y"].map((r, i) => (
          <li key={r} className="ok-tab !h-8" data-active={i === 2}>
            {r}
          </li>
        ))}
      </ul>
      <div className="mt-3">
        <LineSvg data={LINE} width={420} height={110} label="Illustrative one-month price line" />
      </div>
      <dl className="mt-3 grid grid-cols-3 gap-2">
        {[
          ["Open", "$186.90"],
          ["High", "$190.10"],
          ["Low", "$186.40"],
        ].map(([k, v]) => (
          <div key={k} className="rounded-[var(--r-tab)] bg-[var(--surface-2)] px-3 py-2">
            <dt className="ok-axis">{k}</dt>
            <dd className="ok-num ok-ui">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="ok-axis mt-3">Illustrative prices</p>
    </div>
  );
}

function Palette() {
  return (
    <div className="ok-on-dark rounded-[var(--r-card)] bg-[var(--dark)] p-3 text-[var(--dark-ink)] shadow-[var(--shadow-md)]">
      <ul className="flex gap-1 overflow-hidden" aria-label="Open tabs">
        {["NVDA", "RELIANCE", "SAP", "SHOP"].map((t, i) => (
          <li
            key={t}
            className={`flex h-8 shrink-0 items-center gap-1.5 rounded-[var(--r-tab)] px-3 font-[family-name:var(--font-mono)] text-[12px] leading-[16px] ${i === 3 ? "bg-[var(--surface)] text-[var(--ink)]" : "bg-[var(--dark-card)] text-[var(--dark-muted)]"}`}
          >
            <span className={`h-[6px] w-[6px] rounded-full ${i === 3 ? "bg-[var(--accent)]" : "bg-[var(--tint-5)]"}`} aria-hidden="true" />
            {t}
          </li>
        ))}
      </ul>
      <div className="mt-3 rounded-[var(--r-track)] bg-[var(--surface)] p-2 text-[var(--ink)]">
        <div className="flex items-center gap-3 px-2 py-2">
          <span className="ok-chip rounded-[6px] bg-[var(--surface-2)] px-1.5 py-1 !text-[var(--muted)]">⌘K</span>
          <p className="ok-typing text-[var(--subtle)]">search 9 markets</p>
        </div>
        <p className="ok-axis px-2 pb-1">Recent</p>
        <ul aria-label="Recent results across markets">
          {RESULTS.map((r, i) => (
            <li key={r.sym} className={`flex items-center justify-between gap-3 rounded-[var(--r-tab)] px-2 py-1.5 ${i === 0 ? "bg-[var(--tint-1)] shadow-[inset_2px_0_0_var(--accent)]" : ""}`}>
              <div className="min-w-0">
                <p className="ok-ui truncate">
                  <span className="font-semibold">{r.sym}</span> <span className="text-[var(--muted)]">{r.name}</span>
                </p>
                <p className="ok-meta truncate">{r.where}</p>
              </div>
              <Num className="ok-ui shrink-0">{r.price}</Num>
            </li>
          ))}
        </ul>
        <p className="ok-axis px-2 pb-1 pt-2">Enter opens as a tab · prices illustrative</p>
      </div>
      <div className="mt-3 rounded-[var(--r-track)] bg-[var(--surface)] px-2 py-1">
        <CandleSvg data={candles(9, 40, 0.3)} width={480} height={64} bands={false} label="Illustrative candles for the open tab" />
      </div>
    </div>
  );
}

export default function Views() {
  return (
    <section className="ok-section" aria-labelledby="views-h">
      <div className="ok-wrap">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-end">
          <div>
            <Kicker>01 · The app</Kicker>
            <Heading id="views-h" className="mt-4">
              Two views, <Accent>nine markets.</Accent>
            </Heading>
          </div>
          <Lede className="max-w-[34rem] lg:justify-self-end">
            Simple view for anyone checking a price. Terminal view for people who never leave the keyboard. Both search every market.
          </Lede>
        </div>

        <Pair
          className="mt-10"
          split={[560, 639]}
          fill="left"
          tone={{ side: "left", corner: "bl" }}
          left={
            <div className="flex h-full flex-col">
              <h3 className="ok-title">Simple view</h3>
              <p className="ok-body mt-3 max-w-[420px]">
                For everyone. A clean quote, a chart and the news that matters, with nothing to set up. Star a stock and it joins your watchlist. Works on
                phones from 320px.
              </p>
              <div className="mt-6 lg:mt-auto lg:pt-6">
                <SimpleQuote />
              </div>
            </div>
          }
          right={
            <div className="flex h-full flex-col">
              <h3 className="ok-title">Terminal view</h3>
              <p className="ok-body mt-3 max-w-[460px]">
                Keyboard-first. Press Cmd-K, type a name, and the stock opens as a tab beside the others, from any of the nine markets.
              </p>
              <div className="mt-6 lg:mt-auto lg:pt-6">
                <Palette />
              </div>
            </div>
          }
        />

        {/* the listing board */}
        <div className="ok-panel mt-6 !p-[5px]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line-strong)] px-5 py-3">
            <p className="ok-chip">Listing board · the nine markets</p>
            <Serial>Charts on the free plans</Serial>
          </div>
          <ul className="grid sm:grid-cols-3" aria-label="The nine markets">
            {MARKETS.map((m, i) => (
              <li
                key={m.name}
                className={`flex items-center gap-4 px-5 py-4 ${i > 0 ? "border-t border-[var(--line)]" : ""} ${i < 3 ? "sm:border-t-0" : ""} ${i % 3 ? "sm:border-l" : ""}`}
              >
                <span className="ok-num w-6 shrink-0 text-[12px] text-[var(--subtle)]">{String(i + 1).padStart(2, "0")}</span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-[family-name:var(--font-display)] text-[17px] font-semibold leading-[22px] tracking-[-0.01em] text-[var(--ink)] [font-variation-settings:'wdth'_108]">{m.name}</h3>
                  <p className="ok-meta truncate">{m.where}</p>
                </div>
                <span className={`ok-axis shrink-0 ${m.feed === "Live" ? "!text-[var(--accent)]" : ""}`}>{m.feed}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
