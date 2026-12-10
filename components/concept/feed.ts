'use client';

// The simulated feed both views share, so switching views keeps prices and the chosen stock.
import { useEffect, useRef, useState } from 'react';
import { ALL, SECTORS, TAPE, rng } from './data';

export type Quote = { price: number; prev: number; open: number; high: number; low: number; vol: number; hist: number[]; dir: number; seq: number };
export type TapeQuote = { price: number; chg: number; dir: number; seq: number; hist: number[] };
export type Feed = { quotes: Record<string, Quote>; tape: Record<string, TapeQuote>; heat: Record<string, number> };

export const pctOf = (q: Quote) => (q.price / q.prev - 1) * 100;

function initQuotes() {
    const r = rng(7);
    const q: Record<string, Quote> = {};
    for (const i of ALL) {
        const chg = (r() - 0.45) * 0.06;
        const prev = i.price / (1 + chg);
        const hist = [i.price];
        for (let k = 0; k < 59; k++) hist.unshift(hist[0] * (1 + (r() - 0.5) * 0.004));
        const open = prev * (1 + (r() - 0.5) * 0.01);
        q[i.sym] = { price: i.price, prev, open, high: Math.max(open, ...hist), low: Math.min(open, ...hist), vol: i.vol * 1e6 * (0.5 + r() * 0.4), hist, dir: 0, seq: 0 };
    }
    return q;
}

function initTape() {
    const r = rng(11);
    return Object.fromEntries(TAPE.map((t) => {
        const hist = [t.price];
        for (let k = 0; k < 47; k++) hist.unshift(hist[0] * (1 + (r() - 0.5) * 0.002));
        return [t.sym, { price: t.price, chg: (r() - 0.45) * 2.4, dir: 0, seq: 0, hist }];
    })) as Record<string, TapeQuote>;
}

function initHeat() {
    const r = rng(23);
    return Object.fromEntries(SECTORS.flatMap((s) => s.stocks.map(([sym]) => [sym, (r() - 0.42) * 6]))) as Record<string, number>;
}

export function useFeed(): Feed {
    const [quotes, setQuotes] = useState(initQuotes);
    const [tape, setTape] = useState(initTape);
    const [heat, setHeat] = useState(initHeat);
    const r = useRef(rng(99));
    useEffect(() => {
        const id = setInterval(() => {
            const rand = r.current;
            setQuotes((prev) => {
                const next = { ...prev };
                for (const i of ALL) {
                    if (rand() > 0.62) continue;
                    const q = prev[i.sym];
                    const sigma = i.sym === 'BTC' ? 0.0026 : 0.0014;
                    const p = q.price * (1 + (rand() - 0.5) * 2 * sigma);
                    next[i.sym] = { ...q, price: p, high: Math.max(q.high, p), low: Math.min(q.low, p), vol: q.vol + i.vol * 1e3 * rand() * 4, hist: [...q.hist.slice(-59), p], dir: p >= q.price ? 1 : -1, seq: q.seq + 1 };
                }
                return next;
            });
            setTape((prev) => {
                const next = { ...prev };
                for (const t of TAPE) {
                    if (rand() > 0.5) continue;
                    const d = (rand() - 0.5) * 2 * 0.0006;
                    const o = prev[t.sym];
                    const p = o.price * (1 + d);
                    next[t.sym] = { price: p, chg: o.chg + d * 100, dir: d >= 0 ? 1 : -1, seq: o.seq + 1, hist: [...o.hist.slice(-47), p] };
                }
                return next;
            });
            setHeat((prev) => {
                const next = { ...prev };
                for (const k of Object.keys(next)) if (rand() < 0.3) next[k] = Math.max(-6, Math.min(6, next[k] + (rand() - 0.5) * 0.24));
                return next;
            });
        }, 1000);
        return () => clearInterval(id);
    }, []);
    return { quotes, tape, heat };
}

// Rendered after mount only: server and browser clocks differ
export function useNow(ms = 1000) {
    const [now, setNow] = useState<Date | null>(null);
    useEffect(() => {
        setNow(new Date());
        const id = setInterval(() => setNow(new Date()), ms);
        return () => clearInterval(id);
    }, [ms]);
    return now;
}

// Hour, minute and weekday in a time zone
export function zoned(now: Date, timeZone: string) {
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', weekday: 'short', hourCycle: 'h23' }).formatToParts(now);
    const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
    return { hh: get('hour'), mm: get('minute'), mins: +get('hour') * 60 + +get('minute'), wd: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday')) };
}

// "US market open · closes in 2h 10m" or "closed · opens in 5h 40m"
export function usStatus(now: Date) {
    const { mins, wd } = zoned(now, 'America/New_York');
    const OPEN = 9 * 60 + 30, CLOSE = 16 * 60;
    const weekday = wd >= 1 && wd <= 5;
    if (weekday && mins >= OPEN && mins < CLOSE) return { open: true, left: CLOSE - mins };
    let days = 0;
    let d = wd;
    if (!(weekday && mins < OPEN)) { do { d = (d + 1) % 7; days += 1; } while (d === 0 || d === 6); }
    return { open: false, left: days * 1440 + OPEN - mins };
}

export const span = (m: number) => (m >= 1440 ? `${Math.floor(m / 1440)}d ${Math.floor((m % 1440) / 60)}h` : `${Math.floor(m / 60)}h ${m % 60}m`);
