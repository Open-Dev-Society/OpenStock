'use client';

// What the real app saves to your account, kept in this browser for the concept:
// a starred watchlist (50 max), up to 10 named lists of 50, alerts, open stock tabs,
// the chosen market, pinned indicators and the language. Both views share it.
import { useCallback, useEffect, useState } from 'react';
import type { MarketId } from './data';
import type { IndicatorId } from './indicators';

export type AlertKind = 'above' | 'below' | 'cross-up' | 'cross-down';
export type Alert = { id: string; sym: string; kind: AlertKind; value?: number; ma?: 20 | 50 | 100 | 200; status: 'active' | 'triggered'; at?: number };
export type NamedList = { id: string; name: string; syms: string[] };
export type Lang = 'en' | 'pl' | 'ar';
export type Workspace = {
    starred: string[]; lists: NamedList[]; alerts: Alert[]; tabs: string[]; market: MarketId; indicators: IndicatorId[]; lang: Lang;
};

export const LIMITS = { starred: 50, lists: 10, perList: 50 };
const KEY = 'openstock:concept-ws';

const SEED: Workspace = {
    starred: ['NVDA', 'AAPL', 'MSFT', 'AMZN', 'GOOGL', 'META', 'TSLA', 'AVGO', 'JPM', 'AMD', 'RELIANCE', 'SAP', '7203', 'PKO', '2222', 'BTC'],
    lists: [
        { id: 'ai', name: 'AI and chips', syms: ['NVDA', 'AMD', 'AVGO', 'MSFT'] },
        { id: 'div', name: 'Dividend picks', syms: ['JPM', 'ALV', 'CBA', 'RY', 'DTE'] },
        { id: 'em', name: 'Emerging markets', syms: ['RELIANCE', 'TCS', '2222', '1120', 'PKO'] },
    ],
    alerts: [
        { id: 'a1', sym: 'NVDA', kind: 'above', value: 135, status: 'active' },
        { id: 'a2', sym: 'AAPL', kind: 'cross-up', ma: 50, status: 'active' },
        { id: 'a3', sym: 'TSLA', kind: 'below', value: 330, status: 'active' },
        { id: 'a4', sym: 'BTC', kind: 'cross-down', ma: 200, status: 'triggered', at: 0 },
    ],
    tabs: ['NVDA', 'AAPL', 'BTC'],
    market: 'us',
    indicators: ['SMA', 'RSI'],
    lang: 'en',
};

export function useWorkspace() {
    const [ws, setWs] = useState<Workspace>(SEED);
    // Loaded after mount, so server and first client render match
    useEffect(() => {
        try {
            const saved = localStorage.getItem(KEY);
            if (saved) setWs({ ...SEED, ...JSON.parse(saved) });
        } catch { /* a broken entry just means the seed */ }
    }, []);
    const update = useCallback((f: (w: Workspace) => Workspace) => {
        setWs((w) => {
            const next = f(w);
            try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode */ }
            return next;
        });
    }, []);

    const actions = {
        toggleStar: (sym: string) => update((w) => ({ ...w, starred: w.starred.includes(sym) ? w.starred.filter((s) => s !== sym) : w.starred.length >= LIMITS.starred ? w.starred : [...w.starred, sym] })),
        addToList: (id: string, sym: string) => update((w) => ({ ...w, lists: w.lists.map((l) => (l.id === id && !l.syms.includes(sym) && l.syms.length < LIMITS.perList ? { ...l, syms: [...l.syms, sym] } : l)) })),
        removeFromList: (id: string, sym: string) => update((w) => ({ ...w, lists: w.lists.map((l) => (l.id === id ? { ...l, syms: l.syms.filter((s) => s !== sym) } : l)) })),
        createList: (name: string) => {
            const id = `l${Date.now().toString(36)}`;
            update((w) => (w.lists.length >= LIMITS.lists ? w : { ...w, lists: [...w.lists, { id, name: name.trim() || 'New list', syms: [] }] }));
            return id;
        },
        deleteList: (id: string) => update((w) => ({ ...w, lists: w.lists.filter((l) => l.id !== id) })),
        addAlert: (a: Omit<Alert, 'id' | 'status'>) => update((w) => ({ ...w, alerts: [{ ...a, id: `a${Date.now().toString(36)}`, status: 'active' }, ...w.alerts] })),
        removeAlert: (id: string) => update((w) => ({ ...w, alerts: w.alerts.filter((a) => a.id !== id) })),
        triggerAlert: (id: string) => update((w) => ({ ...w, alerts: w.alerts.map((a) => (a.id === id ? { ...a, status: 'triggered', at: Date.now() } : a)) })),
        openTab: (sym: string) => update((w) => ({ ...w, tabs: w.tabs.includes(sym) ? w.tabs : [...w.tabs, sym].slice(-8) })),
        closeTab: (sym: string) => update((w) => ({ ...w, tabs: w.tabs.filter((s) => s !== sym) })),
        setMarket: (market: MarketId) => update((w) => ({ ...w, market })),
        toggleIndicator: (id: IndicatorId) => update((w) => ({ ...w, indicators: w.indicators.includes(id) ? w.indicators.filter((x) => x !== id) : [...w.indicators, id] })),
        setLang: (lang: Lang) => update((w) => ({ ...w, lang })),
    };
    return { ws, ...actions };
}
export type WorkspaceApi = ReturnType<typeof useWorkspace>;

export const alertText = (a: Alert, ccy = '$') =>
    a.kind === 'above' ? `Price rises above ${ccy}${a.value}` : a.kind === 'below' ? `Price falls below ${ccy}${a.value}` : `Price crosses ${a.kind === 'cross-up' ? 'above' : 'below'} its ${a.ma}-day average`;
