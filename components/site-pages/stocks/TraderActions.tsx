'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { NextIntlClientProvider, type AbstractIntlMessages } from 'next-intl';
import { Bell, Star } from 'lucide-react';
import { toast } from 'sonner';
import CreateAlertModal from '@/components/watchlist/CreateAlertModal';
import { addToWatchlist, removeFromWatchlist } from '@/lib/actions/watchlist.actions';
import { useQuote } from './live';

// Watch and alert, one click from the price: the app's own server actions and alert dialog. The page is cached for
// everyone, so it can't know who is reading: the session is asked for when a hand reaches for a button (hover or
// focus), not on every view. Signed out, both buttons go to sign-up.

type Me = 'unknown' | 'out' | 'in';

export default function TraderActions({ symbol, company, messages }: { symbol: string; company: string; messages: AbstractIntlMessages }) {
    const router = useRouter();
    const quote = useQuote(symbol);
    const [me, setMe] = useState<Me>('unknown');
    const [on, setOn] = useState(false);
    const [busy, setBusy] = useState(false);
    const [openAlert, setOpenAlert] = useState(false);
    const asking = useRef<Promise<boolean> | null>(null);
    const alertButton = useRef<HTMLButtonElement>(null);

    const signedIn = () => {
        asking.current ??= fetch('/api/auth/get-session', { credentials: 'same-origin' })
            .then((res) => (res.ok ? res.json() : null))
            .then((session: { user?: unknown } | null) => {
                const yes = Boolean(session?.user);
                setMe(yes ? 'in' : 'out');
                return yes;
            })
            .catch(() => {
                asking.current = null; // try again on the next click
                return false;
            });
        return asking.current;
    };

    // First click on "Set alert": the dialog mounts once the session is known, then opens on its own trigger
    useEffect(() => {
        if (openAlert && me === 'in') {
            alertButton.current?.click();
            setOpenAlert(false);
        }
    }, [openAlert, me]);

    const toggle = async () => {
        if (!(await signedIn())) return router.push('/sign-up');
        const next = !on;
        setOn(next); // optimistic
        setBusy(true);
        try {
            const result = next ? await addToWatchlist(symbol, company) : await removeFromWatchlist(symbol);
            if (result && typeof result === 'object' && 'error' in result) throw new Error(String(result.error));
            toast.success(next ? `${symbol} added to your watchlist` : `${symbol} removed from your watchlist`);
        } catch (e) {
            setOn(!next);
            toast.error(e instanceof Error && e.message !== 'Unauthorized' ? e.message : 'Could not update the watchlist');
        } finally {
            setBusy(false);
        }
    };

    const alert = async () => {
        if (!(await signedIn())) return router.push('/sign-up');
        setOpenAlert(true);
    };

    const alertLabel = <><Bell aria-hidden /> Set alert</>;
    return (
        <div className="st-actions" onPointerEnter={() => void signedIn()} onFocus={() => void signedIn()}>
            <button type="button" onClick={toggle} disabled={busy} aria-pressed={on} className={on ? 'st-btn st-btn-on' : 'st-btn st-btn-primary'}>
                <Star aria-hidden fill={on ? 'currentColor' : 'none'} /> {on ? 'On your watchlist' : 'Add to watchlist'}
            </button>
            {me === 'in' ? (
                <NextIntlClientProvider locale="en" messages={messages} timeZone="UTC">
                    <CreateAlertModal symbol={symbol} currentPrice={quote?.price ?? null} currency={quote?.currency ?? 'USD'}>
                        <button ref={alertButton} type="button" className="st-btn">{alertLabel}</button>
                    </CreateAlertModal>
                </NextIntlClientProvider>
            ) : (
                <button type="button" onClick={alert} className="st-btn">{alertLabel}</button>
            )}
        </div>
    );
}
