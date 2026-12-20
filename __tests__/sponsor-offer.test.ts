import { describe, expect, it } from 'vitest';
import { ENGLISH_OFFER, englishOffer } from '@/components/sponsors/offer-labels';
import { ACTIVE_SPONSORS } from '@/lib/sponsors';
import en from '@/messages/en.json';

describe('the sponsor offer card', () => {
    it('says the same on the public site as in the app', () => {
        expect(ENGLISH_OFFER).toEqual(en.DonatePopup);
        expect(englishOffer('copyAndVisit', { name: 'IPStar' })).toBe('Copy code and visit IPStar');
    });

    it('has something to say for every sponsor', () => {
        for (const { name, perk, offer } of ACTIVE_SPONSORS) {
            expect(!!perk || !!offer?.headline, name).toBe(true);
            // The code is in the headline already
            if (perk) expect(offer?.line, name).not.toContain(perk.code);
        }
    });
});
