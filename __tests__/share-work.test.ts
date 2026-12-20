import { afterEach, describe, expect, it, vi } from 'vitest';
import { shareWork, type SharedWork } from '@/lib/share-work';
import { appSymbolFromTradingView } from '@/lib/utils';

describe('shareWork', () => {
    afterEach(() => vi.useRealTimers());

    it('runs once for people who ask together, and again later', async () => {
        const shared: SharedWork = new Map();
        const run = vi.fn(async () => 'value');
        expect(await Promise.all([shareWork(shared, 'k', run), shareWork(shared, 'k', run)])).toEqual(['value', 'value']);
        expect(run).toHaveBeenCalledTimes(1);
        await shareWork(shared, 'k', run);
        expect(run).toHaveBeenCalledTimes(2);
    });

    it('does the work itself when whoever started it has gone', async () => {
        vi.useFakeTimers();
        const shared: SharedWork = new Map();
        void shareWork(shared, 'k', () => new Promise(() => { /* the visitor left: never settles */ }));
        const run = vi.fn(() => new Promise<string>((resolve) => setTimeout(() => resolve('value'), 50)));
        const waiting = Promise.all([shareWork(shared, 'k', run), shareWork(shared, 'k', run)]);
        await vi.advanceTimersByTimeAsync(2_700);
        expect(await waiting).toEqual(['value', 'value']);
        expect(run).toHaveBeenCalledTimes(1);
    });
});

describe('appSymbolFromTradingView', () => {
    it.each([['NASDAQ:AAPL', 'AAPL'], ['NYSE:BRK.B', 'BRK.B'], ['XETR:SAP', 'SAP.DE'], ['GPW:PKO', 'PKO.WA'], ['BINANCE:BTCUSDT', 'BINANCE:BTCUSDT']])('%s opens %s', (tv, app) => {
        expect(appSymbolFromTradingView(tv)).toBe(app);
    });
    it.each(['', 'AAPL', '//evil.example', 'NASDAQ:../x', 'javascript:alert(1)'])('refuses %j', (bad) => {
        expect(appSymbolFromTradingView(bad)).toBeNull();
    });
});
