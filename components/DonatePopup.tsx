'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { ArrowUpRight, Check, Copy, Heart } from 'lucide-react';
import { ACTIVE_SPONSORS, sponsorHref, type Sponsor } from '@/lib/sponsors';
import { nextSponsorIndex } from '@/lib/sponsor-rotation';

const DONATE_POPUP_KEY = 'opendevsociety-donate-popup-dismissed';
const SPONSOR_TURN_KEY = 'opendevsociety-sponsor-popup-turn';
const DONATE_POPUP_DELAY = 3000; // Show after 3 seconds
const DONATE_POPUP_COOLDOWN = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

// Storage can throw (private mode, blocked cookies): the popup then just doesn't remember anything.
const read = (key: string) => {
    try { return localStorage.getItem(key); } catch { return null; }
};
const write = (key: string, value: string) => {
    try { localStorage.setItem(key, value); } catch { /* nothing to remember it with */ }
};

export default function DonatePopup() {
    const t = useTranslations('DonatePopup');
    const [open, setOpen] = useState(false);
    const [sponsor, setSponsor] = useState<Sponsor | null>(null);
    const [copied, setCopied] = useState(false);
    const isOpen = useRef(false);

    // One sponsor per showing, in turn; each showing counts as one view for that sponsor.
    const show = useCallback(() => {
        if (isOpen.current || ACTIVE_SPONSORS.length === 0) return;
        isOpen.current = true;
        const index = nextSponsorIndex(read(SPONSOR_TURN_KEY), ACTIVE_SPONSORS.length);
        const next = ACTIVE_SPONSORS[index];
        write(SPONSOR_TURN_KEY, String(index));
        write(DONATE_POPUP_KEY, Date.now().toString());
        setCopied(false);
        setSponsor(next);
        setOpen(true);
        // Fire and forget: a failed or blocked beacon must never get in the way of the dialog
        try {
            navigator.sendBeacon?.('/api/sponsor-view', JSON.stringify({ slug: next.slug, placement: 'popup' }));
        } catch { /* views are best effort */ }
    }, []);

    useEffect(() => {
        // Without readable storage the cooldown can't hold, so don't nag on every page load
        let dismissed: string | null;
        try { dismissed = localStorage.getItem(DONATE_POPUP_KEY); } catch { return; }

        if (dismissed) {
            // Show again after cooldown period
            if (Date.now() - parseInt(dismissed, 10) < DONATE_POPUP_COOLDOWN) return;
        }

        const timer = setTimeout(show, DONATE_POPUP_DELAY);
        return () => clearTimeout(timer);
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

    const copyCode = async (code: string) => {
        try {
            await navigator.clipboard.writeText(code);
            setCopied(true);
        } catch {
            setCopied(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={(next) => (next ? setOpen(true) : close())}>
            <DialogContent className="gap-5 sm:max-w-[440px]">
                {sponsor && (
                    <>
                        <DialogHeader className="gap-3 text-start">
                            <p className="kicker pe-8 text-brand-ink">{t('sponsored')}</p>
                            <DialogTitle className="flex min-w-0 items-center gap-3">
                                {sponsor.logo && <img src={sponsor.logo} alt={sponsor.iconOnly ? '' : sponsor.name} className="h-8 w-auto max-w-[160px] object-contain" />}
                                {(!sponsor.logo || sponsor.iconOnly) && <span className="truncate text-xl font-bold tracking-[-0.03em]">{sponsor.name}</span>}
                            </DialogTitle>
                            {sponsor.blurb && (
                                <DialogDescription dir="auto" className="text-[15px] leading-relaxed text-muted-foreground">
                                    {sponsor.blurb}
                                </DialogDescription>
                            )}
                        </DialogHeader>

                        {sponsor.perk && (
                            <div className="flex items-stretch gap-2">
                                <p className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-[12px] bg-page px-4 py-2.5 shadow-[inset_0_0_0_1px_var(--line)]">
                                    <span className="font-mono text-[18px] font-bold tracking-[0.06em] text-foreground" dir="ltr">{sponsor.perk.code}</span>
                                    <span className="pill" dir="auto">{sponsor.perk.discount}</span>
                                </p>
                                <button
                                    type="button"
                                    className="btn btn-ghost h-auto px-4"
                                    onClick={() => void copyCode(sponsor.perk!.code)}
                                    aria-label={t('copyCode', { code: sponsor.perk.code })}
                                >
                                    {copied ? <Check /> : <Copy />}
                                    {copied ? t('copied') : t('copy')}
                                </button>
                            </div>
                        )}

                        <a
                            href={sponsorHref(sponsor, 'popup')}
                            target="_blank"
                            rel="sponsored noopener"
                            onClick={close}
                            className="btn btn-primary h-11"
                        >
                            {t('visit', { name: sponsor.name })} <ArrowUpRight />
                        </a>

                        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[13px] text-faint">
                            <span>{t('sponsorLine')}</span>
                            <Link href="/sponsor" onClick={close} className="btn btn-ghost h-9 px-3">
                                <Heart className="fill-current" /> {t('becomeSponsor')}
                            </Link>
                        </div>
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
}
