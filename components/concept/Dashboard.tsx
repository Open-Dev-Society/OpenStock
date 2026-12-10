'use client';

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import type { WorkspaceApi } from './store';
import SimpleChart from './SimpleChart';
import { pctOf, span, usStatus, type Feed } from './feed';
import { Avatar, Flash, Pill, Spark, ViewToggle } from './ui';
import { ALL, HEADLINES, SECTORS, UNIVERSE, dpFor, fmt, rng, type Tf } from './data';

type Props = { feed: Feed; now: Date | null; w: WorkspaceApi; sym: string; setSym: (s: string) => void; onTerminal: () => void };

const TFS: { id: Tf; label: string }[] = [{ id: '1D', label: 'Today' }, { id: '1W', label: 'Week' }, { id: '1M', label: 'Month' }, { id: '1Y', label: 'Year' }];
const INDICES = [{ sym: 'SPX', name: 'S&P 500' }, { sym: 'NDX', name: 'Nasdaq 100' }, { sym: 'DJI', name: 'Dow Jones' }, { sym: 'BTC', name: 'Bitcoin' }];
const SECTIONS = [{ id: 'overview', label: 'Overview', icon: '◎' }, { id: 'watchlist', label: 'Watchlist', icon: '☆' }, { id: 'movers', label: 'Movers', icon: '↕' }, { id: 'news', label: 'News', icon: '≡' }];

const Card = ({ id, title, right, className, children }: { id?: string; title?: string; right?: ReactNode; className?: string; children: ReactNode }) => (
    <section id={id} className={cn('scroll-mt-24 rounded-[20px] border border-[var(--line)] bg-[var(--side)] p-5', className)}>
        {title && (
            <header className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-[15px] font-semibold tracking-[-0.01em]">{title}</h2>
                {right}
            </header>
        )}
        {children}
    </section>
);

const ago = (t: Date, now: Date | null) => {
    if (!now) return '';
    const m = Math.max(0, Math.round((now.getTime() - t.getTime()) / 60000));
    return m < 1 ? 'Just now' : m < 60 ? `${m} min ago` : `${Math.floor(m / 60)} h ago`;
};

