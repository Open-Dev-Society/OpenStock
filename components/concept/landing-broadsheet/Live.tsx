'use client';

import { useEffect, useState } from 'react';
import { SimplePreview, useTicks } from '@/components/concept/landing/Preview';
import TerminalPlate from './TerminalPlate';
import '@/components/concept/landing/landing.css';

// Client islands of the broadsheet: anything that depends on the reader's clock, plus the live product plate.

const useNow = (everyMs: number) => {
    const [now, setNow] = useState<Date | null>(null);
    useEffect(() => {
        setNow(new Date());
        const id = setInterval(() => setNow(new Date()), everyMs);
        return () => clearInterval(id);
    }, [everyMs]);
    return now;
};

// ponytail: issue numbers count days since the first changelog release (Oct 2025), not printed issues
const FIRST_ISSUE = new Date(2025, 9, 1);
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

export function EditionDate() {
    const now = useNow(60_000);
    return (
        <time dateTime={now?.toISOString().slice(0, 10)} className="bs-date">
            {now ? now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }) : ' '}
        </time>
    );
}

export function EditionNumber() {
    const now = useNow(60_000);
    if (!now) return <span>&nbsp;</span>;
    const vol = ROMAN[now.getFullYear() - FIRST_ISSUE.getFullYear()] ?? String(now.getFullYear() - 2024);
    const no = Math.floor((now.getTime() - FIRST_ISSUE.getTime()) / 864e5) + 1;
    return <span>Vol. {vol} · No. {no.toLocaleString('en-US')}</span>;
}

// ---------- Market conditions: regular exchange hours in each market's own time zone ----------

type Hours = { open: number; close: number; days: number[]; tz: string };
type Market = { name: string; venue: string; hours: Hours | 'always' | 'fx' };

const WEEK = [1, 2, 3, 4, 5];
// ponytail: regular sessions only; exchange holidays and half days aren't modelled
const MARKETS: Market[] = [
    { name: 'New York', venue: 'NYSE · Nasdaq', hours: { open: 570, close: 960, days: WEEK, tz: 'America/New_York' } },
    { name: 'Toronto', venue: 'TSX', hours: { open: 570, close: 960, days: WEEK, tz: 'America/Toronto' } },
    { name: 'Frankfurt', venue: 'Xetra', hours: { open: 540, close: 1050, days: WEEK, tz: 'Europe/Berlin' } },
    { name: 'Warsaw', venue: 'GPW', hours: { open: 540, close: 1020, days: WEEK, tz: 'Europe/Warsaw' } },
    { name: 'Riyadh', venue: 'Tadawul', hours: { open: 600, close: 900, days: [0, 1, 2, 3, 4], tz: 'Asia/Riyadh' } },
    { name: 'Mumbai', venue: 'NSE · BSE', hours: { open: 555, close: 930, days: WEEK, tz: 'Asia/Kolkata' } },
    { name: 'Sydney', venue: 'ASX', hours: { open: 600, close: 960, days: WEEK, tz: 'Australia/Sydney' } },
    { name: 'Forex', venue: '24 hours, weekdays', hours: 'fx' },
    { name: 'Crypto', venue: 'Around the clock', hours: 'always' },
];

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function clockIn(tz: string, now: Date) {
    const parts = Object.fromEntries(
        new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
            .formatToParts(now).map((p) => [p.type, p.value]),
    );
    return { day: DAYS.indexOf(parts.weekday), min: Number(parts.hour) * 60 + Number(parts.minute), label: `${parts.hour}:${parts.minute}` };
}

const hm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

export function marketState(m: Market, now: Date): { open: boolean; note: string; local: string } {
    if (m.hours === 'always') return { open: true, note: 'Always open', local: '24 h' };
    if (m.hours === 'fx') {
        const c = clockIn('America/New_York', now);
        const open = !(c.day === 6 || (c.day === 5 && c.min >= 1020) || (c.day === 0 && c.min < 1020));
        return { open, note: open ? 'Closes Fri 17:00' : 'Opens Sun 17:00', local: `${c.label} NY` };
    }
    const c = clockIn(m.hours.tz, now);
    const open = m.hours.days.includes(c.day) && c.min >= m.hours.open && c.min < m.hours.close;
    return { open, note: open ? `Closes ${hm(m.hours.close)}` : `Opens ${hm(m.hours.open)}`, local: c.label };
}

