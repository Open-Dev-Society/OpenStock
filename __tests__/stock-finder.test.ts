import { describe, expect, it } from 'vitest';
import { rank, searchText } from '@/components/site-pages/stocks/find';
import { US_TICKERS } from '@/lib/seo/tickers';

const texts = US_TICKERS.map((ticker) => ({ symbol: ticker.symbol, text: searchText(ticker) }));
const found = (query: string) => texts.map(({ symbol, text }) => ({ symbol, score: rank(text, query) })).filter(({ score }) => score >= 0);
const best = (query: string) => found(query).sort((a, b) => a.score - b.score)[0]?.symbol;

describe('the company search on /s', () => {
    it('opens the exact ticker first, even a one-letter one', () => {
        for (const symbol of ['V', 'T', 'F', 'AAPL', 'BRK.B']) expect(best(symbol.toLowerCase()), symbol).toBe(symbol);
        expect(best('brk-b')).toBe('BRK.B');
    });

    it('finds names however they are typed, and the names people still use', () => {
        expect(best('apple')).toBe('AAPL');
        expect(best('mcdonalds')).toBe('MCD');
        expect(best('coca cola')).toBe('KO');
        expect(['GOOG', 'GOOGL']).toContain(best('google'));
        expect(best('facebook')).toBe('META');
    });

    it('lists everything for an empty query and nothing for nonsense', () => {
        expect(found('  ')).toHaveLength(US_TICKERS.length);
        expect(found('zzzzqq')).toHaveLength(0);
        expect(found('v').length).toBeLessThan(80);
    });
});
