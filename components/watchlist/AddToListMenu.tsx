'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ListPlus, Plus, Star } from 'lucide-react';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { addSymbolToList, createWatchlistList } from '@/lib/actions/watchlist-lists.actions';

// The per-row control in the watchlist table: file this symbol into one of the user's named lists,
// or create the list right here so a first-time user is never stuck on a list-less menu.
export default function AddToListMenu({
    symbol,
    company,
    lists,
}: {
    symbol: string;
    company: string;
    lists: { id: string; name: string }[];
}) {
    const router = useRouter();
    const t = useTranslations('NamedLists');
    const tc = useTranslations('Common');
    const [pending, setPending] = useState<string | null>(null);
    const [naming, setNaming] = useState(false);
    const [name, setName] = useState('');
    const [busy, setBusy] = useState(false);
    // A create that succeeded but whose add failed leaves a real list behind; retrying must reuse
    // it, or the second attempt dies on the duplicate-name check.
    const [createdId, setCreatedId] = useState<string | null>(null);
    const [createdName, setCreatedName] = useState('');

    const add = async (list: { id: string; name: string }) => {
        setPending(list.id);
        try {
            const result = await addSymbolToList(list.id, symbol, company);
            if ('error' in result) {
                toast.error(result.error);
                return;
            }
            toast.success(t('addedTo', { symbol, list: list.name }));
            router.refresh();
        } catch {
            toast.error(t('addFailed'));
        } finally {
            setPending(null);
        }
    };

    // Create the list and file the symbol in one go. The two steps fail differently and are
    // reported separately: once the list exists, a failed add keeps it and offers "Retry add".
    const createAndAdd = async (e: React.FormEvent) => {
        e.preventDefault();
        if (busy) return;
        setBusy(true);
        try {
            let listId = createdId;
            let listName = createdName;
            if (!listId) {
                try {
                    const created = await createWatchlistList(name);
                    if ('error' in created) {
                        toast.error(created.error);
                        return;
                    }
                    listId = created.id;
                    listName = created.name;
                    setCreatedId(created.id);
                    setCreatedName(created.name);
                } catch {
                    toast.error(t('createFailed'));
                    return;
                }
            }
            try {
                const added = await addSymbolToList(listId, symbol, company);
                if ('error' in added) {
                    toast.error(added.error);
                    return;
                }
            } catch {
                toast.error(t('addToFailed', { symbol, list: listName }));
                return;
            }
            toast.success(t('createdAndAdded', { symbol, list: listName }));
            setNaming(false);
            setName('');
            setCreatedId(null);
            setCreatedName('');
            router.refresh();
        } finally {
            setBusy(false);
        }
    };

    // The dialog is not dismissible while a request is in flight: closing it would clear the id of
    // a list that is about to exist, and a reopened dialog would offer to create it again.
    const closeDialog = (next: boolean) => {
        if (busy && !next) return;
        setNaming(next);
        if (!next) {
            setCreatedId(null);
            setCreatedName('');
        }
    };

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger
                    className="icon-btn"
                    title={t('menuTitle', { symbol })}
                    aria-label={t('menuLabel', { symbol })}
                >
                    <ListPlus />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel className="text-[12px] font-normal text-faint">{t('menuHeading')}</DropdownMenuLabel>
                    {lists.length === 0 ? (
                        <DropdownMenuLabel className="text-[12px] font-normal text-faint">
                            {t('menuEmpty')}
                        </DropdownMenuLabel>
                    ) : (
                        lists.map((list) => (
                            <DropdownMenuItem key={list.id} disabled={pending === list.id} onSelect={() => add(list)}>
                                <Star className="size-3.5" />
                                <span dir="auto" className="truncate">{list.name}</span>
                            </DropdownMenuItem>
                        ))
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onSelect={() => setNaming(true)}>
                        <Plus className="size-3.5" />
                        {t('newListItem')}
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            <Dialog open={naming} onOpenChange={closeDialog}>
                <DialogContent className="sm:max-w-sm">
                    <DialogHeader>
                        <DialogTitle>{t('newListTitle')}</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={createAndAdd} className="flex flex-col gap-3">
                        <input
                            value={createdId ? createdName : name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder={t('listName')}
                            aria-label={t('listName')}
                            autoFocus
                            disabled={!!createdId}
                            className="h-9 rounded-[6px] bg-page px-3 text-[13px] shadow-[inset_0_0_0_1px_var(--line)] outline-none placeholder:text-faint focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
                        />
                        {createdId && (
                            <p className="text-[12px] text-muted-foreground">
                                {t('retryHint', { list: createdName, symbol })}
                            </p>
                        )}
                        <div className="flex justify-end gap-2">
                            <button type="button" onClick={() => closeDialog(false)} disabled={busy} className="btn btn-ghost">
                                {tc('cancel')}
                            </button>
                            <button
                                type="submit"
                                disabled={busy || (!createdId && !name.trim())}
                                className="btn btn-primary"
                            >
                                <Plus className="size-3.5" /> {createdId ? t('retryAdd') : t('createAndAdd')}
                            </button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}
