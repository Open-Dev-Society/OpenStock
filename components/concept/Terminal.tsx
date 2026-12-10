'use client';

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import MainChart from './MainChart';
import { CLOCKS, COMMANDS, HEADLINES, SECTORS, TAPE, UNIVERSE, dpFor, fmt, hash, pct, rng, type Tf } from './data';

type Quote = { price: number; prev: number; open: number; high: number; low: number; vol: number; hist: number[]; dir: number; seq: number };
type PanelId = 'wl' | 'chart' | 'des' | 'heat' | 'news' | 'mv';

const pctOf = (q: Quote) => (q.price / q.prev - 1) * 100;

// ---------- simulated feed ----------

function initQuotes() {
    const r = rng(7);
    const q: Record<string, Quote> = {};
    for (const i of UNIVERSE) {
        const chg = (r() - 0.45) * 0.06;
        const prev = i.price / (1 + chg);
        const hist = [i.price];
        for (let k = 0; k < 59; k++) hist.unshift(hist[0] * (1 + (r() - 0.5) * 0.004));
        q[i.sym] = { price: i.price, prev, open: prev * (1 + (r() - 0.5) * 0.01), high: Math.max(...hist), low: Math.min(...hist), vol: i.vol * 1e6 * (0.5 + r() * 0.4), hist, dir: 0, seq: 0 };
    }
    return q;
}
const initTape = () => {
    const r = rng(11);
    return Object.fromEntries(TAPE.map((t) => [t.sym, { price: t.price, chg: (r() - 0.45) * 2.4, dir: 0, seq: 0 }]));
};
const initHeat = () => {
    const r = rng(23);
    return Object.fromEntries(SECTORS.flatMap((s) => s.stocks.map(([sym]) => [sym, (r() - 0.42) * 6])));
};