function Search({ onPick }: { onPick: (sym: string) => void }) {
    const [q, setQ] = useState('');
    const [open, setOpen] = useState(false);
    const [sel, setSel] = useState(0);
    const input = useRef<HTMLInputElement>(null);
    const hits = useMemo(() => {
        const s = q.trim().toUpperCase();
        return s ? ALL.filter((i) => i.sym.startsWith(s) || i.name.toUpperCase().includes(s)).slice(0, 6) : [];
    }, [q]);
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); input.current?.focus(); }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, []);
    const go = (sym: string) => { onPick(sym); setQ(''); setOpen(false); input.current?.blur(); };
    return (
        <div className="relative w-full">
            <div className="flex h-10 items-center gap-2.5 rounded-full border border-[var(--line-strong)] bg-[var(--page)] px-4 transition-colors focus-within:border-[var(--brand)] focus-within:shadow-[0_0_0_4px_color-mix(in_oklch,var(--brand)_16%,transparent)]">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0 text-[var(--faint)]" aria-hidden><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
                <input ref={input} value={q} placeholder="Search a company or ticker" aria-label="Search stocks"
                    role="combobox" aria-expanded={open && hits.length > 0} aria-controls="search-list" autoComplete="off" spellCheck={false}
                    onChange={(e) => { setQ(e.target.value); setSel(0); setOpen(true); }}
                    onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 120)}
                    onKeyDown={(e) => {
                        if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(s + 1, hits.length - 1)); }
                        if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)); }
                        if (e.key === 'Enter' && hits[sel]) go(hits[sel].sym);
                        if (e.key === 'Escape') { setQ(''); input.current?.blur(); }
                    }}
                    className="min-w-0 flex-1 bg-transparent text-[14px] outline-none placeholder:text-[var(--faint)]" />
                <kbd className="hidden rounded-[5px] border border-[var(--line-strong)] px-1.5 font-mono text-[10px] text-[var(--faint)] sm:block">⌘K</kbd>
            </div>
            {open && hits.length > 0 && (
                <ul id="search-list" role="listbox" className="cmd-pop absolute inset-x-0 top-12 rounded-[16px] border border-[var(--line-strong)] bg-[var(--card)] p-1.5 shadow-[0_20px_60px_rgba(0,0,0,0.6)]">
                    {hits.map((h, i) => (
                        <li key={h.sym} role="option" aria-selected={i === sel} onMouseDown={(e) => { e.preventDefault(); go(h.sym); }} onMouseEnter={() => setSel(i)}
                            className={cn('flex cursor-pointer items-center gap-3 rounded-[11px] px-2.5 py-2', i === sel && 'bg-[var(--hover)]')}>
                            <Avatar sym={h.sym} size={30} />
                            <span className="min-w-0 flex-1"><span className="block truncate text-[14px] font-medium">{h.name}</span><span className="block text-[12px] text-[var(--faint)]">{h.sym} · {h.exch}</span></span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

export default function Dashboard({ feed, now, sym, setSym, onTerminal }: Props) {
    const { quotes, tape, heat } = feed;
    const [tf, setTf] = useState<Tf>('1D');
    const [news, setNews] = useState<{ id: number; t: Date; h: string; sym?: string }[]>([]);
    const inst = ALL.find((i) => i.sym === sym)!;
    const q = quotes[sym];
    const dp = dpFor(q.price);
    const chg = q.price - q.prev;

    useEffect(() => {
        const r = rng(5);
        const t0 = Date.now();
        setNews(Array.from({ length: 6 }, (_, i) => ({ id: i, t: new Date(t0 - (i + 1) * 260_000 * (1 + r())), h: HEADLINES[i], sym: r() > 0.4 ? UNIVERSE[Math.floor(r() * 10)].sym : undefined })));
    }, []);

    const pick = (s: string) => { setSym(s); document.getElementById('overview')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    const ranked = [...UNIVERSE].sort((a, b) => pctOf(quotes[b.sym]) - pctOf(quotes[a.sym]));
    const upCount = UNIVERSE.filter((i) => pctOf(quotes[i.sym]) >= 0).length;
    const spx = tape.SPX;
    const status = now ? usStatus(now) : null;
    const hour = now?.getHours() ?? 12;
    const hello = hour < 5 ? 'Good evening' : hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
    const sectors = SECTORS.map((s) => {
        const w = s.stocks.reduce((a, [, x]) => a + x, 0);
        return { name: s.name, v: s.stocks.reduce((a, [k, x]) => a + (heat[k] ?? 0) * x, 0) / w };
    }).sort((a, b) => b.v - a.v);
    const rangePos = ((q.price - q.low) / (q.high - q.low || 1)) * 100;

    const MoverList = ({ list }: { list: typeof UNIVERSE }) => (
        <ul className="-mx-2">
            {list.map((i) => {
                const m = quotes[i.sym];
                return (
                    <li key={i.sym}>
                        <button type="button" onClick={() => pick(i.sym)} className="flex w-full items-center gap-3 rounded-[12px] px-2 py-2 text-left transition-colors hover:bg-[var(--hover)]">
                            <Avatar sym={i.sym} size={32} />
                            <span className="min-w-0 flex-1"><span className="block truncate text-[14px] font-medium">{i.name}</span><span className="block text-[12px] text-[var(--faint)]">{i.sym}</span></span>
                            <span className="text-right"><span className="block text-[14px] font-medium tabular-nums">{i.ccy}{fmt(m.price, dpFor(m.price))}</span><Pill v={pctOf(m)} className="mt-0.5" /></span>
                        </button>
                    </li>
                );
            })}
        </ul>
    );

    return (
        <div className="simple min-h-dvh bg-[var(--page)] pb-24 text-[var(--text)] lg:pb-10">
            {/* Header */}
            <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[color-mix(in_oklch,var(--page)_82%,transparent)] backdrop-blur-xl">
                <div className="mx-auto flex max-w-[1240px] flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3 sm:px-6">
                    <Image src="/assets/images/logo.png" alt="OpenStock" width={130} height={33} priority className="h-[26px] w-auto" />
                    <nav aria-label="Sections" className="hidden items-center gap-1 lg:flex">
                        {SECTIONS.map((s) => (
                            <a key={s.id} href={`#${s.id}`} className="rounded-full px-3 py-1.5 text-[13px] font-medium text-[var(--muted)] transition-colors hover:bg-[var(--hover)] hover:text-[var(--text)]">{s.label}</a>
                        ))}
                    </nav>
                    <div className="order-last w-full sm:order-none sm:ml-auto sm:w-[340px]"><Search onPick={pick} /></div>
                    <div className="ml-auto sm:ml-0"><ViewToggle view="simple" onChange={onTerminal} /></div>
                </div>
            </header>

            <main className="mx-auto max-w-[1240px] space-y-6 px-4 pt-6 sm:px-6 sm:pt-8">
                {/* Greeting and a one-line read of the day */}
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <h1 className="text-[28px] font-semibold tracking-[-0.03em] sm:text-[34px]">{hello}</h1>
                        <p className="mt-1.5 max-w-[620px] text-[15px] leading-relaxed text-[var(--muted)]">
                            The S&P 500 is <b className={spx.chg >= 0 ? 'text-[var(--up)]' : 'text-[var(--down)]'}>{spx.chg >= 0 ? 'up' : 'down'} {Math.abs(spx.chg).toFixed(2)}%</b> today,
                            and <b className="text-[var(--text)]">{upCount} of {UNIVERSE.length}</b> stocks on your watchlist are higher.
                        </p>
                    </div>
                    {status && (
                        <span className="flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--side)] px-3.5 py-1.5 text-[13px] text-[var(--muted)]">
                            <i className={cn('size-2 rounded-full', status.open ? 'live-dot bg-[var(--up)]' : 'bg-[var(--faint)]')} />
                            US market {status.open ? 'open' : 'closed'} · {status.open ? 'closes' : 'opens'} in {span(status.left)}
                        </span>
                    )}
                </div>

                {/* Index cards */}
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
                    {INDICES.map((x) => {
                        const t = tape[x.sym];
                        const clickable = x.sym === 'BTC';
                        const body = (
                            <>
                                <span className="flex items-center justify-between gap-2"><span className="text-[13px] font-medium text-[var(--muted)]">{x.name}</span><Pill v={t.chg} /></span>
                                <span className="mt-2 block text-[22px] font-semibold tracking-[-0.02em] tabular-nums sm:text-[24px]"><Flash seq={t.seq} dir={t.dir}>{fmt(t.price, x.sym === 'BTC' ? 0 : 2)}</Flash></span>
                                <span className="mt-3 block"><Spark data={t.hist} up={t.chg >= 0} w={220} h={34} /></span>
                            </>
                        );
                        const cls = 'block overflow-hidden rounded-[18px] border border-[var(--line)] bg-[var(--side)] p-4 text-left [&_svg]:w-full';
                        return clickable
                            ? <button key={x.sym} type="button" onClick={() => pick('BTC')} className={cn(cls, 'transition-colors hover:border-[var(--line-strong)]')}>{body}</button>
                            : <div key={x.sym} className={cls}>{body}</div>;
                    })}
                </div>

                {/* Featured stock and watchlist */}
                <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
                    <Card id="overview">
                        <div className="flex flex-wrap items-start gap-4">
                            <Avatar sym={inst.sym} size={46} />
                            <div className="min-w-0 flex-1">
                                <h2 className="truncate text-[20px] font-semibold tracking-[-0.02em]">{inst.name}</h2>
                                <p className="text-[13px] text-[var(--faint)]">{inst.sym} · {inst.exch}</p>
                            </div>
                            <button type="button" onClick={onTerminal}
                                className="flex items-center gap-1.5 rounded-full border border-[var(--line-strong)] px-3.5 py-1.5 text-[13px] font-medium text-[var(--muted)] transition-colors hover:border-[var(--brand)] hover:text-[var(--text)]">
                                Open in Terminal <span aria-hidden>→</span>
                            </button>
                        </div>
                        <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
                            <div>
                                <p className="text-[40px] font-semibold leading-none tracking-[-0.035em] tabular-nums"><Flash seq={q.seq} dir={q.dir}>{inst.ccy}{fmt(q.price, dp)}</Flash></p>
                                <p className={cn('mt-2 text-[14px] font-medium tabular-nums', chg >= 0 ? 'text-[var(--up)]' : 'text-[var(--down)]')}>
                                    {chg >= 0 ? '+' : '−'}{inst.ccy}{fmt(Math.abs(chg), dp)} ({Math.abs(pctOf(q)).toFixed(2)}%) <span className="font-normal text-[var(--faint)]">today</span>
                                </p>
                            </div>
                            <div role="radiogroup" aria-label="Period" className="flex rounded-full bg-[var(--page)] p-1">
                                {TFS.map((t) => (
                                    <button key={t.id} type="button" role="radio" aria-checked={tf === t.id} onClick={() => setTf(t.id)}
                                        className={cn('rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors', tf === t.id ? 'bg-[var(--hover)] text-[var(--text)]' : 'text-[var(--faint)] hover:text-[var(--muted)]')}>
                                        {t.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="mt-4 h-[300px] sm:h-[340px]"><SimpleChart inst={inst} tf={tf} price={q.price} dayUp={chg >= 0} /></div>
                        <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                            <div className="rounded-[14px] bg-[var(--page)] p-3.5 sm:col-span-2">
                                <dt className="text-[12px] text-[var(--faint)]">Today&apos;s range</dt>
                                <dd className="mt-1 flex justify-between text-[14px] font-medium tabular-nums"><span>{fmt(q.low, dp)}</span><span>{fmt(q.high, dp)}</span></dd>
                                <div className="relative mt-2 h-1.5 rounded-full bg-[var(--card)]">
                                    <i className="absolute inset-y-0 left-0 rounded-full bg-[var(--brand)] opacity-70 transition-[width] duration-500" style={{ width: `${rangePos}%` }} />
                                    <i className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[var(--page)] bg-[var(--text)] transition-[left] duration-500" style={{ left: `${rangePos}%` }} />
                                </div>
                            </div>
                            {[
                                ['Company value', inst.cap, 'Every share added together'],
                                ['Price ÷ earnings', inst.pe ? `${inst.pe.toFixed(1)}×` : '—', 'What investors pay per $1 of profit'],
                            ].map(([k, v, hint]) => (
                                <div key={k} className="rounded-[14px] bg-[var(--page)] p-3.5">
                                    <dt className="text-[12px] text-[var(--faint)]">{k}</dt>
                                    <dd className="mt-1 text-[16px] font-semibold tabular-nums">{v}</dd>
                                    <p className="mt-1 text-[11px] leading-snug text-[var(--faint)]">{hint}</p>
                                </div>
                            ))}
                        </dl>
                    </Card>

                    <Card id="watchlist" title="Your watchlist" right={<span className="text-[12px] text-[var(--faint)]">{UNIVERSE.length} stocks</span>} className="flex flex-col lg:max-h-[calc(100%)]">
                        <ul className="-mx-2 -mb-2 min-h-0 flex-1 overflow-y-auto [scrollbar-width:thin] lg:max-h-[640px]">
                            {UNIVERSE.map((i) => {
                                const w = quotes[i.sym];
                                const on = i.sym === sym;
                                return (
                                    <li key={i.sym}>
                                        <button type="button" onClick={() => pick(i.sym)} aria-current={on || undefined}
                                            className={cn('flex w-full items-center gap-3 rounded-[12px] px-2 py-2.5 text-left transition-colors hover:bg-[var(--hover)]', on && 'bg-[var(--hover)]')}>
                                            <Avatar sym={i.sym} size={34} />
                                            <span className="min-w-0 flex-1"><span className="block text-[14px] font-semibold">{i.sym}</span><span className="block truncate text-[12px] text-[var(--faint)]">{i.name}</span></span>
                                            <Spark data={w.hist} up={pctOf(w) >= 0} w={56} h={24} />
                                            <span className="w-[92px] text-right">
                                                <span className="block text-[14px] font-medium tabular-nums"><Flash seq={w.seq} dir={w.dir}>{fmt(w.price, dpFor(w.price))}</Flash></span>
                                                <Pill v={pctOf(w)} className="mt-0.5" />
                                            </span>
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    </Card>
                </div>

                {/* Movers and sectors */}
                <div id="movers" className="grid scroll-mt-24 gap-6 md:grid-cols-2 lg:grid-cols-3">
                    <Card title="Biggest gainers"><MoverList list={ranked.slice(0, 5)} /></Card>
                    <Card title="Biggest fallers"><MoverList list={[...ranked].reverse().slice(0, 5)} /></Card>
                    <Card title="Sectors today" className="md:col-span-2 lg:col-span-1">
                        <ul className="space-y-3">
                            {sectors.map((s) => (
                                <li key={s.name} className="grid grid-cols-[110px_1fr_56px] items-center gap-3 text-[13px]">
                                    <span className="truncate text-[var(--muted)]">{s.name}</span>
                                    <span className="relative h-2 rounded-full bg-[var(--page)]">
                                        <i className="absolute inset-y-0 left-1/2 w-px bg-[var(--line-strong)]" />
                                        <i className={cn('absolute inset-y-0 rounded-full transition-all duration-700', s.v >= 0 ? 'left-1/2 bg-[var(--up)]' : 'right-1/2 bg-[var(--down)]')} style={{ width: `${Math.min(Math.abs(s.v) / 3, 1) * 50}%` }} />
                                    </span>
                                    <span className={cn('text-right font-medium tabular-nums', s.v >= 0 ? 'text-[var(--up)]' : 'text-[var(--down)]')}>{s.v >= 0 ? '+' : ''}{s.v.toFixed(2)}%</span>
                                </li>
                            ))}
                        </ul>
                        <button type="button" onClick={onTerminal} className="mt-5 text-[13px] font-medium text-[var(--brand-ink)] hover:underline">See the full heatmap in Terminal →</button>
                    </Card>
                </div>

                {/* News */}
                <Card id="news" title="What's moving markets" right={<span className="flex items-center gap-1.5 text-[12px] text-[var(--faint)]"><i className="live-dot size-1.5 rounded-full bg-[var(--brand)]" />Live</span>}>
                    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {news.map((n) => (
                            <li key={n.id} className="rounded-[14px] bg-[var(--page)] p-4">
                                <p className="flex items-center gap-2 text-[12px] text-[var(--faint)]">
                                    {n.sym && <button type="button" onClick={() => pick(n.sym!)} className="rounded-full bg-[var(--card)] px-2 py-0.5 font-semibold text-[var(--brand-ink)] hover:bg-[var(--hover)]">{n.sym}</button>}
                                    <span>{ago(n.t, now)}</span>
                                </p>
                                <p className="mt-2 text-[14px] font-medium leading-snug">{n.h}</p>
                            </li>
                        ))}
                    </ul>
                </Card>

                <footer className="flex flex-wrap items-center justify-between gap-3 pb-4 text-[12px] text-[var(--faint)]">
                    <span className="flex items-center gap-2"><i className="size-1.5 rounded-full bg-[var(--warn)]" />Concept with simulated prices and headlines. Not investment advice.</span>
                    <span>Charts by <a href="https://www.tradingview.com/lightweight-charts/" target="_blank" rel="noreferrer" className="underline decoration-dotted underline-offset-2 hover:text-[var(--muted)]">TradingView Lightweight Charts™</a></span>
                </footer>
            </main>

            {/* Phones: sections one tap away */}
            <nav aria-label="Sections" className="fixed inset-x-3 bottom-3 z-30 grid grid-cols-4 rounded-[20px] border border-[var(--line-strong)] bg-[color-mix(in_oklch,var(--side)_88%,transparent)] p-1.5 shadow-[0_12px_40px_rgba(0,0,0,0.5)] backdrop-blur-xl lg:hidden">
                {SECTIONS.map((s) => (
                    <a key={s.id} href={`#${s.id}`} className="flex flex-col items-center gap-0.5 rounded-[14px] py-1.5 text-[11px] font-medium text-[var(--muted)] active:bg-[var(--hover)]">
                        <span aria-hidden className="text-[16px] leading-none">{s.icon}</span>{s.label}
                    </a>
                ))}
            </nav>
        </div>
    );
}
