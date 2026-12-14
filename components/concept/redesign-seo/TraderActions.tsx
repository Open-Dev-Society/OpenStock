'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Bell, Star } from 'lucide-react';
import { toast } from 'sonner';
import CreateAlertModal from '@/components/watchlist/CreateAlertModal';
import { addToWatchlist, removeFromWatchlist } from '@/lib/actions/watchlist.actions';

// Watch and alert, one click from the price. Same server actions and alert dialog as the app's stock header;
// signed out, both go to sign-up (the real page's "Track free").
export default function TraderActions({ symbol, company, price, currency, signedIn, watching }: {
    symbol: string;
    company: string;
    price: number;
    currency: string;
    signedIn: boolean;
    watching: boolean;
}) {
    const router = useRouter();
    const [on, setOn] = useState(watching);
    const [busy, setBusy] = useState(false);

    if (!signedIn) {
        return (
            <div className="tr-actions">
                <Link href="/sign-up" className="tr-btn tr-btn-primary"><Star aria-hidden /> Add to watchlist</Link>
                <Link href="/sign-up" className="tr-btn"><Bell aria-hidden /> Set alert</Link>
            </div>
        );
    }

    const toggle = async () => {
        const next = !on;
        setOn(next); // optimistic
        setBusy(true);
        try {
            const result = next ? await addToWatchlist(symbol, company) : await removeFromWatchlist(symbol);
            if (result && typeof result === 'object' && 'error' in result) throw new Error(String(result.error));
            toast.success(next ? `${symbol} added to your watchlist` : `${symbol} removed from your watchlist`);
            router.refresh();
        } catch (e) {
            setOn(!next);
            toast.error(e instanceof Error && e.message !== 'Unauthorized' ? e.message : 'Could not update the watchlist');
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="tr-actions">
            <button type="button" onClick={toggle} disabled={busy} aria-pressed={on} className={on ? 'tr-btn tr-btn-yours' : 'tr-btn tr-btn-primary'}>
                <Star aria-hidden fill={on ? 'currentColor' : 'none'} /> {on ? 'On your watchlist' : 'Add to watchlist'}
            </button>
            <CreateAlertModal symbol={symbol} currentPrice={price} currency={currency} onAlertCreated={() => router.refresh()}>
                <button type="button" className="tr-btn"><Bell aria-hidden /> Set alert</button>
            </CreateAlertModal>
        </div>
    );
}
