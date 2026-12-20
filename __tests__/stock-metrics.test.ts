import { describe, expect, it } from 'vitest';
import { stockRatios } from '@/lib/stock-metrics';

// Finnhub's real figures on 20 December 2026
const ratios = (country: string, currency: string, price: number, dividendIndicatedAnnual: number | null, epsTTM: number, peTTM: number | null) =>
    stockRatios({ dividendIndicatedAnnual, epsTTM, peTTM }, price, { country, currency });
const nothing = { dividendYield: null, eps: null, pe: null };

describe('stockRatios', () => {
    it('works the yield and P/E out from the price for a US company', () => {
        const apple = ratios('US', 'USD', 337.76, 1.08, 8.9745, 37.1355);
        expect(apple.dividendYield).toBeCloseTo(0.32, 2);
        expect(apple.eps).toBe(8.9745);
        expect(apple.pe).toBeCloseTo(37.64, 1);
    });

    it('never turns a foreign dividend into a yield', () => {
        const astra = ratios('GB', 'USD', 173.3, 239, 7.0665, 24.6238); // 137.91% before
        expect(astra).toMatchObject({ dividendYield: null, eps: 7.0665 });
        expect(astra.pe).toBeCloseTo(24.5, 1);
        const rio = ratios('GB', 'USD', 76.69, 348.43, 7.3821, 10.752); // 454.34% before
        expect(rio).toMatchObject({ dividendYield: null, eps: 7.3821 });
        expect(rio.pe).toBeCloseTo(10.4, 1);
    });

    it('shows nothing for a foreign company whose figures are for another share or currency', () => {
        expect(ratios('AU', 'USD', 74.02, 1.37989, 1.9322, 18.8136)).toEqual(nothing); // BHP
        expect(ratios('GB', 'USD', 93.62, 112.82, 5.7642, 7.8562)).toEqual(nothing); // Shell
        expect(ratios('GB', 'USD', 75.99, 55.67, 2.3393, 6.3599)).toEqual(nothing); // HSBC
        expect(ratios('CN', 'CNY', 43.4, 5.3, 25.8419, 11.1707)).toEqual(nothing); // Tencent
        expect(ratios('TW', 'TWD', 355.06, 26, 98.2516, 21.2723)).toEqual(nothing); // TSMC
    });

    it("keeps Berkshire B's P/E but not class A's EPS", () => {
        expect(ratios('US', 'USD', 576.17, null, 53755.243, 15.8533)).toEqual({ dividendYield: null, eps: null, pe: 15.8533 });
    });

    it('refuses an impossible yield, and shows a loss without a P/E', () => {
        expect(ratios('US', 'USD', 100, 30, 5, 20).dividendYield).toBeNull();
        expect(ratios('US', 'USD', 10, null, -1.2, null)).toEqual({ dividendYield: null, eps: -1.2, pe: null });
        expect(stockRatios(undefined, 10, { country: 'US', currency: 'USD' })).toEqual(nothing);
        expect(stockRatios({ epsTTM: 1 }, 10, {})).toEqual(nothing); // no profile
    });
});
