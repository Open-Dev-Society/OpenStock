import { NextResponse, type NextRequest } from 'next/server';
import { appSymbolFromTradingView } from '@/lib/utils';

// A click on a symbol inside a TradingView box lands here (?tvwidgetsymbol=NASDAQ:AAPL) and goes on to our own page.
export function GET(request: NextRequest) {
    const symbol = appSymbolFromTradingView(request.nextUrl.searchParams.get('tvwidgetsymbol') ?? '');
    return new NextResponse(null, { status: 307, headers: { Location: symbol ? `/stocks/${encodeURIComponent(symbol)}` : '/dashboard' } });
}
