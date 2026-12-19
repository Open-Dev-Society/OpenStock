import { describe, expect, it } from 'vitest';
import { nextTicker, safeNext, withNext } from '@/lib/next-path';

describe('safeNext', () => {
    it('keeps the app’s own pages', () => {
        for (const path of ['/dashboard', '/dashboard?market=sa', '/watchlist', '/watchlist?list=66f0c0ffee', '/profile', '/stocks/AAPL', '/stocks/BRK.B', '/stocks/2222.SR', '/stocks/BTC-USD']) {
            expect(safeNext(path), path).toBe(path);
        }
        // Written either way, a symbol comes out encoded
        expect(safeNext('/stocks/BINANCE:BTCUSDT')).toBe('/stocks/BINANCE%3ABTCUSDT');
        expect(safeNext('/stocks/BINANCE%3ABTCUSDT')).toBe('/stocks/BINANCE%3ABTCUSDT');
        expect(safeNext('/stocks/M%26M.NS')).toBe('/stocks/M%26M.NS');
    });

    it('refuses everything else', () => {
        const bad = [
            // other sites
            'https://evil.com', 'http:evil.com', 'HTTPS://evil.com/stocks/AAPL', '//evil.com', '///evil.com', '//evil.com/stocks/AAPL', '/\\evil.com', '\\\\evil.com', '/stocks/\\evil.com',
            'javascript:alert(1)', 'JaVaScRiPt:alert(1)', 'data:text/html,x', 'evil.com', '@evil.com', '/@evil.com', '/stocks/AAPL@evil.com',
            // the same, encoded once and twice
            '/%2Fevil.com', '%2F%2Fevil.com', '/%5Cevil.com', '/%5cevil.com', '/%252Fevil.com', '/%255Cevil.com', '/stocks/%2F%2Fevil.com', '/stocks/%5Cevil.com', '/stocks/AAPL%2F..%2F..%2Fapi', 'https%3A%2F%2Fevil.com',
            // control characters and spaces, raw and encoded: browsers drop some of them
            '/\t/evil.com', '/\n/evil.com', '\n//evil.com', ' //evil.com', ' /dashboard', '/dashboard\n', '/dashboard ', '/stocks/AAPL\r\nSet-Cookie:a=b', '/stocks/AAPL\0', '/%09/evil.com', '/stocks/AAPL%0d%0a', '/stocks/AAPL%00', '\u2028/dashboard',
            // out of the allow-list, or climbing out of it
            '/', '', '/s/AAPL', '/api/auth/sign-out', '/go/orbit', '/sign-in', '/sign-in?next=/dashboard', '/dashboards', '/dashboard/', '/dashboard/../api', '/dashboard//evil.com', '/stocks', '/stocks/', '/stocks/..', '/stocks/../api', '/stocks/.', '/stocks/AAPL/..', '/stocks/%2e%2e', '/stocks//evil.com', '/STOCKSAAPL',
            // extras on an allowed page
            '/dashboard?next=//evil.com', '/dashboard?market=//evil.com', '/dashboard#x', '/stocks/AAPL?x=1', '/stocks/AAPL#x', '/watchlist?list=a&b=c', `/stocks/${'A'.repeat(60)}`,
            // not a string: ?next=a&next=b arrives as a list
            undefined, null, 7, {}, ['/dashboard'], ['/dashboard', '//evil.com'],
        ];
        for (const value of bad) expect(safeNext(value), JSON.stringify(value)).toBeNull();
    });

    it('always gives a path the browser keeps on this site', () => {
        for (const path of ['/stocks/BINANCE:BTCUSDT', '/stocks/a:b', '/stocks/M&M.NS', '/dashboard?market=us']) {
            expect(new URL(safeNext(path)!, 'https://openstock.test').origin).toBe('https://openstock.test');
        }
    });
});

describe('nextTicker', () => {
    it('names a ticker', () => {
        expect(nextTicker('/stocks/AAPL')).toBe('AAPL');
        expect(nextTicker('/stocks/brk.b')).toBe('BRK.B');
        expect(nextTicker('/stocks/M%26M.NS')).toBe('M&M.NS');
    });
    it('prints nothing for other pages, or for words posing as a symbol', () => {
        for (const path of [null, '/dashboard', '/stocks/BINANCE%3ABTCUSDT', '/stocks/YOUR-ACCOUNT-WAS-LOCKED', '/stocks/CALL_US_NOW']) expect(nextTicker(path), String(path)).toBeNull();
    });
});

describe('withNext', () => {
    it('carries a safe path through one round of decoding, and drops the rest', () => {
        expect(withNext('/sign-in', '/stocks/AAPL')).toBe('/sign-in?next=/stocks/AAPL');
        for (const path of ['/stocks/BINANCE%3ABTCUSDT', '/stocks/M%26M.NS', '/dashboard?market=sa']) {
            expect(new URL(withNext('/sign-up', path), 'https://x.test').searchParams.get('next')).toBe(path);
        }
        expect(withNext('/sign-in', '//evil.com')).toBe('/sign-in');
        expect(withNext('/sign-up', undefined)).toBe('/sign-up');
    });
});
