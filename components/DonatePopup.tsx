'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ACTIVE_SPONSORS, type Sponsor } from '@/lib/sponsors';
import { nextSponsorIndex, popupMayShow } from '@/lib/sponsor-rotation';
import SponsorOffer from '@/components/sponsors/SponsorOffer';
import { useOfferText } from '@/components/sponsors/use-offer-text';

const DONATE_POPUP_KEY = 'opendevsociety-donate-popup-dismissed';
const SPONSOR_TURN_KEY = 'opendevsociety-sponsor-popup-turn';
const DONATE_POPUP_COOLDOWN = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
const INPUT_EVENTS = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchmove', 'scroll'] as const;

// Storage can throw (private mode, blocked cookies): the popup then just doesn't remember anything.
const read = (key: string) => {
    try { return localStorage.getItem(key); } catch { return null; }
};
const write = (key: string, value: string) => {
    try { localStorage.setItem(key, value); } catch { /* nothing to remember it with */ }
};

// Not while the tab is hidden, someone is in a field, or a dialog or menu is open
const busy = () =>
    document.visibilityState !== 'visible' ||
    !!document.activeElement?.closest('input, textarea, select, [contenteditable="true"]') ||
    !!document.querySelector('[role="dialog"], [role="menu"], [role="listbox"]');

export default function DonatePopup() {
    const text = useOfferText();
    const [open, setOpen] = useState(false);
    const [sponsor, setSponsor] = useState<Sponsor | null>(null);
    const isOpen = useRef(false);

    // One sponsor per showing, in turn; each showing counts as one view for that sponsor.
    const show = useCallback(() => {
        if (isOpen.current || ACTIVE_SPONSORS.length === 0) return;
        isOpen.current = true;
        const index = nextSponsorIndex(read(SPONSOR_TURN_KEY), ACTIVE_SPONSORS.length);
        const next = ACTIVE_SPONSORS[index];
        write(SPONSOR_TURN_KEY, String(index));
        write(DONATE_POPUP_KEY, Date.now().toString());
        setSponsor(next);
        setOpen(true);
        // Fire and forget: a failed or blocked beacon must never get in the way of the dialog
        try {
            navigator.sendBeacon?.('/api/sponsor-view', JSON.stringify({ slug: next.slug, placement: 'popup' }));
        } catch { /* views are best effort */ }
    }, []);

    // By itself at most once a day, and only once the page has settled and its visitor pauses
    useEffect(() => {
        // Without readable storage the cooldown can't hold, so don't nag on every page load
        let dismissed: string | null;
        try { dismissed = localStorage.getItem(DONATE_POPUP_KEY); } catch { return; }
        if (dismissed && Date.now() - parseInt(dismissed, 10) < DONATE_POPUP_COOLDOWN) return;

        const opened = performance.now();
        let lastInput = opened;
        const onInput = () => { lastInput = performance.now(); };
        const stop = () => {
            clearInterval(timer);
            for (const event of INPUT_EVENTS) window.removeEventListener(event, onInput, { capture: true });
        };
        const timer = setInterval(() => {
            if (isOpen.current) return stop(); // opened from the sidebar meanwhile
            if (!popupMayShow(performance.now(), opened, lastInput, busy())) return;
            stop();
            show();
        }, 500);
        for (const event of INPUT_EVENTS) window.addEventListener(event, onInput, { capture: true, passive: true });
        return stop;
    }, [show]);

    // Listen for custom event from donate button
    useEffect(() => {
        window.addEventListener('open-donate-popup', show);
        return () => window.removeEventListener('open-donate-popup', show);
    }, [show]);

    const close = () => {
        isOpen.current = false;
        setOpen(false);
    };

    return sponsor && <SponsorOffer sponsor={sponsor} placement="popup" open={open} onClose={close} text={text} />;
}
