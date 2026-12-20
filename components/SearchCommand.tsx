"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { CommandDialog, CommandEmpty, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Loader2, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { searchStocks } from "@/lib/actions/finnhub.actions";
import { addSymbolToList } from "@/lib/actions/watchlist-lists.actions";
import { cn, exactTickerFirst } from "@/lib/utils";
import CompanyLogo from "@/components/stocks/CompanyLogo";

const OPEN_SEARCH_EVENT = 'open-search';

// One palette is mounted in the app shell, so a request to file results into a named list has to
// travel with the open event rather than through props.
type ListTarget = { id: string; name: string };
let requestedList: ListTarget | null = null;

// Any button can open the one palette mounted in the app shell.
export const openSearch = () => window.dispatchEvent(new Event(OPEN_SEARCH_EVENT));

// Opens the same palette in "add to this list" mode: each result gets an Add button and nothing is
// added to the starred watchlist.
export const openSearchForList = (id: string, name: string) => {
    requestedList = { id, name };
    window.dispatchEvent(new Event(OPEN_SEARCH_EVENT));
};

export const SearchButton = ({ children, className }: { children: React.ReactNode; className?: string }) => (
    <button type="button" onClick={openSearch} className={className}>{children}</button>
);

export default function SearchCommand({ initialStocks }: { initialStocks: StockWithWatchlistStatus[] }) {
    const router = useRouter();
    const t = useTranslations('SearchCommand');
    const [open, setOpen] = useState(false)
    const [searchTerm, setSearchTerm] = useState("")
    // The last answer and the query it is for. Rows show only while that is still what's typed, so Enter can't open an
    // older search's stock.
    const [answer, setAnswer] = useState<{ query: string; stocks: StockWithWatchlistStatus[] }>({ query: '', stocks: [] });
    const query = searchTerm.trim();
    const loading = query !== '' && answer.query !== query;
    const stocks = useMemo(() => (query === '' ? initialStocks?.slice(0, 10) : loading ? [] : answer.stocks), [query, loading, answer, initialStocks]);
    // Enter pressed before the answer came: the query it was pressed on
    const enteredFor = useRef<string | null>(null);
    // cmdk keeps pointing at a row from the previous results, so each new set starts on its first: type, then Enter
    const [highlighted, setHighlighted] = useState('');
    useEffect(() => setHighlighted(stocks?.[0]?.symbol ?? ''), [stocks]);
    // Set only when a named list asked for the palette, so the default behaviour is untouched.
    const [listTarget, setListTarget] = useState<ListTarget | null>(null);
    const [adding, setAdding] = useState<string | null>(null);
    // The palette starts closed, so render it only after hydration (avoids Radix id mismatches)
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);
    // A cmd/ctrl/shift click opens the link the browser's way; the item's onSelect must then stay out of it
    const modifiedClick = useRef(false);

    const isSearchMode = query !== '';

    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
                e.preventDefault()
                // The shortcut is always a plain search; it bypasses onOpenChange, so clear the target here.
                setListTarget(null)
                setOpen(v => !v)
            }
        }
        const onOpen = () => {
            // Read once, then clear: a later plain open must not keep adding to the old list.
            setListTarget(requestedList);
            requestedList = null;
            setOpen(true);
        }
        window.addEventListener("keydown", onKeyDown)
        window.addEventListener(OPEN_SEARCH_EVENT, onOpen)
        return () => {
            window.removeEventListener("keydown", onKeyDown)
            window.removeEventListener(OPEN_SEARCH_EVENT, onOpen)
        }
    }, [])

    const close = () => {
        setOpen(false);
        setSearchTerm("");
    }

    const addToList = async (stock: StockWithWatchlistStatus) => {
        if (!listTarget || adding) return;
        setAdding(stock.symbol);
        try {
            const result = await addSymbolToList(listTarget.id, stock.symbol, stock.name);
            if ('error' in result) {
                toast.error(result.error);
                return;
            }
            toast.success(t('addedToList', { symbol: stock.symbol, list: listTarget.name }));
            // The palette stays open so several stocks can be filed in one go.
            router.refresh();
        } catch {
            toast.error(t('addFailed'));
        } finally {
            setAdding(null);
        }
    };

    // Enter or a click on a row: opens the stock or, when a list asked for the palette, files it there
    const choose = (stock: StockWithWatchlistStatus) => {
        if (listTarget) return addToList(stock);
        router.push(`/stocks/${stock.symbol}`);
        close();
    };

    useEffect(() => {
        if (enteredFor.current === null || enteredFor.current !== answer.query) return;
        enteredFor.current = null;
        if (open && answer.stocks[0]) choose(answer.stocks[0]);
        // Runs for a new answer only; the rest is read as it is at that moment
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [answer]);

    useEffect(() => {
        if (!query) return;
        let current = true;
        const timer = setTimeout(async () => {
            const found = await searchStocks(query).catch(() => []);
            if (current) setAnswer({ query, stocks: exactTickerFirst(found, query) });
        }, 300);
        // Typed on: whatever this search finds no longer matters, nor does an Enter pressed for it
        return () => { current = false; clearTimeout(timer); enteredFor.current = null; };
    }, [query]);

    if (!mounted) return null;

    return (
        <CommandDialog
            open={open}
            onOpenChange={(next) => {
                setOpen(next);
                if (!next) { setListTarget(null); enteredFor.current = null; }
            }}
            title={t('dialogTitle')}
            description={t('dialogDescription')}
            className="search-dialog"
            shouldFilter={false}
            value={highlighted}
            onValueChange={setHighlighted}
        >
            <div className="search-field">
                <CommandInput
                    value={searchTerm}
                    onValueChange={setSearchTerm}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && loading && !e.nativeEvent.isComposing) { e.preventDefault(); enteredFor.current = query; }
                    }}
                    placeholder={listTarget ? t('listPlaceholder', { list: listTarget.name }) : t('placeholder')}
                    className="search-input"
                />
                {loading && <Loader2 className="search-loader" />}
            </div>
            <CommandList className="search-list">
                {loading ? (
                    <CommandEmpty className="search-list-empty">{t('searching')}</CommandEmpty>
                ) : stocks?.length === 0 ? (
                    <div className="search-list-indicator">
                        {isSearchMode ? t('noMatch', { query }) : t('noStocks')}
                    </div>
                ) : (
                    <>
                        <div className="search-count">
                            {listTarget
                                ? t.rich('addingTo', { list: listTarget.name, name: (chunks) => <span className="font-semibold">{chunks}</span> })
                                : isSearchMode ? t('results') : t('popular')}
                            <span className="num"> · {stocks?.length || 0}</span>
                        </div>
                        {/* Command items: arrow keys move, Enter opens the stock (or, in list mode, files it) */}
                        {stocks?.map((stock) => (
                            <CommandItem
                                key={stock.symbol}
                                value={stock.symbol}
                                onSelect={() => {
                                    if (modifiedClick.current) { modifiedClick.current = false; return; }
                                    choose(stock);
                                }}
                                className={cn('search-item-link group data-[selected=true]:bg-hover', listTarget && 'pe-2')}
                            >
                                <Link
                                    href={`/stocks/${stock.symbol}`}
                                    tabIndex={-1}
                                    onClick={(e) => {
                                        if (e.metaKey || e.ctrlKey || e.shiftKey) { modifiedClick.current = true; return; }
                                        e.preventDefault(); // the item's onSelect handles a plain click, as it does Enter
                                    }}
                                    className="flex h-full min-w-0 flex-1 items-center gap-3"
                                >
                                    <CompanyLogo ticker={stock.symbol} name={stock.name} size={24} />
                                    <span className="mono w-20 shrink-0 text-[13px] text-brand-ink truncate">{stock.symbol.replace('BINANCE:', '')}</span>
                                    <span className="search-item-name flex-1">{stock.name}</span>
                                    <span className="hidden sm:block text-xs text-faint truncate max-w-40">{[stock.exchange, stock.type].filter(Boolean).join(' · ')}</span>
                                </Link>
                                {listTarget && (
                                    <button
                                        type="button"
                                        onClick={(e) => { e.stopPropagation(); addToList(stock); }}
                                        disabled={adding !== null}
                                        className="pill h-7 shrink-0"
                                        title={t('addTitle', { symbol: stock.symbol, list: listTarget.name })}
                                    >
                                        <Plus className="size-3.5" /> {adding === stock.symbol ? t('adding') : t('add')}
                                    </button>
                                )}
                            </CommandItem>
                        ))}
                    </>
                )}
            </CommandList>
        </CommandDialog>
    )
}
