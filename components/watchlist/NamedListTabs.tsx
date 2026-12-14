'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus, Star, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import { createWatchlistList, deleteWatchlistList, type WatchlistListSummary } from '@/lib/actions/watchlist-lists.actions';
import { cn } from '@/lib/utils';

// Tabs across the starred list and the named ones. The selection lives in the URL (?list=…), so the
// panel below can stay a server component and fetch quotes for the one list being looked at.
export default function NamedListTabs({
    lists,
    activeId,
    starredCount,
}: {
    lists: WatchlistListSummary[];
    activeId: string | null;
    starredCount: number;
}) {
    const router = useRouter();
    const t = useTranslations('NamedLists');
    const [name, setName] = useState('');
    const [busy, setBusy] = useState(false);
    const active = lists.find((l) => l.id === activeId) ?? null;

    const create = async (e: React.FormEvent) => {
        e.preventDefault();
        if (busy) return;
        setBusy(true);
        try {
            const result = await createWatchlistList(name);
            if ('error' in result) {
                toast.error(result.error);
                return;
            }
            setName('');
            router.push(`/watchlist?list=${result.id}`);
            router.refresh();
        } catch {
            toast.error(t('createFailed'));
        } finally {
            setBusy(false);
        }
    };

    const remove = async () => {
        if (!active || busy) return;
        if (!window.confirm(t('deleteConfirm', { list: active.name }))) return;
        setBusy(true);
        try {
            const result = await deleteWatchlistList(active.id);
            if ('error' in result) {
                toast.error(result.error);
                return;
            }
            router.push('/watchlist');
            router.refresh();
        } catch {
            toast.error(t('deleteFailed'));
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="flex flex-wrap items-center gap-1.5 px-4 py-3">
            <Link href="/watchlist" className={cn('pill h-8 px-3', !activeId && 'is-brand')}>
                <Star className="size-3.5" /> {t('starred')} <span className="num">· {starredCount}</span>
            </Link>

            {lists.map((list) => (
                <Link key={list.id} href={`/watchlist?list=${list.id}`} className={cn('pill h-8 max-w-full px-3', activeId === list.id && 'is-brand')}>
                    <span dir="auto" className="truncate">{list.name}</span> <span className="num">· {list.count}</span>
                </Link>
            ))}

            {active && (
                <button type="button" onClick={remove} disabled={busy} className="pill h-8 is-danger" title={t('deleteTitle', { list: active.name })}>
                    <Trash2 className="size-3.5" /> {t('delete')}
                </button>
            )}

            <form onSubmit={create} className="flex items-center gap-1.5">
                <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t('newListName')}
                    aria-label={t('newListName')}
                    className="h-8 w-40 rounded-[6px] bg-page px-3 text-[13px] shadow-[inset_0_0_0_1px_var(--line)] outline-none placeholder:text-faint focus-visible:ring-2 focus-visible:ring-ring"
                />
                <button type="submit" disabled={busy || !name.trim()} className="pill h-8" title={t('createTitle')}>
                    <Plus className="size-3.5" /> {t('create')}
                </button>
            </form>
        </div>
    );
}
