// What the guide index and a guide share: the two-tone title, the cell that links to a guide and the closing block.

import Link from "next/link";
import { Button } from "@/components/site/controls";
import { Mark } from "@/components/site/frame";
import { LINKS } from "@/components/site/links";
import { Reveal } from "@/components/site/reveal";
import { GUIDES, type Guide } from "@/lib/seo/comparisons";
import { findTicker, tickerPath } from "@/lib/seo/tickers";
import { CellLink } from "./cells";

const EXAMPLES = ["AAPL", "MSFT", "NVDA", "AMZN", "JPM", "XOM"].flatMap((symbol) => findTicker(symbol) ?? []);

// The last words of each title, set in the accent. A guide that isn't here gets a plain title.
const ACCENTS: Record<string, string> = {
  "free-tradingview-alternative": "(open source)",
  "self-hosted-stock-tracker": "stock tracker",
  "free-stock-watchlist": "with email alerts",
  "open-source-bloomberg-alternative": "Bloomberg-style terminal",
  "stock-market-app-for-students": "for students",
  "track-nse-stocks": "free",
};

export function GuideTitle({ guide }: { guide: Guide }) {
  const accent = ACCENTS[guide.slug];
  if (!accent || !guide.title.endsWith(accent)) return guide.title;
  return <>{guide.title.slice(0, -accent.length)}<span className="os-accent">{accent}</span></>;
}

/** A guide's cell, numbered as in the index. */
export function GuideCell({ guide, children }: { guide: Guide; children?: React.ReactNode }) {
  return (
    <CellLink href={`/compare/${guide.slug}`}>
      <span className="os-mono text-[var(--muted)]">
        <span className="text-[var(--accent)]">{String(GUIDES.indexOf(guide) + 1).padStart(2, "0")}</span> · {guide.kicker}
      </span>
      {children}
    </CellLink>
  );
}

/** The last block: sign up on one side, a few companies to look up on the other. */
export function GuideClosing() {
  return (
    <div className="os-container os-rule-t os-rule-b mb-[var(--space-section-phone)] grid min-[996px]:grid-cols-2">
      <Mark className="-left-1.5 -top-[7px]" />
      <Mark className="-right-1.5 -top-[7px]" />
      <Mark className="-bottom-[7px] -left-1.5" />
      <Mark className="-bottom-[7px] -right-1.5" />
      <div className="flex flex-col items-start gap-6 px-[var(--cell)] py-8 min-[996px]:py-10">
        <Reveal as="p" className="os-read">
          <b>Use OpenStock free.</b> A free account opens the charts, the filings of large US companies and a watchlist. OpenStock is not a broker and this is not investment advice.
        </Reveal>
        <Button href={LINKS.signUp}>Create a free account</Button>
      </div>
      <div className="flex flex-col gap-6 border-[var(--line)] px-[var(--cell)] py-8 max-[995px]:border-t min-[996px]:border-l min-[996px]:py-10">
        <h2 className="os-h4">Look up a company</h2>
        <ul className="flex flex-wrap gap-2">
          {EXAMPLES.map((ticker) => (
            <li key={ticker.symbol}>
              <Link
                href={tickerPath(ticker.symbol)}
                className="os-chip !min-h-11 transition-[background-color,scale] duration-[var(--dur-short)] hover:bg-[var(--tint-strong)] active:scale-95 motion-reduce:transition-none"
              >
                <span className="text-[var(--accent)]">{ticker.symbol}</span> {ticker.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
