'use client';

import { useEffect, useState } from 'react';
import { ALL, dpFor, fmt, rng } from '../data';

// Illustrative prices on top of the concept's simulated instruments
export const BY_SYM = Object.fromEntries(ALL.map((i) => [i.sym, i]));
export const WATCH = ['NVDA', 'AAPL', 'MSFT', 'TSLA', 'RELIANCE', 'SAP', 'PKO', '2222', 'BTC'];

export type Quote = { price: number; chg: number; dir: number; seq: number };
export type Quotes = Record<string, Quote>;

export const reducedMotion = () => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export function useFeed() {
    const [quotes, setQuotes] = useState<Quotes>(() => {
        const r = rng(5);
        return Object.fromEntries(WATCH.map((s) => [s, { price: BY_SYM[s].price, chg: (r() - 0.4) * 4, dir: 0, seq: 0 }]));
    });
    useEffect(() => {
        if (reducedMotion()) return;
        const r = rng(41);
        const id = setInterval(() => setQuotes((prev) => {
            const next = { ...prev };
            for (const s of WATCH) {
                if (r() > 0.4) continue;
                const d = (r() - 0.5) * 0.0022;
                const o = prev[s];
                next[s] = { price: o.price * (1 + d), chg: o.chg + d * 100, dir: d >= 0 ? 1 : -1, seq: o.seq + 1 };
            }
            return next;
        }), 1100);
        return () => clearInterval(id);
    }, []);
    return quotes;
}

export const money = (sym: string, p: number) => `${BY_SYM[sym].ccy}${fmt(p, dpFor(p))}`;
