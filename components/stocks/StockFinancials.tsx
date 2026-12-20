'use client';

import { useEffect, useState } from "react";
import TradingViewWidget from "@/components/TradingViewWidget";

const HEIGHT = 940; // on phones .fin-tv sets the cards' height

// Every figure at once where there's room; on phones that list cuts its labels, so one section at a time, swiped.
// TradingView's own "adaptive" changes over too early, at tablet width, and leaves half the box empty.
export default function StockFinancials({ config }: { config: Record<string, unknown> }) {
    const [displayMode, setDisplayMode] = useState<'regular' | 'compact' | null>(null);
    useEffect(() => setDisplayMode(window.innerWidth < 640 ? 'compact' : 'regular'), []);
    if (!displayMode) return <div className="tv-frame" style={{ height: HEIGHT }}><div className="skeleton m-4 h-[calc(100%-32px)]" /></div>;
    return <TradingViewWidget scriptUrl="https://s3.tradingview.com/external-embedding/embed-widget-financials.js" config={{ ...config, displayMode }} height={HEIGHT} />;
}
