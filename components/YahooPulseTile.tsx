import Link from 'next/link';
import { LineChart } from 'lucide-react';
import ChangePill from '@/components/ChangePill';
import { yahooAppSymbol, type YahooDailyQuote } from '@/lib/yahoo';

const formatAmount = (value: number) =>
    value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

type PulseTileLabels = { vsPrevClose: (change: string) => string; unavailable: string };

const ENGLISH: PulseTileLabels = { vsPrevClose: (change) => `${change} vs prev close`, unavailable: 'Quote unavailable' };

// Pulse tile priced from Yahoo daily quotes. Used for Tadawul, whose TradingView quote widgets are blocked in free embeds,
// and Warsaw, whose embeds are end of day only.
export default function YahooPulseTile({ tvSymbol, label, quote, labels = ENGLISH }: { tvSymbol: string; label: string; quote: YahooDailyQuote | null; labels?: PulseTileLabels }) {
    const appSymbol = yahooAppSymbol(tvSymbol);
    const body = (
        <>
            <div className="bento-head">
                <span className="bento-ico"><LineChart /></span>
                <span className="truncate">{label}</span>
                <span className="mono ms-auto text-xs text-faint">{tvSymbol.split(':').pop()}</span>
            </div>
            <p className="bento-value self-start num text-[length:clamp(20px,15cqi,28px)]">
                {/* Indices are in points, not a currency */}
                {quote ? <>{appSymbol && <small>{quote.currency}&nbsp;</small>}{formatAmount(quote.price)}</> : '—'}
            </p>
            <div className="bento-foot">
                {quote ? (
                    <>
                        <ChangePill value={quote.changePercent} />
                        {/* a narrow tile keeps the figure and drops the words */}
                        <span className="truncate tabular-nums @max-[230px]:hidden">{labels.vsPrevClose(`${quote.change > 0 ? '+' : ''}${formatAmount(quote.change)}`)}</span>
                        <span className="num truncate text-[12px] @min-[230px]:hidden">{`${quote.change > 0 ? '+' : ''}${formatAmount(quote.change)}`}</span>
                    </>
                ) : (
                    <span>{labels.unavailable}</span>
                )}
            </div>
        </>
    );
    // Indices (TASI, WIG20, ...) have no stock page
    if (!appSymbol) return <div className="bento-tile @container">{body}</div>;
    return <Link href={`/stocks/${appSymbol}`} className="bento-tile @container transition-colors hover:bg-hover/60">{body}</Link>;
}
