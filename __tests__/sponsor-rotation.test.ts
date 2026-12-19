import { describe, it, expect } from 'vitest';
import { nextSponsorIndex, popupMayShow } from '@/lib/sponsor-rotation';

describe('nextSponsorIndex', () => {
    it('starts at the first sponsor with nothing stored', () => {
        expect(nextSponsorIndex(null, 4)).toBe(0);
        expect(nextSponsorIndex(undefined, 4)).toBe(0);
    });

    it('takes turns and wraps around', () => {
        expect([0, 1, 2, 3].map((last) => nextSponsorIndex(String(last), 4))).toEqual([1, 2, 3, 0]);
    });

    it('restarts on a corrupt or out-of-date value', () => {
        for (const bad of ['', 'abc', '-1', '1.5', 'NaN', 'Infinity']) expect(nextSponsorIndex(bad, 4)).toBe(0);
        // The list shrank since the value was stored
        expect(nextSponsorIndex('9', 4)).toBe(2);
    });

    it('copes with no sponsors', () => {
        expect(nextSponsorIndex('2', 0)).toBe(0);
    });
});

describe('popupMayShow', () => {
    it('waits for the page to settle, then for a pause', () => {
        expect(popupMayShow(7999, 0, 0, false)).toBe(false);
        expect(popupMayShow(8000, 0, 0, false)).toBe(true);
        expect(popupMayShow(9000, 0, 8000, false)).toBe(false);
        expect(popupMayShow(9500, 0, 8000, false)).toBe(true);
    });

    it('never interrupts', () => {
        expect(popupMayShow(60_000, 0, 0, true)).toBe(false);
    });
});
