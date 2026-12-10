'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Github } from 'lucide-react';
import SponsorLink from '@/components/sponsors/SponsorLink';
import { REPO_URL } from '@/lib/constants';
import { sidebarSponsors } from '@/lib/sponsors';
import { cn } from '@/lib/utils';
import { ALL, CLOCKS, TAPE, pct } from '../data';
import { BY_SYM, WATCH, money, reducedMotion, useFeed, type Quotes } from './feed';
import { PANELS, localTime } from './panels';
import SimpleAct from './SimpleAct';
import './terminal.css';

// Same query as terminal.css: wide and tall enough to pin the terminal and drive it with scroll
const PINNED = '(min-width: 1024px) and (min-height: 680px) and (prefers-reduced-motion: no-preference)';

function useNow() {
    const [now, setNow] = useState<Date | null>(null); // after mount: server and browser clocks differ
    useEffect(() => {
        const tick = () => setNow(new Date());
        tick();
        const id = setInterval(tick, 15_000);
        return () => clearInterval(id);
    }, []);
    return now;
}

// Types the command for the panel on screen
function useTyped(text: string) {
    const [out, setOut] = useState(text);
    useEffect(() => {
        if (reducedMotion()) return setOut(text);
        let i = 0;
        setOut('');
        const id = setInterval(() => {
            setOut(text.slice(0, ++i));
            if (i >= text.length) clearInterval(id);
        }, 38);
        return () => clearInterval(id);
    }, [text]);
    return out;
}

function Tape({ quotes }: { quotes: Quotes }) {
    const items = [
        ...TAPE.map((t) => ({ sym: t.sym, value: t.price.toLocaleString('en-US', { maximumFractionDigits: t.dp, minimumFractionDigits: t.dp }), chg: ((t.price * 7) % 3) - 1.2 })),
        ...WATCH.slice(0, 5).map((s) => ({ sym: s, value: money(s, quotes[s].price), chg: quotes[s].chg })),
    ];
    return (
        <div className="tl-tape" role="presentation">
            <div className="tl-tape-track">
                {[0, 1].map((copy) => (
                    <ul key={copy} aria-hidden={copy > 0 || undefined} aria-label={copy ? undefined : 'Ticker tape, illustrative prices'}>
                        {items.map((t) => (
                            <li key={t.sym}><b>{t.sym}</b><span className="num">{t.value}</span><span className={cn('num', t.chg >= 0 ? 'text-up' : 'text-down')}>{pct(t.chg)}</span></li>
                        ))}
                    </ul>
                ))}
            </div>
        </div>
    );
}

