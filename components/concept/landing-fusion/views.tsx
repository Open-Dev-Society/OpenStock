import { Accent, Heading, Lede } from "@/components/concept/fusion-kit/primitives";
import Pair from "@/components/concept/fusion-kit/Pair";
import { CandleSvg, LineSvg, candles } from "@/components/concept/fusion-kit/charts";

const MARKETS = [
  { name: "United States", note: "Stocks and ETFs" },
  { name: "India", note: "Stocks" },
  { name: "Germany", note: "Stocks" },
  { name: "Canada", note: "Stocks" },
  { name: "Australia", note: "Stocks" },
  { name: "Saudi Arabia", note: "Stocks" },
  { name: "Poland", note: "Stocks" },
  { name: "Crypto", note: "Around the clock" },
  { name: "Forex", note: "Currency pairs" },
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
    <div className="po-mat">
      <div className="po-card p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="ok-ui-title">AAPL</p>
            <p className="ok-meta">Apple Inc. · NASDAQ</p>
          </div>
          <span className="ok-pill">★ Starred</span>
        </div>
        <p className="po-num mt-3 font-[family-name:var(--font-text)] text-[28px] font-[450] leading-[34px] text-black">
          $189.20 <span className="text-[14px] leading-[22px] text-[var(--accent)]">+1.4% today</span>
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
            <div key={k} className="rounded-[var(--r-tab)] bg-[var(--panel-fill)] px-3 py-2">
              <dt className="ok-axis">{k}</dt>
              <dd className="po-num ok-ui">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="ok-axis mt-3">Illustrative prices</p>
      </div>
    </div>
  );
}

function Palette() {
  return (
    <div className="rounded-[var(--r-card)] bg-[#0d1117] p-3 text-white">
      <ul className="flex gap-1 overflow-hidden" aria-label="Open tabs">
        {["NVDA", "RELIANCE", "SAP", "SHOP"].map((t, i) => (
          <li
            key={t}
            className={`flex h-8 shrink-0 items-center gap-1.5 rounded-[var(--r-tab)] px-3 font-[family-name:var(--font-text)] text-[13px] leading-[16px] ${i === 3 ? "bg-white text-black" : "bg-white/10 text-white/70"}`}
          >
            <span className="h-[6px] w-[6px] rounded-full" style={{ background: i === 3 ? "#2563eb" : "#92b1f5" }} aria-hidden="true" />
            {t}
          </li>
        ))}
      </ul>
      <div className="mt-3 rounded-[var(--r-track)] bg-white p-2 text-black">
        <div className="flex items-center gap-3 px-2 py-2">
          <span className="ok-chip rounded-[7.2px] bg-[var(--tab-track)] px-2 py-1.5">⌘K</span>
          <p className="ok-typing text-[var(--muted)]">search 9 markets</p>
        </div>
        <p className="ok-axis px-2 pb-1">Recent</p>
        <ul aria-label="Recent results across markets">
          {RESULTS.map((r, i) => (
            <li key={r.sym} className={`flex items-center justify-between gap-3 rounded-[var(--r-tab)] px-2 py-1.5 ${i === 0 ? "bg-[var(--tint-1)]" : ""}`}>
              <div className="min-w-0">
                <p className="ok-ui truncate">
                  <span className="font-[450]">{r.sym}</span> <span className="text-[var(--muted)]">{r.name}</span>
                </p>
                <p className="ok-meta truncate">{r.where}</p>
              </div>
              <span className="po-num ok-ui shrink-0">{r.price}</span>
            </li>
          ))}
        </ul>
        <p className="ok-axis px-2 pb-1 pt-2">Enter opens as a tab · prices illustrative</p>
      </div>
      <div className="mt-3 rounded-[var(--r-track)] bg-white/5 p-2">
        <CandleSvg data={candles(9, 40, 0.3)} width={480} height={64} bands={false} label="Illustrative candles for the open tab" />
      </div>
    </div>
  );
}

export default function Views() {
  return (
    <section className="ok-section bg-[var(--bg)]" aria-labelledby="views-h">
      <div className="ok-wrap">
        <Heading id="views-h">
          Two views, <Accent>nine markets</Accent>
        </Heading>
        <Lede className="mt-4 max-w-[680px]">Simple view for anyone checking a price. Terminal view for people who never leave the keyboard. Both search every market.</Lede>

        <Pair
          className="mt-8"
          split={[560, 639]}
          lean="back"
          fill="left"
          tone={{ side: "left", corner: "bl" }}
          left={
            <div className="flex h-full flex-col">
              <h3 className="ok-title">Simple view</h3>
              <p className="ok-body mt-4 max-w-[420px]">
                For everyone. A clean quote, a chart and the news that matters, with nothing to set up. Star a stock and it joins your watchlist. Works on
                phones from 320px.
              </p>
              <div className="mt-6">
                <SimpleQuote />
              </div>
            </div>
          }
          right={
            <div className="relative flex h-full flex-col">
              <h3 className="ok-title">Terminal view</h3>
              <p className="ok-body mt-4 max-w-[460px]">
                Keyboard-first. Press Cmd-K, type a name, and the stock opens as a tab beside the others, from any of the nine markets.
              </p>
              <div className="mt-6 lg:mt-auto lg:pt-6">
                <Palette />
              </div>
            </div>
          }
        />

        <ul className="mt-6 grid grid-cols-3 border-l-2 border-t-2 border-black lg:grid-cols-9" aria-label="The nine markets">
          {MARKETS.map((m, i) => (
            <li key={m.name} className={`flex min-h-[96px] flex-col justify-between gap-2 border-b-2 border-r-2 border-black p-3 sm:p-4 ${i >= 7 ? "bg-[var(--panel-fill)]" : "bg-white"}`}>
              <span className="ok-chip text-[var(--muted)]">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3 className="font-[family-name:var(--font-display)] text-[22px] leading-[22px] text-black sm:text-[24px] sm:leading-[24px]">{m.name}</h3>
                <p className="ok-meta mt-1 hidden sm:block">{m.note}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
