import { formatCount } from '@/lib/format-count';
import { describe, expect, it } from 'vitest';
import { parseList } from '@/components/site/star-list';

describe('the signed-out star list kept in the browser', () => {
    it('reads what it wrote, once per symbol, names only', () => {
        const kept = JSON.stringify([{ symbol: 'KO', name: 'Coca-Cola', price: 93 }, { symbol: 'BRK.B', name: 'Berkshire' }, { symbol: 'KO', name: 'Again' }]);
        expect(parseList(kept)).toEqual([{ symbol: 'KO', name: 'Coca-Cola' }, { symbol: 'BRK.B', name: 'Berkshire' }]);
    });

    it('starts empty on anything broken, foreign or oversized', () => {
        for (const kept of [null, '', '{', '{}', '"KO"', '[null, 3, "KO", {"symbol":"<b>","name":"x"}, {"symbol":"KO"}]']) expect(parseList(kept), String(kept)).toEqual([]);
        expect(parseList(JSON.stringify(Array.from({ length: 80 }, (_, i) => ({ symbol: `T${i}`, name: 'x' }))))).toHaveLength(50);
    });
});

describe('formatCount', () => {
    it('rounds down, so the site never claims more than there is', () => {
        expect([999, 1000, 22_557, 22_599].map(formatCount)).toEqual(['999', '1k', '22.5k', '22.5k']);
    });
});

describe('parseList symbols', () => {
    it('keeps every symbol a stock page can star', () => {
        const list = ['AAPL', 'BRK.B', 'HINDUNILVR.NS', 'M&M.NS'].map((symbol) => ({ symbol, name: symbol }));
        expect(parseList(JSON.stringify(list))).toEqual(list);
        expect(parseList(JSON.stringify([{ symbol: '<b>', name: 'x' }]))).toEqual([]);
    });
});