const Sun = () => (
    <svg viewBox="0 0 16 16" className="bs-wx" aria-hidden>
        <circle cx="8" cy="8" r="3" fill="currentColor" />
        {Array.from({ length: 8 }, (_, i) => {
            const a = (i * Math.PI) / 4;
            return <line key={i} x1={8 + Math.cos(a) * 5} y1={8 + Math.sin(a) * 5} x2={8 + Math.cos(a) * 7} y2={8 + Math.sin(a) * 7} stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />;
        })}
    </svg>
);
const Moon = () => (
    <svg viewBox="0 0 16 16" className="bs-wx" aria-hidden>
        <path d="M10.5 2.2a6 6 0 1 0 3.3 9.6A5 5 0 0 1 10.5 2.2Z" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
);

export function MarketConditions() {
    const now = useNow(30_000);
    const states = now ? MARKETS.map((m) => ({ m, s: marketState(m, now) })) : null;
    const trading = states?.filter((x) => x.s.open).length;
    return (
        <section aria-labelledby="bs-wx" className="bs-box">
            <h2 id="bs-wx" className="bs-boxhead">Market conditions</h2>
            <p className="bs-forecast">
                {states ? <><strong>{trading} of 9</strong> markets trading{trading === 9 ? '. Fair everywhere.' : trading! >= 5 ? '. Mostly fair.' : trading! >= 2 ? '. Patchy sun.' : '. Clear night.'}</> : ' '}
            </p>
            <table className="bs-wxtable">
                <caption className="sr-only">Which markets are open now, by local exchange time</caption>
                <thead><tr><th scope="col">Market</th><th scope="col">Local</th><th scope="col">Now</th></tr></thead>
                <tbody>
                    {MARKETS.map((m, i) => {
                        const s = states?.[i].s;
                        return (
                            <tr key={m.name} data-open={s?.open}>
                                <th scope="row">{m.name}<span>{m.venue}</span></th>
                                <td className="bs-num">{s?.local ?? ' '}</td>
                                <td>
                                    {s && <span className="bs-cond">{s.open ? <Sun /> : <Moon />}<span>{s.open ? 'Open' : 'Closed'}<small>{s.note}</small></span></span>}
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
            <p className="bs-fine">Regular sessions in each exchange&apos;s own time zone. Holidays not shown.</p>
        </section>
    );
}

// Compact version for the masthead ear
export function EarConditions() {
    const now = useNow(30_000);
    const n = now ? MARKETS.filter((m) => marketState(m, now).open).length : null;
    return <span className="bs-num">{n === null ? ' ' : `${n} of 9 markets open`}</span>;
}

// ---------- The lead photograph: the real product, live on simulated data ----------

const PLATES = [
    { id: 'terminal', label: 'Terminal', caption: 'The Terminal view: watchlist, chart, sentiment and AI-rated news in dense panes, for people who live on the keyboard.' },
    { id: 'simple', label: 'Simple', caption: 'The Simple view: one price, one chart and your watchlist, for everyone else.' },
] as const;

export function LeadPlate() {
    const ticks = useTicks();
    const [plate, setPlate] = useState<(typeof PLATES)[number]['id']>('terminal');
    const current = PLATES.find((p) => p.id === plate)!;
    return (
        <figure className="bs-plate">
            <div className="bs-window">
                <div className="bs-titlebar" aria-hidden>
                    <span>OpenStock</span>
                    <span>{current.label} view</span>
                    <span>Illustrative data</span>
                </div>
                <div key={plate} className="bs-plate-swap">
                    {plate === 'terminal' ? <TerminalPlate ticks={ticks} /> : <SimplePreview ticks={ticks} />}
                </div>
            </div>
            <figcaption className="bs-caption">
                <span className="bs-plates" role="group" aria-label="Choose a view">
                    {PLATES.map((p, i) => (
                        <button key={p.id} type="button" aria-pressed={p.id === plate} onClick={() => setPlate(p.id)}>
                            Plate {String.fromCharCode(65 + i)} · {p.label}
                        </button>
                    ))}
                </span>
                <span className="bs-caption-text">{current.caption} Prices are simulated.</span>
            </figcaption>
        </figure>
    );
}
