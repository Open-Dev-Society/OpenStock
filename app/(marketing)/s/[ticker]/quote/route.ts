import { NextResponse } from 'next/server';
import { getTraderQuote } from '@/components/site-pages/stocks/quote';
import { findTicker } from '@/lib/seo/tickers';

// The public stock page's live numbers, read by the browser. The page is ISR for a day (EDGAR, copy, structured
// data); these change hourly, so they live here, ISR per symbol: one render per symbol per hour at most, however many
// people look. No session read, so the response is the same for everyone.
// News on the public page is TradingView's widget, not AlphAI: its free key allows 100 calls a day, which a crawl of
// 518 pages would spend for the whole app.
export const revalidate = 3600;

export function generateStaticParams(): { ticker: string }[] {
    return [];
}

export async function GET(_req: Request, { params }: { params: Promise<{ ticker: string }> }) {
    const { ticker: raw } = await params;
    let symbol = raw;
    try { symbol = decodeURIComponent(raw); } catch { /* keep the raw segment */ }
    symbol = findTicker(symbol)?.symbol ?? symbol.trim().toUpperCase();

    const quote = await getTraderQuote(symbol);
    return NextResponse.json(quote, { status: quote ? 200 : 404 });
}