function useFeed() {
    const [quotes, setQuotes] = useState(initQuotes);
    const [tape, setTape] = useState(initTape);
    const [heat, setHeat] = useState(initHeat);
    const r = useRef(rng(99));
    useEffect(() => {
        const id = setInterval(() => {
            const rand = r.current;
            setQuotes((prev) => {
                const next = { ...prev };
                for (const i of UNIVERSE) {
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
                    next[t.sym] = { price: o.price * (1 + d), chg: o.chg + d * 100, dir: d >= 0 ? 1 : -1, seq: o.seq + 1 };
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
function useNow(ms = 1000) {
    const [now, setNow] = useState<Date | null>(null);
    useEffect(() => {
        setNow(new Date());
        const id = setInterval(() => setNow(new Date()), ms);
        return () => clearInterval(id);
    }, [ms]);
    return now;
}

// ---------- small pieces ----------

// Keyed by tick, so each move replays the flash
const Flash = ({ seq, dir, children, className }: { seq: number; dir: number; children: ReactNode; className?: string }) => (
    <span key={seq} className={cn('rounded-[3px] px-1 -mx-1', seq > 0 && (dir > 0 ? 'tick-up' : 'tick-down'), className)}>{children}</span>
);

function Spark({ data, up, w = 72, h = 22 }: { data: number[]; up: boolean; w?: number; h?: number }) {
    const min = Math.min(...data), max = Math.max(...data), span = max - min || 1;
    const pts = data.map((v, i) => [(i / (data.length - 1)) * w, h - 2 - ((v - min) / span) * (h - 4)]);
    const line = pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
    const color = up ? 'var(--up)' : 'var(--down)';
    return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="shrink-0 overflow-visible" aria-hidden>
            <polygon points={`0,${h} ${line} ${w},${h}`} fill={color} opacity={0.1} />
            <polyline points={line} fill="none" stroke={color} strokeWidth={1.25} strokeLinejoin="round" />
            <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r={1.8} fill={color} />
        </svg>
    );
}

const Chg = ({ v, className }: { v: number; className?: string }) => (
    <span className={cn('font-mono tabular-nums', v >= 0 ? 'text-[var(--up)]' : 'text-[var(--down)]', className)}>{pct(v)}</span>
);

function Panel({ id, code, title, right, active, className, children }: { id: PanelId; code: string; title: string; right?: ReactNode; active: boolean; className?: string; children: ReactNode }) {
    return (
        <section id={`panel-${id}`} data-active={active} aria-label={title} className={cn('term-panel relative flex min-h-0 flex-col bg-[var(--page)]', className)}>
            <header className="flex h-8 shrink-0 items-center gap-2 border-b border-[color-mix(in_oklch,var(--line)_70%,transparent)] px-3">
                <span className="rounded-[4px] bg-[var(--brand-soft)] px-1.5 py-px font-mono text-[10px] font-semibold tracking-wider text-[var(--brand-ink)]">{code}</span>
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[var(--muted)]">{title}</h2>
                <div className="ml-auto flex items-center gap-1">{right}</div>
            </header>
            <div className="relative min-h-0 flex-1">{children}</div>
        </section>
    );
}

const Seg = <T extends string>({ value, options, onChange, label }: { value: T; options: readonly T[]; onChange: (v: T) => void; label: string }) => (
    <div role="radiogroup" aria-label={label} className="flex rounded-[6px] bg-[var(--card)] p-0.5">
        {options.map((o) => (
            <button key={o} role="radio" aria-checked={o === value} onClick={() => onChange(o)}
                className={cn('rounded-[4px] px-2 py-0.5 font-mono text-[10px] font-semibold transition-colors', o === value ? 'bg-[var(--hover)] text-[var(--text)]' : 'text-[var(--faint)] hover:text-[var(--muted)]')}>
                {o}
            </button>
        ))}
    </div>
);

// ---------- squarified treemap ----------

type Rect = { x: number; y: number; w: number; h: number };
function squarify<T extends { weight: number }>(items: T[], box: Rect): (T & Rect)[] {
    const total = items.reduce((s, i) => s + i.weight, 0);
    if (!total || box.w <= 0 || box.h <= 0) return [];
    const scale = (box.w * box.h) / total;
    const rest = [...items].sort((a, b) => b.weight - a.weight).map((i) => ({ item: i, a: i.weight * scale }));
    const out: (T & Rect)[] = [];
    const r = { ...box };
    const worst = (row: { a: number }[], side: number) => {
        const s = row.reduce((x, i) => x + i.a, 0);
        const max = Math.max(...row.map((i) => i.a)), min = Math.min(...row.map((i) => i.a));
        return Math.max((side * side * max) / (s * s), (s * s) / (side * side * min));
    };
    const lay = (row: { item: T; a: number }[]) => {
        const s = row.reduce((x, i) => x + i.a, 0);
        if (r.w >= r.h) {
            const cw = s / r.h;
            let y = r.y;
            for (const i of row) { const h = i.a / cw; out.push({ ...i.item, x: r.x, y, w: cw, h }); y += h; }
            r.x += cw; r.w -= cw;
        } else {
            const rh = s / r.w;
            let x = r.x;
            for (const i of row) { const w = i.a / rh; out.push({ ...i.item, x, y: r.y, w, h: rh }); x += w; }
            r.y += rh; r.h -= rh;
        }
    };
    let row: typeof rest = [];
    while (rest.length) {
        const side = Math.min(r.w, r.h);
        if (!row.length || worst([...row, rest[0]], side) <= worst(row, side)) row.push(rest.shift()!);
        else { lay(row); row = []; }
    }
    if (row.length) lay(row);
    return out;
}

function Heatmap({ heat, onPick }: { heat: Record<string, number>; onPick: (sym: string) => void }) {
    const el = useRef<HTMLDivElement>(null);
    const [size, setSize] = useState({ w: 0, h: 0 });
    useLayoutEffect(() => {
        if (!el.current) return;
        const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
        ro.observe(el.current);
        return () => ro.disconnect();
    }, []);
    const sectors = useMemo(
        () => squarify(SECTORS.map((s) => ({ ...s, weight: s.stocks.reduce((a, [, w]) => a + w, 0) })), { x: 0, y: 0, ...size }),
        [size],
    );
    const known = new Set(UNIVERSE.map((u) => u.sym));
    return (
        <div ref={el} className="absolute inset-1.5">
            {sectors.map((s) => {
                const head = s.h > 40 ? 15 : 0;
                const cells = squarify(s.stocks.map(([sym, weight]) => ({ sym, weight })), { x: 0, y: head, w: s.w, h: s.h - head });
                return (
                    <div key={s.name} className="absolute overflow-hidden" style={{ left: s.x, top: s.y, width: s.w, height: s.h }}>
                        {head > 0 && <p className="truncate px-1 text-[9px] font-semibold uppercase leading-[15px] tracking-[0.1em] text-[var(--faint)]">{s.name}</p>}
                        {cells.map((c) => {
                            const v = heat[c.sym] ?? 0;
                            const t = Math.min(Math.abs(v) / 3.5, 1);
                            const bg = `color-mix(in oklch, var(${v >= 0 ? '--up' : '--down'}) ${Math.round(14 + t * 52)}%, var(--card))`;
                            const pickable = known.has(c.sym);
                            return (
                                <button key={c.sym} type="button" disabled={!pickable} onClick={() => onPick(c.sym)} title={`${c.sym} ${pct(v)}`}
                                    className={cn('heat-cell absolute flex flex-col items-center justify-center overflow-hidden border border-[var(--page)] text-center', pickable ? 'cursor-pointer' : 'cursor-default')}
                                    style={{ left: c.x, top: c.y, width: c.w, height: c.h, background: bg }}>
                                    {c.w > 34 && c.h > 20 && <span className={cn('font-semibold leading-tight text-[var(--text)]', c.w > 90 && c.h > 50 ? 'text-[15px]' : 'text-[11px]')}>{c.sym}</span>}
                                    {c.w > 40 && c.h > 34 && <span className="font-mono text-[10px] leading-tight text-[color-mix(in_oklch,var(--text)_80%,transparent)] tabular-nums">{pct(v)}</span>}
                                </button>
                            );
                        })}
                    </div>
                );
            })}
        </div>
    );
}

// ---------- order book ----------

function Depth({ price, seq, sym }: { price: number; seq: number; sym: string }) {
    const levels = useMemo(() => {
        const r = rng(hash(sym) + seq);
        const tick = price >= 1000 ? price * 0.0002 : price * 0.0004;
        const mk = (side: 1 | -1) => Array.from({ length: 7 }, (_, i) => ({ p: price + side * tick * (i + 0.5), s: Math.round((0.3 + r() * 1.7) * (1 + i * 0.35) * 100) * 10 }));
        return { asks: mk(1).reverse(), bids: mk(-1), tick };
    }, [price, seq, sym]);
    const max = Math.max(...levels.asks.map((l) => l.s), ...levels.bids.map((l) => l.s));
    const dp = dpFor(price);
    const Row = ({ l, side }: { l: { p: number; s: number }; side: 'a' | 'b' }) => (
        <div className="relative flex h-[19px] items-center justify-between px-3 font-mono text-[11px] tabular-nums">
            <i className={cn('absolute inset-y-0.5 right-0', side === 'a' ? 'bg-[var(--down-soft)]' : 'bg-[var(--up-soft)]')} style={{ width: `${(l.s / max) * 100}%`, transition: 'width 400ms var(--ui-ease)' }} />
            <span className={cn('relative', side === 'a' ? 'text-[var(--down)]' : 'text-[var(--up)]')}>{fmt(l.p, dp)}</span>
            <span className="relative text-[var(--muted)]">{l.s.toLocaleString('en-US')}</span>
        </div>
    );
    return (
        <div>
            {levels.asks.map((l) => <Row key={`a${l.p}`} l={l} side="a" />)}
            <div className="my-0.5 flex h-6 items-center justify-between border-y border-[color-mix(in_oklch,var(--line)_70%,transparent)] px-3 font-mono text-[10px] uppercase tracking-wider text-[var(--faint)]">
                <span>Spread</span><span className="tabular-nums text-[var(--muted)]">{fmt(levels.tick, dp + 1)}</span>
            </div>
            {levels.bids.map((l) => <Row key={`b${l.p}`} l={l} side="b" />)}
        </div>
    );
}

// ---------- terminal ----------

const TFS = ['1D', '1W', '1M', '1Y'] as const;

export default function Terminal() {
    const { quotes, tape, heat } = useFeed();
    const now = useNow();
    const [sym, setSym] = useState('NVDA');
    const [tf, setTf] = useState<Tf>('1D');
    const [active, setActive] = useState<PanelId | null>(null);
    const [movers, setMovers] = useState<'Gainers' | 'Losers'>('Gainers');
    const [cmd, setCmd] = useState('');
    const [sel, setSel] = useState(0);
    const [open, setOpen] = useState(false);
    const [err, setErr] = useState<string | null>(null);
    const [news, setNews] = useState<{ id: number; t: Date; h: string; sym?: string }[]>([]);
    const input = useRef<HTMLInputElement>(null);
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

    const inst = UNIVERSE.find((i) => i.sym === sym)!;
    const q = quotes[sym];

    const focusPanel = useCallback((id: PanelId) => {
        setActive(id);
        document.getElementById(`panel-${id}`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setActive(null), 1600);
    }, []);

    const pick = useCallback((s: string) => { setSym(s); focusPanel('chart'); }, [focusPanel]);

    // News wire: a backlog on mount, then a new line every few seconds
    useEffect(() => {
        const r = rng(5);
        const t0 = Date.now();
        const tagged = () => (r() > 0.55 ? UNIVERSE[Math.floor(r() * 10)].sym : undefined);
        setNews(Array.from({ length: 10 }, (_, i) => ({ id: i, t: new Date(t0 - (i + 1) * 97_000 * (1 + r())), h: HEADLINES[i % HEADLINES.length], sym: tagged() })));
        let n = 10;
        const id = setInterval(() => {
            n += 1;
            setNews((prev) => [{ id: n, t: new Date(), h: HEADLINES[n % HEADLINES.length], sym: tagged() }, ...prev].slice(0, 24));
        }, 7000);
        return () => clearInterval(id);
    }, []);

    // Command line
    const query = cmd.trim().toUpperCase().replace(/\s*<?GO>?$/, '').trim();
    const suggestions = useMemo(() => {
        if (!query) return [];
        const syms = UNIVERSE.filter((i) => i.sym.startsWith(query) || i.name.toUpperCase().includes(query)).slice(0, 5)
            .map((i) => ({ key: i.sym, label: i.sym, desc: i.name, meta: i.exch }));
        const cmds = COMMANDS.filter((c) => c.code.startsWith(query)).slice(0, 3).map((c) => ({ key: c.code, label: c.code, desc: c.desc, meta: 'FUNC' }));
        return [...syms, ...cmds];
    }, [query]);

    const run = (raw: string) => {
        const c = raw.trim().toUpperCase().replace(/\s*<?GO>?$/, '').trim();
        if (!c) return;
        setCmd(''); setOpen(false); setErr(null);
        if ((TFS as readonly string[]).includes(c)) { setTf(c as Tf); focusPanel('chart'); return; }
        const fn: Record<string, PanelId> = { HEAT: 'heat', NEWS: 'news', WL: 'wl', DES: 'des', MOV: 'mv', GP: 'chart' };
        if (fn[c]) { focusPanel(fn[c]); return; }
        const hit = UNIVERSE.find((i) => i.sym === c) ?? UNIVERSE.find((i) => i.name.toUpperCase().startsWith(c));
        if (hit) { pick(hit.sym); return; }
        setErr(`No match for “${c}”`);
        setTimeout(() => setErr(null), 2200);
    };

    // ⌘K or "/" focuses the command line; ↑ ↓ walk the watchlist when it isn't focused
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            const typing = document.activeElement === input.current;
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); input.current?.focus(); return; }
            if (typing) return;
            const tag = (e.target as HTMLElement).tagName;
            if (tag === 'INPUT' || tag === 'TEXTAREA') return;
            if (e.key === '/') { e.preventDefault(); input.current?.focus(); }
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault();
                setSym((s) => {
                    const i = UNIVERSE.findIndex((u) => u.sym === s);
                    return UNIVERSE[(i + (e.key === 'ArrowDown' ? 1 : -1) + UNIVERSE.length) % UNIVERSE.length].sym;
                });
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, []);

    const ranked = [...UNIVERSE].sort((a, b) => pctOf(quotes[b.sym]) - pctOf(quotes[a.sym]));
    const moverList = (movers === 'Gainers' ? ranked : [...ranked].reverse()).slice(0, 6);
    const breadth = UNIVERSE.filter((i) => pctOf(quotes[i.sym]) >= 0).length;
    const dp = dpFor(q.price);
    const chgAbs = q.price - q.prev;
    const tz = (d: Date, timeZone: string) => new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).format(d);

    return (
        <div className="terminal flex min-h-dvh flex-col bg-[var(--page)] text-[var(--text)] lg:h-dvh lg:min-h-0 lg:overflow-hidden">
            {/* Top bar */}
            <header className="relative z-20 flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 border-b border-[var(--line)] bg-[var(--side)] px-3 py-2 lg:h-12 lg:flex-nowrap lg:py-0">
                <div className="flex items-center gap-2.5">
                    <Image src="/assets/images/logo.png" alt="OpenStock" width={118} height={30} priority className="h-[22px] w-auto" />
                    <span className="rounded-[4px] border border-[var(--line-strong)] px-1.5 py-px font-mono text-[9px] font-semibold tracking-[0.18em] text-[var(--muted)]">TERMINAL</span>
                </div>

                <div className="relative order-last w-full lg:order-none lg:w-auto lg:flex-1 lg:max-w-[560px]">
                    <div className={cn('cmd flex h-8 items-center gap-2 rounded-[8px] border bg-[var(--page)] px-2.5 transition-colors', open ? 'border-[var(--brand)]' : 'border-[var(--line-strong)]')}>
                        <span className="font-mono text-[12px] font-semibold text-[var(--brand-ink)]">&gt;</span>
                        <input
                            ref={input}
                            value={cmd}
                            onChange={(e) => { setCmd(e.target.value); setSel(0); setOpen(true); }}
                            onFocus={() => setOpen(true)}
                            onBlur={() => setTimeout(() => setOpen(false), 120)}
                            onKeyDown={(e) => {
                                if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(s + 1, suggestions.length - 1)); }
                                if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
                                if (e.key === 'Enter') run(suggestions[sel] && !/<?GO>?$/i.test(cmd.trim()) ? suggestions[sel].key : cmd);
                                if (e.key === 'Escape') { setCmd(''); input.current?.blur(); }
                            }}
                            placeholder="Ticker or function: NVDA <GO>, HEAT, NEWS, 1Y"
                            aria-label="Command line"
                            role="combobox"
                            aria-expanded={open && suggestions.length > 0}
                            aria-controls="cmd-list"
                            aria-activedescendant={open && suggestions[sel] ? `cmd-${suggestions[sel].key}` : undefined}
                            spellCheck={false}
                            autoComplete="off"
                            className="min-w-0 flex-1 bg-transparent font-mono text-[12px] uppercase tracking-wide text-[var(--text)] outline-none placeholder:normal-case placeholder:tracking-normal placeholder:text-[var(--faint)]"
                        />
                        {err ? <span role="status" className="shrink-0 font-mono text-[10px] text-[var(--down)]">{err}</span> : (
                            <kbd className="hidden shrink-0 rounded-[4px] border border-[var(--line-strong)] px-1.5 font-mono text-[10px] text-[var(--faint)] sm:block">⌘K</kbd>
                        )}
                    </div>
                    {open && suggestions.length > 0 && (
                        <ul id="cmd-list" role="listbox" className="cmd-pop absolute inset-x-0 top-9 overflow-hidden rounded-[10px] border border-[var(--line-strong)] bg-[var(--card)] p-1 shadow-[0_18px_50px_rgba(0,0,0,0.6)]">
                            {suggestions.map((s, i) => (
                                <li key={s.key} id={`cmd-${s.key}`} role="option" aria-selected={i === sel}
                                    onMouseDown={(e) => { e.preventDefault(); run(s.key); }} onMouseEnter={() => setSel(i)}
                                    className={cn('flex cursor-pointer items-center gap-3 rounded-[7px] px-2.5 py-1.5', i === sel && 'bg-[var(--hover)]')}>
                                    <span className="w-[72px] font-mono text-[12px] font-semibold">{s.label}</span>
                                    <span className="min-w-0 flex-1 truncate text-[12px] text-[var(--muted)]">{s.desc}</span>
                                    <span className="font-mono text-[10px] text-[var(--faint)]">{s.meta}</span>
                                    {i === sel && <span className="font-mono text-[10px] font-semibold text-[var(--brand-ink)]">&lt;GO&gt;</span>}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <ul className="ml-auto flex items-center gap-3 overflow-x-auto font-mono text-[10px] tabular-nums [scrollbar-width:none] lg:ml-0" aria-label="Market clocks">
                    {CLOCKS.map((c) => {
                        let time = '--:--', isOpen = false;
                        if (now) {
                            const parts = new Intl.DateTimeFormat('en-GB', { timeZone: c.tz, hour: '2-digit', minute: '2-digit', weekday: 'short', hourCycle: 'h23' }).formatToParts(now);
                            const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
                            const mins = +get('hour') * 60 + +get('minute');
                            const wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
                            const days: readonly number[] = 'days' in c ? c.days : [1, 2, 3, 4, 5];
                            time = `${get('hour')}:${get('minute')}`;
                            isOpen = days.includes(wd) && mins >= c.open[0] * 60 + c.open[1] && mins < c.close[0] * 60 + c.close[1];
                        }
                        return (
                            <li key={c.city} className="flex shrink-0 items-center gap-1.5" title={`${c.city} ${isOpen ? 'open' : 'closed'}`}>
                                <i className={cn('size-1.5 rounded-full', isOpen ? 'live-dot bg-[var(--up)]' : 'bg-[var(--line-strong)]')} />
                                <span className="font-semibold text-[var(--muted)]">{c.city}</span>
                                <span className="text-[var(--faint)]">{time}</span>
                            </li>
                        );
                    })}
                </ul>
            </header>

            {/* Ticker tape */}
            <div className="tape relative h-8 shrink-0 overflow-hidden border-b border-[var(--line)] bg-[var(--page)]" aria-label="Ticker tape">
                <div className="tape-track flex h-full w-max items-center">
                    {[0, 1].map((copy) => (
                        <ul key={copy} aria-hidden={copy === 1} className="flex items-center">
                            {TAPE.map((t) => {
                                const v = tape[t.sym];
                                return (
                                    <li key={t.sym} className="flex items-center gap-2 border-r border-[color-mix(in_oklch,var(--line)_60%,transparent)] px-4 font-mono text-[11px] tabular-nums">
                                        <span className="font-semibold text-[var(--muted)]">{t.sym}</span>
                                        <Flash seq={v.seq} dir={v.dir} className="text-[var(--text)]">{fmt(v.price, t.dp)}</Flash>
                                        <Chg v={v.chg} />
                                    </li>
                                );
                            })}
                        </ul>
                    ))}
                </div>
            </div>

            {/* Workspace: 1px gaps over the line colour draw the hairline grid */}
            <main className="flex flex-1 flex-col gap-px bg-[var(--line)] lg:grid lg:min-h-0 lg:grid-cols-[288px_minmax(0,1fr)_328px] lg:grid-rows-[minmax(0,1fr)_minmax(0,0.64fr)] xl:grid-cols-[320px_minmax(0,1fr)_360px] lg:[grid-template-areas:'wl_chart_des''mv_heat_news']">
                <Panel id="chart" code="GP" title="Chart" active={active === 'chart'} className="order-1 h-[440px] lg:h-auto lg:[grid-area:chart]"
                    right={<Seg label="Timeframe" value={tf} options={TFS} onChange={setTf} />}>
                    <MainChart inst={inst} tf={tf} price={q.price} />
                </Panel>

                <Panel id="des" code="DES" title={inst.name} active={active === 'des'} className="order-2 lg:[grid-area:des]"
                    right={<span className="font-mono text-[10px] text-[var(--faint)]">{inst.exch}</span>}>
                    <div className="flex h-full flex-col overflow-y-auto [scrollbar-width:thin]">
                        <div className="px-3 pb-3 pt-2.5">
                            <div className="flex items-baseline gap-2">
                                <span className="font-mono text-[26px] font-semibold leading-none tracking-tight tabular-nums">
                                    <Flash seq={q.seq} dir={q.dir}>{inst.ccy}{fmt(q.price, dp)}</Flash>
                                </span>
                            </div>
                            <p className="mt-1.5 flex gap-2 font-mono text-[12px] tabular-nums">
                                <span className={chgAbs >= 0 ? 'text-[var(--up)]' : 'text-[var(--down)]'}>{chgAbs >= 0 ? '+' : '−'}{fmt(Math.abs(chgAbs), dp)}</span>
                                <Chg v={pctOf(q)} />
                                <span className="text-[var(--faint)]">today</span>
                            </p>
                            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 font-mono text-[11px] tabular-nums">
                                {[
                                    ['Open', fmt(q.open, dp)], ['Prev close', fmt(q.prev, dp)],
                                    ['High', fmt(q.high, dp)], ['Low', fmt(q.low, dp)],
                                    ['Volume', `${(q.vol / 1e6).toFixed(2)}M`], ['Mkt cap', inst.cap],
                                    ['P/E', inst.pe ? inst.pe.toFixed(1) : '—'], ['Currency', inst.ccy.trim()],
                                ].map(([k, v]) => (
                                    <div key={k} className="flex justify-between gap-2"><dt className="text-[var(--faint)]">{k}</dt><dd className="text-[var(--text)]">{v}</dd></div>
                                ))}
                            </dl>
                            <div className="mt-3">
                                <div className="flex justify-between font-mono text-[10px] uppercase tracking-wider text-[var(--faint)]"><span>Day range</span><span className="tabular-nums">{fmt(q.low, dp)} – {fmt(q.high, dp)}</span></div>
                                <div className="relative mt-1.5 h-1 rounded-full bg-[var(--card)]">
                                    <i className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[var(--down)] via-[var(--warn)] to-[var(--up)] opacity-60" style={{ width: '100%' }} />
                                    <i className="absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[var(--page)] bg-[var(--text)] transition-[left] duration-500"
                                        style={{ left: `${((q.price - q.low) / (q.high - q.low || 1)) * 100}%` }} />
                                </div>
                            </div>
                        </div>
                        <p className="border-y border-[color-mix(in_oklch,var(--line)_70%,transparent)] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--faint)]">Order book</p>
                        <Depth price={q.price} seq={Math.floor(q.seq / 2)} sym={sym} />
                    </div>
                </Panel>

                <Panel id="wl" code="WL" title="Watchlist" active={active === 'wl'} className="order-3 lg:[grid-area:wl]"
                    right={<span className="font-mono text-[10px] text-[var(--faint)]"><span className="text-[var(--up)]">{breadth}▲</span> <span className="text-[var(--down)]">{UNIVERSE.length - breadth}▼</span></span>}>
                    <ul className="h-full overflow-y-auto py-1 [scrollbar-width:thin]">
                        {UNIVERSE.map((i) => {
                            const w = quotes[i.sym];
                            const on = i.sym === sym;
                            return (
                                <li key={i.sym}>
                                    <button type="button" onClick={() => pick(i.sym)} aria-current={on || undefined}
                                        className={cn('relative flex w-full items-center gap-2.5 px-3 py-[7px] text-left transition-colors hover:bg-[var(--side)]', on && 'bg-[var(--side)]')}>
                                        {on && <i className="absolute inset-y-1 left-0 w-[2px] rounded-full bg-[var(--brand)]" />}
                                        <span className="min-w-0 flex-1">
                                            <span className="block font-mono text-[12px] font-semibold leading-tight">{i.sym}</span>
                                            <span className="block truncate text-[10px] leading-tight text-[var(--faint)]">{i.exch}</span>
                                        </span>
                                        <Spark data={w.hist} up={pctOf(w) >= 0} w={56} h={20} />
                                        <span className="w-[86px] text-right">
                                            <span className="block font-mono text-[12px] leading-tight tabular-nums"><Flash seq={w.seq} dir={w.dir}>{fmt(w.price, dpFor(w.price))}</Flash></span>
                                            <Chg v={pctOf(w)} className="block text-[10px] leading-tight" />
                                        </span>
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                </Panel>

                <Panel id="heat" code="HM" title="Sector heatmap · S&P 500" active={active === 'heat'} className="order-4 h-[360px] lg:h-auto lg:[grid-area:heat]"
                    right={<span className="flex items-center gap-1.5 font-mono text-[10px] text-[var(--faint)]">−3%<i className="h-1.5 w-16 rounded-full bg-gradient-to-r from-[var(--down)] via-[var(--card)] to-[var(--up)]" />+3%</span>}>
                    <Heatmap heat={heat} onPick={pick} />
                </Panel>

                <Panel id="mv" code="MOV" title="Movers" active={active === 'mv'} className="order-5 lg:[grid-area:mv]"
                    right={<Seg label="Movers" value={movers} options={['Gainers', 'Losers'] as const} onChange={setMovers} />}>
                    <ol className="h-full overflow-y-auto py-1 [scrollbar-width:thin]">
                        {moverList.map((i, n) => {
                            const m = quotes[i.sym];
                            const v = pctOf(m);
                            return (
                                <li key={i.sym} className="mover-row">
                                    <button type="button" onClick={() => pick(i.sym)} className="flex w-full items-center gap-2.5 px-3 py-[6px] text-left hover:bg-[var(--side)]">
                                        <span className="w-3 font-mono text-[10px] text-[var(--faint)]">{n + 1}</span>
                                        <span className="w-[68px] font-mono text-[12px] font-semibold">{i.sym}</span>
                                        <span className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--card)]">
                                            <i className={cn('absolute inset-y-0 left-0 rounded-full transition-[width] duration-500', v >= 0 ? 'bg-[var(--up)]' : 'bg-[var(--down)]')} style={{ width: `${Math.min(Math.abs(v) / 6, 1) * 100}%` }} />
                                        </span>
                                        <Chg v={v} className="w-[58px] text-right text-[11px]" />
                                    </button>
                                </li>
                            );
                        })}
                    </ol>
                </Panel>

                <Panel id="news" code="N" title="News wire" active={active === 'news'} className="order-6 h-[360px] lg:h-auto lg:[grid-area:news]"
                    right={<span className="flex items-center gap-1.5 font-mono text-[10px] text-[var(--faint)]"><i className="live-dot size-1.5 rounded-full bg-[var(--brand)]" />LIVE</span>}>
                    <ol className="h-full overflow-y-auto [scrollbar-width:thin]" aria-live="off">
                        {news.map((n) => (
                            <li key={n.id} className="news-row border-b border-[color-mix(in_oklch,var(--line)_45%,transparent)] px-3 py-2">
                                <p className="flex items-center gap-2 font-mono text-[10px] tabular-nums text-[var(--faint)]">
                                    <span>{n.t.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' })}</span>
                                    {n.sym && <button type="button" onClick={() => pick(n.sym!)} className="rounded-[3px] bg-[var(--card)] px-1 font-semibold text-[var(--brand-ink)] hover:bg-[var(--hover)]">{n.sym}</button>}
                                    <span className="ml-auto text-[9px] tracking-wider">SIM</span>
                                </p>
                                <p className="mt-0.5 text-[12px] leading-snug text-[var(--text)]">{n.h}</p>
                            </li>
                        ))}
                    </ol>
                </Panel>
            </main>

            {/* Status bar */}
            <footer className="flex h-7 shrink-0 items-center gap-4 overflow-x-auto border-t border-[var(--line)] bg-[var(--side)] px-3 font-mono text-[10px] text-[var(--faint)] [scrollbar-width:none]">
                <span className="flex shrink-0 items-center gap-1.5 text-[var(--warn)]"><i className="live-dot size-1.5 rounded-full bg-[var(--warn)]" />CONCEPT · SIMULATED DATA</span>
                <span className="hidden shrink-0 md:inline">⌘K command · / focus · ↑↓ symbol · ↵ GO · esc clear</span>
                <span className="ml-auto shrink-0">Charts by <a href="https://www.tradingview.com/lightweight-charts/" target="_blank" rel="noreferrer" className="underline decoration-dotted underline-offset-2 hover:text-[var(--muted)]">TradingView Lightweight Charts™</a></span>
                <span className="shrink-0 tabular-nums text-[var(--muted)]">{now ? `${tz(now, 'UTC')} UTC` : '--:--:-- UTC'}</span>
            </footer>
        </div>
    );
}
