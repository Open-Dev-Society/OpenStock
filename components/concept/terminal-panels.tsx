'use client';

// The research and account panels the terminal swaps into its grid slots.
import { useMemo, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { pctOf, type Feed, type Quote } from './feed';
import { Chg, Flash, Spark } from './ui';
import { ALL, SECTOR_OF, aiNews, candles, dividendYield, dpFor, filings, fmt, isUS, sentiment, type Instrument } from './data';
import { technicals } from './indicators';
import { LIMITS, alertText, type Alert, type AlertKind, type WorkspaceApi } from './store';
import type { T } from './terminal-i18n';

const line = 'border-[color-mix(in_oklch,var(--line)_70%,transparent)]';
const label = 'text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--faint)]';
const byS = (s: string) => ALL.find((i) => i.sym === s);
const ago = (m: number) => (m < 60 ? `${m}m` : m < 1440 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${Math.floor(m / 1440)}d`);

// Small tab strip used inside panel headers
export function Tabs<K extends string>({ value, items, onChange, label: aria }: { value: K; items: { id: K; label: ReactNode }[]; onChange: (k: K) => void; label: string }) {
    return (
        <div role="tablist" aria-label={aria} className="flex min-w-0 items-center gap-0.5 overflow-x-auto [scrollbar-width:none]">
            {items.map((i) => (
                <button key={i.id} type="button" role="tab" aria-selected={i.id === value} onClick={() => onChange(i.id)}
                    className={cn('shrink-0 rounded-[4px] px-1.5 py-0.5 font-mono text-[10px] font-semibold transition-colors', i.id === value ? 'bg-[var(--hover)] text-[var(--text)]' : 'text-[var(--faint)] hover:text-[var(--muted)]')}>
                    {i.label}
                </button>
            ))}
        </div>
    );
}

const Stat = ({ k, v }: { k: string; v: ReactNode }) => (
    <div className="flex justify-between gap-2"><dt className="text-[var(--faint)]">{k}</dt><dd className="text-right text-[var(--text)]">{v}</dd></div>
);

function Range({ lo, hi, at, title }: { lo: number; hi: number; at: number; title: string }) {
    const dp = dpFor(at);
    return (
        <div className="mt-2.5">
            <div className="flex justify-between font-mono text-[10px] uppercase tracking-wider text-[var(--faint)]"><span>{title}</span><span className="tabular-nums">{fmt(lo, dp)} – {fmt(hi, dp)}</span></div>
            <div className="relative mt-1.5 h-1 rounded-full bg-gradient-to-r from-[var(--down)] via-[var(--warn)] to-[var(--up)] opacity-70">
                <i className="absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[var(--page)] bg-[var(--text)] transition-[left] duration-500"
                    style={{ left: `${Math.min(Math.max((at - lo) / (hi - lo || 1), 0), 1) * 100}%` }} />
            </div>
        </div>
    );
}

// ---------- DES: overview, technicals, financials ----------

export type DesTab = 'ov' | 'ta' | 'fa' | 'ob';

export function Des({ inst, q, tab, depth }: { inst: Instrument; q: Quote; tab: DesTab; depth: ReactNode }) {
    // A year of daily bars for the 52-week range and the technicals gauge
    const year = useMemo(() => candles(inst, '1Y', inst.price, 1_765_000_000), [inst]);
    const ta = useMemo(() => technicals(year), [year]);
    const dp = dpFor(q.price);
    const chgAbs = q.price - q.prev;
    const dy = dividendYield(inst.sym, inst.pe);
    const hi52 = Math.max(q.high, ...year.map((b) => b.high)), lo52 = Math.min(q.low, ...year.map((b) => b.low));
    const pe = inst.pe ? inst.pe.toFixed(1) : '—';

    if (tab === 'ob') return <>{depth}</>;
    return (
        <div className="px-3 pb-3 pt-2.5 font-mono text-[11px] tabular-nums">
            <div className="flex items-baseline gap-2">
                <span className="text-[24px] font-semibold leading-none tracking-tight"><Flash seq={q.seq} dir={q.dir}>{inst.ccy}{fmt(q.price, dp)}</Flash></span>
                <span className={cn('text-[12px]', chgAbs >= 0 ? 'text-[var(--up)]' : 'text-[var(--down)]')}>{chgAbs >= 0 ? '+' : '−'}{fmt(Math.abs(chgAbs), dp)}</span>
                <Chg v={pctOf(q)} className="text-[12px]" />
            </div>

            {tab === 'ov' && <>
                <dl className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-1">
                    <Stat k="Open" v={fmt(q.open, dp)} /><Stat k="Prev close" v={fmt(q.prev, dp)} />
                    <Stat k="High" v={fmt(q.high, dp)} /><Stat k="Low" v={fmt(q.low, dp)} />
                    <Stat k="Volume" v={`${(q.vol / 1e6).toFixed(2)}M`} /><Stat k="Mkt cap" v={inst.cap} />
                    <Stat k="P/E" v={pe} /><Stat k="Div yield" v={dy ? `${dy.toFixed(2)}%` : '—'} />
                </dl>
                <Range title="Day range" lo={q.low} hi={q.high} at={q.price} />
                <Range title="52-week range" lo={lo52} hi={hi52} at={q.price} />
                <p className={cn(label, 'mt-3 border-t pt-2', line)}>Profile</p>
                <dl className="mt-1.5 grid grid-cols-1 gap-y-1">
                    <Stat k="Name" v={inst.name} />
                    <Stat k="Sector" v={SECTOR_OF[inst.sym] ?? (inst.exch === 'CRYPTO' ? 'Digital assets' : inst.exch === 'FX' ? 'Currencies' : '—')} />
                    <Stat k="Exchange" v={inst.exch} />
                    <Stat k="Currency" v={inst.ccy.trim() || 'quote ccy'} />
                </dl>
            </>}

            {tab === 'ta' && <>
                <Gauge score={ta.score} rating={ta.rating} />
                <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1">
                    <Stat k="MA buy" v={<span className="text-[var(--up)]">{ta.ma.buy}</span>} />
                    <Stat k="MA sell" v={<span className="text-[var(--down)]">{ta.ma.sell}</span>} />
                    <Stat k="Osc buy" v={<span className="text-[var(--up)]">{ta.osc.buy}</span>} />
                    <Stat k="Osc sell" v={<span className="text-[var(--down)]">{ta.osc.sell}</span>} />
                    <Stat k="Osc neutral" v={ta.osc.neutral} />
                    <Stat k="RSI (14)" v={<span className={ta.rsi > 70 ? 'text-[var(--down)]' : ta.rsi < 30 ? 'text-[var(--up)]' : ''}>{ta.rsi.toFixed(1)}</span>} />
                </dl>
                <p className="mt-2.5 font-sans text-[11px] leading-snug text-[var(--faint)]">Twelve moving averages (10 to 200, simple and exponential) and three oscillators (RSI, MACD, Stochastic) vote on daily bars.</p>
            </>}

            {tab === 'fa' && <>
                <p className={cn(label, 'mt-3 flex items-center gap-2')}>Key figures <span className="rounded-[3px] border border-[var(--warn)] px-1 text-[9px] text-[var(--warn)]">SIMULATED</span></p>
                <dl className="mt-1.5 grid grid-cols-1 gap-y-1">
                    <Stat k="P/E (ttm)" v={pe} />
                    <Stat k="Market cap" v={inst.cap} />
                    <Stat k="Dividend yield" v={dy ? `${dy.toFixed(2)}%` : '—'} />
                    <Stat k="Earnings yield" v={inst.pe ? `${(100 / inst.pe).toFixed(2)}%` : '—'} />
                </dl>
                <p className="mt-2.5 font-sans text-[11px] leading-snug text-[var(--faint)]">The real app shows reported financials from Finnhub. This concept only shows figures it can derive honestly from its simulated quote.</p>
            </>}
        </div>
    );
}

function Gauge({ score, rating }: { score: number; rating: string }) {
    const a = Math.PI * (1 - (score + 1) / 2); // -1 → left, +1 → right
    const x = 60 + Math.cos(a) * 42, y = 58 - Math.sin(a) * 42;
    const tone = score > 0.1 ? 'var(--up)' : score < -0.1 ? 'var(--down)' : 'var(--muted)';
    return (
        <div className="mt-2 flex items-center gap-3">
            <svg width={120} height={66} viewBox="0 0 120 66" aria-hidden>
                <defs><linearGradient id="g-ta" x1="0" x2="1"><stop offset="0" stopColor="var(--down)" /><stop offset="0.5" stopColor="var(--line-strong)" /><stop offset="1" stopColor="var(--up)" /></linearGradient></defs>
                <path d="M10 58 A50 50 0 0 1 110 58" fill="none" stroke="url(#g-ta)" strokeWidth={6} strokeLinecap="round" opacity={0.75} />
                <line x1={60} y1={58} x2={x} y2={y} stroke="var(--text)" strokeWidth={2} strokeLinecap="round" style={{ transition: 'all 500ms var(--ui-ease)' }} />
                <circle cx={60} cy={58} r={3.5} fill="var(--text)" />
            </svg>
            <div>
                <p className={label}>Summary</p>
                <p className="text-[16px] font-semibold" style={{ color: tone }}>{rating}</p>
                <p className="text-[10px] text-[var(--faint)]">score {score >= 0 ? '+' : ''}{score.toFixed(2)}</p>
            </div>
        </div>
    );
}

// ---------- SENT ----------

export function Sent({ sym }: { sym: string }) {
    const rows = useMemo(() => sentiment(sym), [sym]);
    const avg = rows.reduce((a, r) => a + r.score, 0) / rows.length;
    return (
        <div className="px-3 py-2.5 font-mono text-[11px] tabular-nums">
            <p className="flex items-baseline justify-between"><span className={label}>{sym} · overall</span>
                <span className={cn('text-[13px] font-semibold', avg >= 0 ? 'text-[var(--up)]' : 'text-[var(--down)]')}>{avg >= 0 ? '+' : ''}{avg.toFixed(2)} {avg > 0.15 ? 'Bullish' : avg < -0.15 ? 'Bearish' : 'Mixed'}</span></p>
            <ul className="mt-2 space-y-2.5">
                {rows.map((r) => (
                    <li key={r.source}>
                        <div className="flex items-baseline justify-between gap-2">
                            <span className="font-semibold text-[var(--text)]">{r.source}</span>
                            <span className="text-[var(--muted)]">{r.source === 'Polymarket' ? `${r.volume}%` : r.volume.toLocaleString('en-US')}</span>
                        </div>
                        {/* Diverging bar: centre is neutral */}
                        <div className="relative mt-1 h-1.5 rounded-full bg-[var(--card)]">
                            <i className="absolute inset-y-0 left-1/2 w-px bg-[var(--line-strong)]" />
                            <i className={cn('absolute inset-y-0 rounded-full', r.score >= 0 ? 'left-1/2 bg-[var(--up)]' : 'right-1/2 bg-[var(--down)]')} style={{ width: `${Math.min(Math.abs(r.score), 1) * 50}%` }} />
                        </div>
                        <p className="mt-0.5 flex justify-between gap-2 font-sans text-[10px] text-[var(--faint)]"><span className="truncate">{r.note}</span><span className="font-mono">{r.score >= 0 ? '+' : ''}{r.score.toFixed(2)}</span></p>
                    </li>
                ))}
            </ul>
        </div>
    );
}

// ---------- N: AI-rated news for the active symbol ----------

export function AiNewsList({ inst, onSym }: { inst: Instrument; onSym?: (s: string) => void }) {
    const items = useMemo(() => aiNews(inst.sym, inst.name), [inst]);
    return (
        <ol>
            {items.map((n) => (
                <li key={n.h} dir="auto" className={cn('flex gap-2.5 border-b px-3 py-2', line)}>
                    <span title="Relevance, 1 to 10" className={cn('mt-0.5 grid size-6 shrink-0 place-items-center rounded-[5px] font-mono text-[11px] font-semibold tabular-nums',
                        n.score >= 8 ? 'bg-[var(--brand-soft)] text-[var(--brand-ink)]' : n.score >= 5 ? 'bg-[var(--card)] text-[var(--text)]' : 'bg-[var(--card)] text-[var(--faint)]')}>{n.score}</span>
                    <div className="min-w-0">
                        <p className="text-[12px] leading-snug text-[var(--text)]">{n.h}</p>
                        <p className="mt-0.5 text-[11px] leading-snug text-[var(--muted)]"><span className="font-mono text-[9px] font-semibold tracking-wider text-[var(--brand-ink)]">WHAT IT MEANS </span>{n.means}</p>
                        <p className="mt-0.5 font-mono text-[10px] text-[var(--faint)]">
                            {onSym ? <button type="button" onClick={() => onSym(inst.sym)} className="font-semibold hover:text-[var(--muted)]">{inst.sym}</button> : inst.sym} · {n.source} · {ago(n.ago)} ago
                        </p>
                    </div>
                </li>
            ))}
        </ol>
    );
}

// ---------- CF: SEC filings ----------

export function Filings({ inst, now }: { inst: Instrument; now: Date | null }) {
    if (!isUS(inst.exch)) return <p className="px-3 py-4 text-[12px] text-[var(--muted)]">SEC filings cover US-listed companies. {inst.sym} trades on {inst.exch}.</p>;
    const d = (n: number) => (now ? new Date(now.getTime() - n * 864e5).toISOString().slice(0, 10) : '----------');
    return (
        <table className="w-full font-mono text-[11px] tabular-nums">
            <thead><tr className={cn(label, 'text-left')}><th className="px-3 py-1.5 font-semibold">Form</th><th className="py-1.5 font-semibold">Description</th><th className="px-3 py-1.5 text-right font-semibold">Filed</th></tr></thead>
            <tbody>
                {filings(inst.sym).map((f) => (
                    <tr key={f.form} className={cn('border-t', line)}>
                        <td className="px-3 py-1.5"><span className="rounded-[3px] bg-[var(--card)] px-1 font-semibold text-[var(--brand-ink)]">{f.form}</span></td>
                        <td className="py-1.5 font-sans text-[12px] text-[var(--text)]">{f.title}</td>
                        <td className="px-3 py-1.5 text-right text-[var(--muted)]">{d(f.daysAgo)}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}

// ---------- WL: starred and named lists ----------

export function Watchlist({ w, feed, sym, syms: all, listId, pick }: { w: WorkspaceApi; feed: Feed; sym: string; syms: string[]; listId?: string; pick: (s: string) => void }) {
    const named = w.ws.lists.find((l) => l.id === listId);
    const syms = all.filter((s) => feed.quotes[s]);
    return (
        <ul className="h-full overflow-y-auto pb-1 [scrollbar-width:thin]">
            {syms.length === 0 && <li className="px-3 py-4 text-[12px] text-[var(--faint)]">Empty. Add stocks from any row with the list menu.</li>}
            {syms.map((s) => {
                const q = feed.quotes[s];
                const on = s === sym;
                const starred = w.ws.starred.includes(s);
                return (
                    <li key={s} className={cn('group relative flex items-center gap-2 px-2 py-[5px] transition-colors hover:bg-[var(--side)]', on && 'bg-[var(--side)]')}>
                        {on && <i className="absolute inset-y-1 start-0 w-[2px] rounded-full bg-[var(--brand)]" />}
                        <button type="button" onClick={() => w.toggleStar(s)} aria-pressed={starred} aria-label={`${starred ? 'Unstar' : 'Star'} ${s}`}
                            className={cn('grid size-5 shrink-0 place-items-center rounded-[4px] text-[12px] hover:bg-[var(--hover)]', starred ? 'text-[var(--warn)]' : 'text-[var(--faint)]')}>
                            <StarIcon on={starred} />
                        </button>
                        <button type="button" onClick={() => pick(s)} aria-current={on || undefined} className="flex min-w-0 flex-1 items-center gap-2 text-start">
                            <span className="min-w-0 flex-1">
                                <span className="block font-mono text-[12px] font-semibold leading-tight">{s}</span>
                                <span className="block truncate text-[10px] leading-tight text-[var(--faint)]">{byS(s)?.exch}</span>
                            </span>
                            <Spark data={q.hist} up={pctOf(q) >= 0} w={44} h={18} />
                            <span className="w-[74px] text-end">
                                <span className="block font-mono text-[12px] leading-tight tabular-nums"><Flash seq={q.seq} dir={q.dir}>{fmt(q.price, dpFor(q.price))}</Flash></span>
                                <Chg v={pctOf(q)} className="block text-[10px] leading-tight" />
                            </span>
                        </button>
                        <select aria-label={`Add ${s} to a list`} value="" onChange={(e) => e.target.value && w.addToList(e.target.value, s)}
                            className="w-5 shrink-0 cursor-pointer appearance-none rounded-[4px] bg-transparent text-center font-mono text-[13px] text-[var(--faint)] hover:bg-[var(--hover)] focus:bg-[var(--hover)]">
                            <option value="">+</option>
                            {w.ws.lists.map((l) => <option key={l.id} value={l.id} disabled={l.syms.includes(s)}>{l.name} ({l.syms.length}/{LIMITS.perList})</option>)}
                        </select>
                        {named && (
                            <button type="button" onClick={() => w.removeFromList(named.id, s)} aria-label={`Remove ${s} from ${named.name}`}
                                className="grid size-5 shrink-0 place-items-center rounded-[4px] font-mono text-[12px] text-[var(--faint)] hover:bg-[var(--hover)] hover:text-[var(--down)]">×</button>
                        )}
                    </li>
                );
            })}
        </ul>
    );
}

const StarIcon = ({ on }: { on: boolean }) => (
    <svg width={12} height={12} viewBox="0 0 24 24" aria-hidden><path d="M12 2.5l2.9 6.2 6.6.7-5 4.5 1.4 6.6L12 17.2l-5.9 3.3 1.4-6.6-5-4.5 6.6-.7z" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={2} strokeLinejoin="round" /></svg>
);

// ---------- ALRT ----------

export function Alerts({ w, sym, feed, onTrigger, t }: { w: WorkspaceApi; sym: string; feed: Feed; onTrigger: (a: Alert) => void; t: T }) {
    const [kind, setKind] = useState<AlertKind>('above');
    const [ma, setMa] = useState<20 | 50 | 100 | 200>(50);
    const [val, setVal] = useState('');
    const price = feed.quotes[sym]?.price ?? 0;
    const cross = kind === 'cross-up' || kind === 'cross-down';
    const num = Number(val || (kind === 'above' ? price * 1.05 : price * 0.95).toFixed(dpFor(price)));
    const field = 'h-6 rounded-[5px] border border-[var(--line-strong)] bg-[var(--page)] px-1.5 font-mono text-[11px] text-[var(--text)] outline-none focus:border-[var(--brand)]';
    return (
        <div className="flex h-full flex-col">
            <form className={cn('flex shrink-0 flex-wrap items-center gap-1.5 border-b px-3 py-2', line)}
                onSubmit={(e) => { e.preventDefault(); w.addAlert(cross ? { sym, kind, ma } : { sym, kind, value: num }); setVal(''); }}>
                <span className="font-mono text-[11px] font-semibold">{sym}</span>
                <select aria-label="Condition" value={kind} onChange={(e) => setKind(e.target.value as AlertKind)} className={field}>
                    <option value="above">rises above</option><option value="below">falls below</option>
                    <option value="cross-up">crosses above MA</option><option value="cross-down">crosses below MA</option>
                </select>
                {cross
                    ? <select aria-label="Moving average" value={ma} onChange={(e) => setMa(Number(e.target.value) as 20 | 50 | 100 | 200)} className={field}>{[20, 50, 100, 200].map((n) => <option key={n} value={n}>{n}-day</option>)}</select>
                    : <input aria-label="Target price" inputMode="decimal" value={val} onChange={(e) => setVal(e.target.value.replace(/[^\d.]/g, ''))} placeholder={num.toString()} className={cn(field, 'w-20 tabular-nums')} />}
                <button type="submit" className="h-6 rounded-[5px] bg-[var(--brand)] px-2 text-[11px] font-semibold text-[var(--on-brand)]">{t.create}</button>
            </form>
            <ul className="min-h-0 flex-1 overflow-y-auto [scrollbar-width:thin]">
                {w.ws.alerts.map((a) => {
                    const inst = byS(a.sym);
                    return (
                        <li key={a.id} className={cn('flex items-center gap-2 border-b px-3 py-1.5', line)}>
                            <i className={cn('size-1.5 shrink-0 rounded-full', a.status === 'active' ? 'live-dot bg-[var(--up)]' : 'bg-[var(--warn)]')} />
                            <span className="w-14 shrink-0 font-mono text-[11px] font-semibold">{a.sym}</span>
                            <span className="min-w-0 flex-1 text-[11px] leading-snug text-[var(--muted)]">{alertText(a, inst?.ccy.trim() ? inst.ccy : '')}</span>
                            <span className={cn('shrink-0 font-mono text-[9px] tracking-wider', a.status === 'active' ? 'text-[var(--faint)]' : 'text-[var(--warn)]')}>{(a.status === 'active' ? t.active : t.triggered).toUpperCase()}</span>
                            {a.status === 'active' && (
                                <button type="button" onClick={() => { w.triggerAlert(a.id); onTrigger(a); }} className="shrink-0 rounded-[4px] border border-[var(--line-strong)] px-1.5 text-[10px] text-[var(--muted)] hover:text-[var(--text)]">{t.simulate}</button>
                            )}
                            <button type="button" onClick={() => w.removeAlert(a.id)} aria-label={`${t.del} ${a.sym}`} className="grid size-5 shrink-0 place-items-center rounded-[4px] text-[12px] text-[var(--faint)] hover:bg-[var(--hover)] hover:text-[var(--down)]">×</button>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}

// Styled after the alert email: heading and time, the stock card, a details box, then the callout
export function AlertToast({ a, price, now, onClose }: { a: Alert; price: number; now: Date | null; onClose: () => void }) {
    const inst = byS(a.sym);
    const ccy = inst?.ccy.trim() ? inst.ccy : '';
    const up = a.kind === 'above' || a.kind === 'cross-up';
    return (
        <div role="alert" className="cmd-pop fixed end-3 top-[128px] z-50 max-lg:bottom-3 max-lg:top-auto w-[320px] max-w-[calc(100vw-24px)] overflow-hidden rounded-[12px] border border-[var(--line-strong)] bg-[var(--card)] shadow-[0_18px_50px_rgba(0,0,0,0.6)]">
            <div className="flex items-center justify-between border-b border-[var(--line)] px-3.5 py-2">
                <span className="font-mono text-[10px] font-semibold tracking-wider text-[var(--muted)]">OPENSTOCK · EMAIL PREVIEW</span>
                <button type="button" onClick={onClose} aria-label="Dismiss" className="text-[13px] text-[var(--faint)] hover:text-[var(--text)]">×</button>
            </div>
            <div className="px-3.5 py-3 text-center">
                <p className="text-[15px] font-semibold text-[var(--text)]">{up ? 'Price above target' : 'Price below target'}</p>
                <p className="font-mono text-[10px] text-[var(--faint)]">{now?.toUTCString().replace('GMT', 'UTC')}</p>
            </div>
            <div className="mx-3.5 rounded-[8px] bg-[var(--page)] px-3 py-2.5">
                <p className="font-mono text-[14px] font-semibold">{a.sym}</p>
                <p className="text-[11px] text-[var(--faint)]">{inst?.name}</p>
                <p className="mt-1.5 text-[10px] text-[var(--faint)]">Current price</p>
                <p className={cn('font-mono text-[20px] font-semibold tabular-nums', up ? 'text-[var(--up)]' : 'text-[var(--down)]')}>{ccy}{fmt(price, dpFor(price))}</p>
            </div>
            <div className="mx-3.5 mt-2 rounded-[8px] border border-[var(--line)] px-3 py-2 text-[11px] text-[var(--muted)]">
                <p className="font-semibold text-[var(--text)]">Alert details</p>
                <p><b className="text-[var(--faint)]">Target:</b> {a.value != null ? `${ccy}${a.value}` : `${a.ma}-day moving average`}</p>
                <p><b className="text-[var(--faint)]">Trigger:</b> {alertText(a, ccy)}</p>
            </div>
            <p className="mx-3.5 my-3 rounded-[8px] bg-[var(--brand-soft)] px-3 py-2 text-[11px] text-[var(--brand-ink)]">Alert triggered. Review your position; this is not investment advice.</p>
        </div>
    );
}
