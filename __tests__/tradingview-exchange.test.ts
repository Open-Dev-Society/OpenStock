import { beforeEach, describe, expect, it, vi } from 'vitest';

// TradingView's technicals box answers "Permission denied" for a bare US ticker, so the exchange must survive Finnhub being down.
const load = async () => {
    vi.resetModules();
    return (await import('@/lib/actions/finnhub.actions')).getTradingViewExchange;
};

describe('getTradingViewExchange', () => {
    beforeEach(() => {
        vi.stubEnv('NEXT_PUBLIC_FINNHUB_API_KEY', 'test-key');
        vi.spyOn(console, 'error').mockImplementation(() => {});
        vi.spyOn(console, 'warn').mockImplementation(() => {});
    });

    it("uses Finnhub's list when it answers", async () => {
        vi.stubGlobal('fetch', vi.fn(async () => Response.json([{ symbol: 'SPY', mic: 'ARCX' }, { symbol: 'AAPL', mic: 'XNAS' }])));
        const exchange = await load();
        expect(await exchange('SPY')).toBe('AMEX');
        expect(await exchange('aapl')).toBe('NASDAQ');
    });

    it('falls back to our own list when Finnhub fails, and never invents one', async () => {
        vi.stubGlobal('fetch', vi.fn(async () => new Response('', { status: 500 })));
        const exchange = await load();
        expect(await exchange('AAPL')).toBe('NASDAQ');
        expect(await exchange('WMT')).toBe('NASDAQ');
        expect(await exchange('BRK.B')).toBe('NYSE');
        expect(await exchange('SPY')).toBeNull();
        expect(await exchange('PKO.WA')).toBeNull();
    });

    it('asks Finnhub again once the failure is old, instead of keeping it', async () => {
        vi.useFakeTimers();
        const fetcher = vi.fn(async () => new Response('', { status: 500 }));
        vi.stubGlobal('fetch', fetcher);
        const exchange = await load();
        expect(await exchange('SPY')).toBeNull();
        fetcher.mockImplementation(async () => Response.json([{ symbol: 'SPY', mic: 'ARCX' }]));
        vi.advanceTimersByTime(10 * 60_000);
        expect(await exchange('SPY')).toBe('AMEX');
        vi.useRealTimers();
    });
});