export default function Landing({ stars, forks }: { stars: string | null; forks: string | null }) {
    const quotes = useFeed();
    const now = useNow();
    const [active, setActive] = useState(0);
    const [sym, setSym] = useState('NVDA');
    const [value, setValue] = useState('');
    const [miss, setMiss] = useState('');
    const act = useRef<HTMLDivElement>(null);
    const input = useRef<HTMLInputElement>(null);
    const typed = useTyped(PANELS[active].code === 'GP' ? `chart ${sym}` : PANELS[active].say);

    // Scroll is the single source of truth for which panel is up
    useEffect(() => {
        const el = act.current!;
        let frame = 0;
        const read = () => {
            frame = 0;
            const vh = window.innerHeight;
            if (matchMedia(PINNED).matches) {
                const step = vh * 0.7;
                const y = -el.getBoundingClientRect().top;
                setActive(Math.max(0, Math.min(PANELS.length - 1, Math.floor(y / step))));
                // 0 to 1 while the Simple view slides up over the terminal
                el.style.setProperty('--out', String(Math.max(0, Math.min(1, (y - PANELS.length * step) / vh))));
            } else {
                el.style.setProperty('--out', '0');
                const sections = [...el.querySelectorAll<HTMLElement>('[data-panel]')];
                setActive(Math.max(0, sections.findLastIndex((s) => s.getBoundingClientRect().top < vh * 0.45)));
            }
        };
        const onScroll = () => { frame ||= requestAnimationFrame(read); };
        read();
        addEventListener('scroll', onScroll, { passive: true });
        addEventListener('resize', onScroll);
        return () => { removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); cancelAnimationFrame(frame); };
    }, []);

    const go = useCallback((i: number) => {
        const el = act.current!;
        const behavior: ScrollBehavior = reducedMotion() ? 'auto' : 'smooth';
        if (matchMedia(PINNED).matches) {
            scrollTo({ top: el.offsetTop + (i * 0.7 + 0.1) * innerHeight, behavior });
        } else {
            el.querySelectorAll('[data-panel]')[i]?.scrollIntoView({ behavior });
        }
    }, []);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            const typing = (e.target as HTMLElement).closest('input, textarea, [contenteditable]');
            if (((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !typing)) {
                e.preventDefault();
                input.current?.focus();
            } else if (!typing && !e.metaKey && !e.ctrlKey && !e.altKey && /^[0-9]$/.test(e.key)) {
                go(e.key === '0' ? 9 : Number(e.key) - 1);
            }
        };
        addEventListener('keydown', onKey);
        return () => removeEventListener('keydown', onKey);
    }, [go]);

    const run = (e: FormEvent) => {
        e.preventDefault();
        const cmd = value.trim().toUpperCase().replace(/\s*<?GO>?$/, '');
        if (!cmd) return;
        const panel = PANELS.findIndex((p) => p.code === cmd || p.name.toUpperCase() === cmd);
        const stock = ALL.find((i) => i.sym === cmd || i.name.toUpperCase().startsWith(cmd));
        if (panel >= 0) go(panel);
        else if (stock && quotes[stock.sym]) { setSym(stock.sym); go(2); }
        else return setMiss(`No command or ticker "${cmd}". Try ${PANELS.map((p) => p.code).join(', ')}.`);
        setMiss('');
        setValue('');
        input.current?.blur();
    };

    const ctx = { quotes, sym, now, stars };
    const open = now ? CLOCKS.filter((c) => localTime(now, c.tz, [c.open[0] + c.open[1] / 60, c.close[0] + c.close[1] / 60], 'days' in c ? c.days : undefined).live).length : null;

    return (
        <main className="tl">
            <div ref={act} className="tl-act" style={{ '--n': PANELS.length } as React.CSSProperties}>
                <div className="tl-stage">
                    <div className="tl-window">
                        <header className="tl-top">
                            <Link href="/" aria-label="OpenStock home" className="shrink-0">
                                <Image src="/assets/images/logo.png" alt="OpenStock" width={140} height={35} priority className="h-auto w-[96px] sm:w-[128px]" />
                            </Link>
                            <form onSubmit={run} className="tl-cmd" role="search">
                                <span className="font-bold text-brand-ink" aria-hidden>&gt;</span>
                                <input ref={input} value={value} onChange={(e) => { setValue(e.target.value); setMiss(''); }} aria-label="Command line: type a section code or a ticker" autoComplete="off" spellCheck={false} onKeyDown={(e) => e.key === 'Escape' && e.currentTarget.blur()} />
                                {!value && <span className="tl-ghost" aria-hidden>{typed}<span className="tl-caret" /></span>}
                                <kbd>⌘K</kbd>
                                {miss && <p role="status" className="tl-miss">{miss}</p>}
                            </form>
                            <div className="ms-auto flex shrink-0 items-center gap-1.5">
                                <a href={REPO_URL} target="_blank" rel="noreferrer" className="tl-btn is-small max-sm:hidden" aria-label="OpenStock on GitHub"><Github className="size-3.5" />{stars}</a>
                                <Link href="/sign-in" className="tl-btn is-small is-bare max-md:hidden">Sign in</Link>
                                <Link href="/sign-up" className="tl-btn is-small is-primary">Get started</Link>
                            </div>
                        </header>

                        <Tape quotes={quotes} />

                        <div className="tl-body">
                            <div className="tl-screen">
                                {PANELS.map(({ code, name, say, Body }, i) => (
                                    <section key={code} data-panel data-on={i === active} className="tl-panel" aria-label={name}>
                                        <p className="tl-path" aria-hidden><span>{code}</span>{say}</p>
                                        <div className="tl-panel-body"><Body {...ctx} /></div>
                                    </section>
                                ))}
                            </div>

                            <aside className="tl-side">
                                <p className="tl-side-head"><span>Watchlist</span><span>illustrative</span></p>
                                <ul>
                                    {WATCH.map((s) => (
                                        <li key={s}>
                                            <button type="button" aria-pressed={s === sym} onClick={() => { setSym(s); go(2); }}>
                                                <span className="min-w-0 text-start"><b>{s}</b><small>{BY_SYM[s].exch}</small></span>
                                                <span key={quotes[s].seq} className={cn('num text-end', quotes[s].dir > 0 && 'tl-up', quotes[s].dir < 0 && 'tl-down')}>
                                                    {money(s, quotes[s].price)}<small className={quotes[s].chg >= 0 ? 'text-up' : 'text-down'}>{pct(quotes[s].chg)}</small>
                                                </span>
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                                <div className="tl-spons">
                                    <p className="tl-side-head"><span>Sponsored</span><Link href="/sponsor">Become a sponsor</Link></p>
                                    <div>
                                        {sidebarSponsors().map((s) => (
                                            <SponsorLink key={s.slug} sponsor={s} placement="landing" title={s.name}>
                                                {s.logo && <img src={s.logo} alt={s.iconOnly ? '' : s.name} />}
                                                {(!s.logo || s.iconOnly) && <span>{s.name}</span>}
                                            </SponsorLink>
                                        ))}
                                    </div>
                                </div>
                            </aside>
                        </div>

                        <footer className="tl-status">
                            <span className="flex items-center gap-1.5"><span className="live-dot" />{open === null ? 'Connecting' : `${open} of ${CLOCKS.length} exchanges open`}</span>
                            <ul aria-label="Market clocks">
                                {CLOCKS.map((c) => (
                                    <li key={c.city}>{c.city} <span className="num">{now ? new Intl.DateTimeFormat('en-GB', { timeZone: c.tz, hour: '2-digit', minute: '2-digit' }).format(now) : '--:--'}</span></li>
                                ))}
                            </ul>
                            <span className="ms-auto max-md:hidden">AGPL-3.0{forks && ` · ${forks} forks`}</span>
                        </footer>

                        <nav className="tl-keys" aria-label="Sections">
                            {PANELS.map((p, i) => (
                                <button key={p.code} type="button" aria-current={i === active || undefined} onClick={() => go(i)}>
                                    <kbd>{(i + 1) % 10}</kbd><span>{p.name}</span>
                                </button>
                            ))}
                        </nav>
                    </div>
                </div>
            </div>
            <SimpleAct quotes={quotes} stars={stars} />
        </main>
    );
}
