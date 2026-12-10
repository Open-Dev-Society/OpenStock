"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Loader2, Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { fontVariables } from "@/components/concept/fusion-kit/fonts";
import { searchStocks } from "@/lib/actions/finnhub.actions";
import { addSymbolToList } from "@/lib/actions/watchlist-lists.actions";
import { useDebounce } from "@/hooks/useDebounce";
import { cx, paths } from "@/components/concept/redesign-app/lib";

// The app's search palette (components/SearchCommand.tsx) in the fusion system: same server search, same
// "add to this list" mode, links into the concept pages. One palette is mounted in the frame; buttons open it by event.
const OPEN = "fx-open-search";
type ListTarget = { id: string; name: string };
let requestedList: ListTarget | null = null;

export const openSearch = () => window.dispatchEvent(new Event(OPEN));
export const openSearchForList = (id: string, name: string) => {
  requestedList = { id, name };
  window.dispatchEvent(new Event(OPEN));
};

export function SearchButton({ children, className, title }: { children: ReactNode; className?: string; title?: string }) {
  return (
    <button type="button" onClick={openSearch} className={className} title={title}>
      {children}
    </button>
  );
}

export default function SearchPalette({ initialStocks }: { initialStocks: StockWithWatchlistStatus[] }) {
  const router = useRouter();
  const t = useTranslations("SearchCommand");
  const [open, setOpen] = useState(false);
  const [term, setTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [stocks, setStocks] = useState(initialStocks);
  const [listTarget, setListTarget] = useState<ListTarget | null>(null);
  const [adding, setAdding] = useState<string | null>(null);
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);

  const searching = !!term.trim();
  const shown = searching ? stocks : stocks.slice(0, 10);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setListTarget(null);
        setOpen((v) => !v);
      }
    };
    const onOpen = () => {
      setListTarget(requestedList);
      requestedList = null;
      setOpen(true);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN, onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN, onOpen);
    };
  }, []);

  const run = async () => {
    if (!searching) return setStocks(initialStocks);
    setLoading(true);
    try {
      setStocks(await searchStocks(term.trim()));
    } catch {
      setStocks([]);
    } finally {
      setLoading(false);
    }
  };
  const debounced = useDebounce(run, 300);
  useEffect(() => {
    debounced();
  }, [debounced, term]);
  useEffect(() => setActive(0), [stocks]);

  const close = () => {
    setOpen(false);
    setTerm("");
    setStocks(initialStocks);
    setListTarget(null);
  };

  const add = async (stock: StockWithWatchlistStatus) => {
    if (!listTarget || adding) return;
    setAdding(stock.symbol);
    try {
      const result = await addSymbolToList(listTarget.id, stock.symbol, stock.name);
      if ("error" in result) return void toast.error(result.error);
      toast.success(t("addedToList", { symbol: stock.symbol, list: listTarget.name }));
      router.refresh();
    } catch {
      toast.error(t("addFailed"));
    } finally {
      setAdding(null);
    }
  };

  const pick = (stock: StockWithWatchlistStatus) => {
    if (listTarget) return void add(stock);
    close();
    router.push(paths.stock(stock.symbol));
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!shown.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const next = (active + (e.key === "ArrowDown" ? 1 : -1) + shown.length) % shown.length;
      setActive(next);
      listRef.current?.children[next + 1]?.scrollIntoView({ block: "nearest" });
    }
    if (e.key === "Enter" && shown[active]) {
      e.preventDefault();
      pick(shown[active]);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => (next ? setOpen(true) : close())}>
      <DialogContent showCloseButton={false} className={cx("fusion fa-dialog top-[12vh] translate-y-0 sm:max-w-[600px]", fontVariables)}>
        <DialogTitle className="sr-only">{t("dialogTitle")}</DialogTitle>
        <DialogDescription className="sr-only">{t("dialogDescription")}</DialogDescription>
        <div className="po-mat ok-dotgrid !bg-[var(--accent)]">
          <div className="po-card overflow-hidden">
            <label className="flex items-center gap-3 px-4 py-3 shadow-[inset_0_-1px_0_rgba(0,0,0,0.08)]">
              <span className="rounded-[6px] bg-[var(--tab-track)] px-1.5 py-0.5 font-[family-name:var(--font-mono)] text-[11px] text-[var(--muted)]">⌘K</span>
              <input
                autoFocus
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder={listTarget ? t("listPlaceholder", { list: listTarget.name }) : t("placeholder")}
                aria-label={listTarget ? t("listPlaceholder", { list: listTarget.name }) : t("placeholder")}
                role="combobox"
                aria-expanded={shown.length > 0}
                aria-controls="fx-search-list"
                aria-activedescendant={shown[active] ? `fx-s-${shown[active].symbol}` : undefined}
                autoComplete="off"
                spellCheck={false}
                className="min-w-0 flex-1 bg-transparent font-[family-name:var(--font-data)] text-[19px] font-bold text-black outline-none placeholder:font-[family-name:var(--font-text)] placeholder:text-[15px] placeholder:font-normal placeholder:text-[var(--muted)] focus-visible:!outline-none"
              />
              {loading ? <Loader2 className="size-4 animate-spin text-[var(--muted)] motion-reduce:animate-none" /> : <Search className="size-4 text-[var(--muted)]" />}
            </label>
            <div className="max-h-[min(420px,60vh)] overflow-y-auto">
              {loading && searching ? (
                <p className="ok-meta px-4 py-6">{t("searching")}</p>
              ) : shown.length === 0 ? (
                <p className="ok-meta px-4 py-6">{searching ? t("noMatch", { query: term.trim() }) : t("noStocks")}</p>
              ) : (
                <ul ref={listRef} id="fx-search-list" role="listbox" aria-label={t("results")}>
                  <li className="ok-axis px-4 pb-1 pt-3" role="presentation">
                    {listTarget ? t.rich("addingTo", { list: listTarget.name, name: (c) => <span className="text-black">{c}</span> }) : searching ? t("results") : t("popular")}
                    <span className="po-num"> · {shown.length}</span>
                  </li>
                  {shown.map((stock, i) => (
                    <li key={stock.symbol} id={`fx-s-${stock.symbol}`} role="option" aria-selected={i === active} className={cx("flex items-center gap-1 pe-2", i === active && "bg-[var(--tint-1)]")} onMouseEnter={() => setActive(i)}>
                      <Link
                        href={paths.stock(stock.symbol)}
                        tabIndex={-1}
                        onClick={(e) => {
                          if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                          e.preventDefault();
                          pick(stock);
                        }}
                        className="group flex min-w-0 flex-1 items-center gap-3 px-4 py-2.5"
                      >
                        <span className="w-20 shrink-0 truncate font-[family-name:var(--font-mono)] text-[13px] text-[var(--accent)]">{stock.symbol}</span>
                        <span dir="auto" className="ok-ui min-w-0 flex-1 truncate">{stock.name}</span>
                        <span className="ok-meta hidden max-w-40 truncate !text-[12px] sm:block">{[stock.exchange, stock.type].filter(Boolean).join(" · ")}</span>
                        {!listTarget && <ArrowUpRight className="size-4 text-[var(--muted)] opacity-0 transition-opacity group-hover:opacity-100 rtl:-scale-x-100" />}
                      </Link>
                      {listTarget && (
                        <button type="button" onClick={() => add(stock)} disabled={adding !== null} className="fa-btn fa-btn-soft !min-h-8 !px-3 !text-[13px]" title={t("addTitle", { symbol: stock.symbol, list: listTarget.name })}>
                          <Plus /> {adding === stock.symbol ? t("adding") : t("add")}
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
