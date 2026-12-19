import { describe, expect, it } from 'vitest';
import { stockRatios } from '@/lib/stock-metrics';

// Finnhub's real figures on 20 December 2026
describe('stockRatios', () => {
    it('works the yield and P/E out from the price', () => {
        const apple = stockRatios({ dividendIndicatedAnnual: 1.08, epsTTM: 8.9745, peTTM: 37.0564 }, 337.76, 'USD');
        expect(apple.dividendYield).toBeCloseTo(0.32, 2);
        expect(apple.eps).toBe(8.9745);
        expect(apple.pe).toBeCloseTo(37.64, 1);
    });
    it('gives no yield or EPS for a company that reports in another currency', () => {
        expect(stockRatios({ dividendIndicatedAnnual: 5.3, epsTTM: 25.8419, peTTM: 11.171 }, 43.4, 'CNY')).toEqual({ dividendYield: null, eps: null, pe: 11.171 });
    });
    it("drops an EPS that belongs to another share class", () => {
        expect(stockRatios({ epsTTM: 53755.24, peTTM: 15.8674 }, 576.17, 'USD')).toEqual({ dividendYield: null, eps: null, pe: 15.8674 });
    });
    it('shows a loss as a negative EPS with no P/E, and nothing without data', () => {
        expect(stockRatios({ epsTTM: -1.2 }, 10, 'USD')).toEqual({ dividendYield: null, eps: -1.2, pe: null });
        expect(stockRatios(undefined, 10, 'USD')).toEqual({ dividendYield: null, eps: null, pe: null });
    });
});
