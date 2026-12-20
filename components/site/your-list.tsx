"use client";

// The visitor's own list, without an account: names only, never prices. Kept in this browser (localStorage), shown in
// one bar pinned to the bottom, whose button is the way to a real watchlist.

import { useEffect, useSyncExternalStore, type RefObject } from "react";

import { Button } from "./controls";
import { CloseIcon, StarIcon } from "./icons";
import { LINKS } from "./links";
import { useSignedIn } from "./signed-in";
import { MAX, parseList, type Starred } from "./star-list";

const KEY = "openstock:list";
type State = { readonly list: ReadonlyArray<Starred>; readonly covered: boolean };
const EMPTY: State = { list: [], covered: false };

let state: State = EMPTY;
let loaded = false;
let bar: HTMLElement | null = null;
const listeners = new Set<() => void>();

const set = (next: State) => {
  state = next;
  listeners.forEach((each) => each());
};
const load = () => {
  if (loaded) return;
  loaded = true;
  try {
    state = { ...state, list: parseList(window.localStorage.getItem(KEY)) };
  } catch {
    // A browser that keeps nothing starts with an empty list.
  }
};
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
const snapshot = () => {
  load();
  return state;
};
const save = (list: ReadonlyArray<Starred>) => {
  set({ ...state, list });
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // Kept for this visit only.
  }
};

export const addToList = (company: Starred) => {
  load();
  if (state.list.length < MAX && !state.list.some((each) => each.symbol === company.symbol)) save([...state.list, { symbol: company.symbol, name: company.name }]);
};
export const removeFromList = (symbol: string) => {
  load();
  save(state.list.filter((each) => each.symbol !== symbol));
};

/** The visitor's list, in the order they starred it. Empty on the server and while the page hydrates. */
export function useYourList() {
  const { list } = useSyncExternalStore(subscribe, snapshot, () => EMPTY);
  return { list, has: (symbol: string) => list.some((each) => each.symbol === symbol), add: addToList, remove: removeFromList };
}

/** While this element is on screen the bar steps aside: for the section that shows the list itself. */
export function useCoverBar(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const element = ref.current;
    if (element === null) return;
    const watch = new IntersectionObserver(([entry]) => set({ ...state, covered: entry?.isIntersecting === true }), { rootMargin: "0px 0px -20% 0px" });
    watch.observe(element);
    return () => {
      watch.disconnect();
      set({ ...state, covered: false });
    };
  }, [ref]);
}

/** Lifts a copy of a row, which travels in an arc into the bar (600ms). Nothing moves with motion reduced. */
export function flyToBar(row: HTMLElement) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const from = row.getBoundingClientRect();
  const left = (bar?.getBoundingClientRect().left ?? 16) + 104;
  const dx = left - from.left;
  const dy = window.innerHeight - 44 - from.top;
  const shell = document.createElement("div");
  const copy = row.cloneNode(true) as HTMLElement;
  shell.setAttribute("aria-hidden", "true");
  shell.inert = true;
  Object.assign(shell.style, { position: "fixed", zIndex: "60", left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px`, pointerEvents: "none" });
  Object.assign(copy.style, { width: "100%", height: "100%", background: "var(--surface)", outline: "1px solid var(--accent)", transformOrigin: "left center", listStyle: "none" });
  shell.append(copy);
  // Inside the site's own wrapper, or the copy would lose its typeface and colours
  (row.closest(".os-site") ?? document.body).append(shell);
  // Across at one pace, up then down at another: the two together draw the arc.
  shell.animate([{ transform: "translateX(0)" }, { transform: `translateX(${dx}px)` }], { duration: 600, easing: "cubic-bezier(0.4, 0, 0.6, 1)", fill: "forwards" });
  copy
    .animate(
      [
        { transform: "translateY(0) scale(1)", opacity: 1, easing: "cubic-bezier(0.2, 0.7, 0.4, 1)" },
        { transform: "translateY(-40px) scale(0.92)", opacity: 1, offset: 0.3, easing: "cubic-bezier(0.5, 0, 0.8, 0.6)" },
        { transform: `translateY(${dy}px) scale(0.3)`, opacity: 0.2 },
      ],
      { duration: 600, fill: "forwards" },
    )
    .finished.catch(() => undefined)
    .finally(() => shell.remove());
}

/** The star on a company's row. Give it the row it sits in and pressing it sends a copy of that row to the bar. */
export function StarButton({ symbol, name, row, className = "" }: { readonly symbol: string; readonly name: string; readonly row?: RefObject<HTMLElement | null>; readonly className?: string }) {
  const list = useYourList();
  const on = list.has(symbol);
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? `Remove ${name} from your list` : `Add ${name} to your list`}
      onClick={() => {
        if (on) return list.remove(symbol);
        if (row?.current) flyToBar(row.current);
        list.add({ symbol, name });
      }}
      className={`grid size-10 shrink-0 cursor-pointer place-items-center transition-[color,transform] duration-[var(--dur-short)] active:scale-90 motion-reduce:transition-none ${on ? "text-[var(--accent)]" : "text-[var(--muted)] hover:text-[var(--accent)]"} ${className}`}
    >
      <StarIcon filled={on} />
    </button>
  );
}

/** The bar itself. SiteHeader mounts it once for the whole page: no other section does. */
export function YourListBar() {
  const { list, remove } = useYourList();
  const signedIn = useSignedIn();
  const covered = useSyncExternalStore(subscribe, () => snapshot().covered, () => false);
  const shown = list.length > 0 && !covered;
  return (
    <>
      <p className="sr-only" role="status">
        {list.length === 0 ? "" : `Your list: ${list.length} ${list.length === 1 ? "company" : "companies"}`}
      </p>
      <aside
        aria-label="Your list"
        inert={!shown}
        className={`fixed inset-x-0 bottom-0 z-40 border-t border-[var(--line-strong)] bg-[var(--paper)] transition-[translate,visibility] duration-[var(--dur-base)] ease-[var(--ease-out)] motion-reduce:transition-none ${shown ? "visible translate-y-0" : "invisible translate-y-full"}`}
      >
        <div
          ref={(element) => {
            bar = element;
          }}
          className="os-container flex h-[var(--bar-h)] items-center gap-3 ps-[var(--cell)]"
        >
          <span className="os-label shrink-0 font-medium">Your list</span>
          <ul className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto [scrollbar-width:none]">
            {list.map(({ symbol, name }) => (
              <li key={symbol} className="shrink-0">
                <button type="button" onClick={() => remove(symbol)} aria-label={`Remove ${name} from your list`} className="os-chip cursor-pointer transition-colors duration-[var(--dur-short)] hover:bg-[var(--tint-strong)]">
                  {symbol}
                  <CloseIcon className="size-3 text-[var(--muted)]" />
                </button>
              </li>
            ))}
          </ul>
          <Button href={signedIn ? LINKS.watchlist : LINKS.getStarted} size="small" className="shrink-0">
            {signedIn ? "Your watchlist" : "Get started free"}
          </Button>
        </div>
      </aside>
    </>
  );
}
