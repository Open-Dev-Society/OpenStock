'use client';

import Link from 'next/link';
import { useState, type CSSProperties, type ReactNode } from 'react';
import SponsorLink from '@/components/sponsors/SponsorLink';
import { DISCORD_URL, REPO_URL } from '@/lib/constants';
import { REGISTERED_USERS, sidebarSponsors } from '@/lib/sponsors';
import { cn } from '@/lib/utils';
import Chart, { INDICATORS, type Indicator } from './Chart';
import { money, type Quotes } from './feed';

export type Ctx = { quotes: Quotes; sym: string; now: Date | null; stars: string | null };

// Staggered entrance: each line waits its turn when its panel comes up
const In = ({ d, className, children }: { d: number; className?: string; children: ReactNode }) => (
    <div className={cn('tl-in', className)} style={{ '--d': d } as CSSProperties}>{children}</div>
);

const Title = ({ children }: { children: ReactNode }) => <In d={0}><h2 className="tl-h2">{children}</h2></In>;
const Lead = ({ children }: { children: ReactNode }) => <In d={1}><p className="tl-lead">{children}</p></In>;

const Key = ({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) => (
    <button type="button" aria-pressed={on} onClick={onClick} className="tl-chip">{children}</button>
);

// Typed by CSS, so the whole sentence is in the HTML for readers and search engines
const Typed = ({ text, from = 0, className }: { text: string; from?: number; className?: string }) => {
    let n = from;
    return (
        <span className={className}>
            {text.split(' ').map((word, w) => (
                <span key={w}>
                    {w > 0 && ' '}
                    <span className="inline-block whitespace-nowrap">
                        {[...word].map((c, i) => <span key={i} className="tl-char" style={{ '--c': n++ } as CSSProperties}>{c}</span>)}
                    </span>
                </span>
            ))}
        </span>
    );
};

export function Why() {
    return (
        <>
            <h1 className="tl-h1">
                <Typed text="The market terminal" /> <Typed text="that costs nothing." from={19} className="text-brand-ink" />
                <span className="tl-caret" aria-hidden />
            </h1>
            <In d={5}><p className="tl-lead">Free and open source, built by Open Dev Society. An alternative to the Bloomberg Terminal and to paid TradingView plans.</p></In>
            <In d={7} className="mt-7 max-w-[640px]">
                <dl className="tl-ledger">
                    <div>
                        <dt>Bloomberg Terminal</dt>
                        <dd className="num">~$30,000 <span>a seat, a year</span></dd>
                        <span className="tl-cost" style={{ '--w': 1 } as CSSProperties} />
                    </div>
                    <div>
                        <dt>OpenStock</dt>
                        <dd className="num text-brand-ink">$0 <span>AGPL-3.0</span></dd>
                        <span className="tl-cost is-zero" />
                    </div>
                </dl>
            </In>
            <In d={9} className="mt-7 flex flex-wrap gap-2">
                <Link href="/sign-up" className="tl-btn is-primary">Get started free</Link>
                <a href={REPO_URL} target="_blank" rel="noreferrer" className="tl-btn">Read the source</a>
            </In>
        </>
    );
}

const MARKETS = [
    { name: 'United States', code: 'US', tz: 'America/New_York', open: [9.5, 16] },
    { name: 'India', code: 'IN', tz: 'Asia/Kolkata', open: [9.25, 15.5] },
    { name: 'Germany', code: 'DE', tz: 'Europe/Berlin', open: [9, 17.5] },
    { name: 'Canada', code: 'CA', tz: 'America/Toronto', open: [9.5, 16] },
    { name: 'Australia', code: 'AU', tz: 'Australia/Sydney', open: [10, 16] },
    { name: 'Saudi Arabia', code: 'SA', tz: 'Asia/Riyadh', open: [10, 15], days: [0, 1, 2, 3, 4] },
    { name: 'Poland', code: 'PL', tz: 'Europe/Warsaw', open: [9, 17] },
    { name: 'Crypto', code: 'CR', tz: 'UTC', open: [0, 24], days: [0, 1, 2, 3, 4, 5, 6] },
    { name: 'Forex', code: 'FX', tz: 'UTC', open: [0, 24] },
] as const;

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Regular hours only; exchange holidays aren't tracked
export function localTime(now: Date, tz: string, open: readonly number[], days: readonly number[] = [1, 2, 3, 4, 5]) {
    const part = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: tz, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now).map((p) => [p.type, p.value]));
    const h = Number(part.hour) + Number(part.minute) / 60;
    return { time: `${part.hour}:${part.minute}`, live: days.includes(DAYS.indexOf(part.weekday)) && h >= open[0] && h < open[1] };
}

export function Markets({ now }: Ctx) {
    return (
        <>
            <Title>Nine markets. One switch.</Title>
            <Lead>Each with an index pulse and top stories. Heatmaps and leaders for most; movers and a quotes table for Saudi Arabia and Poland.</Lead>
            <ul className="tl-table mt-6">
                {MARKETS.map((m, i) => {
                    const t = now ? localTime(now, m.tz, m.open, 'days' in m ? m.days : undefined) : null;
                    return (
                        <li key={m.code} className="tl-in" style={{ '--d': 2 + i * 0.5 } as CSSProperties}>
                            <span className="text-faint">{m.code}</span>
                            <span className="font-medium">{m.name}</span>
                            <span className="num text-faint">{t ? t.time : '--:--'}</span>
                            <span className={cn('tl-state', t?.live && 'is-live')}>{t?.live ? 'Open' : 'Closed'}</span>
                        </li>
                    );
                })}
            </ul>
            <p className="tl-note">Saudi and Polish prices come from Yahoo Finance, delayed. Crypto times are UTC.</p>
        </>
    );
}

export function Charting({ quotes, sym }: Ctx) {
    const [on, setOn] = useState<Indicator[]>(['SMA', 'Bollinger', 'RSI']);
    const toggle = (k: Indicator) => setOn((v) => (v.includes(k) ? v.filter((x) => x !== k) : [...v, k]));
    const q = quotes[sym];
    return (
        <>
            <In d={0} className="flex flex-wrap items-baseline justify-between gap-x-4">
                <h2 className="tl-h2">Candles, and eight indicators.</h2>
                <p className="num text-[15px]"><span className="text-faint">{sym}</span> {money(sym, q.price)} <span className={q.chg >= 0 ? 'text-up' : 'text-down'}>{q.chg >= 0 ? '+' : ''}{q.chg.toFixed(2)}%</span></p>
            </In>
            <In d={2} className="tl-grow mt-4 flex min-h-[240px] flex-col"><Chart sym={sym} last={q.price} on={on} className="flex h-full min-h-[240px] flex-col" /></In>
            <In d={3} className="mt-4 flex flex-wrap gap-1.5">
                {INDICATORS.map((k) => <Key key={k} on={on.includes(k)} onClick={() => toggle(k)}>{k}</Key>)}
            </In>
            <p className="tl-note">Pick once and they stay on every chart. In the app: drawing tools, fullscreen, financials, technicals, profile and dividend yield. Type a ticker above to switch.</p>
        </>
    );
}

export function Alerts({ quotes, sym }: Ctx) {
    const [kind, setKind] = useState<'above' | 'below' | 'ma'>('ma');
    const [days, setDays] = useState(50);
    const target = quotes[sym].price * (kind === 'above' ? 1.05 : 0.95);
    const command = kind === 'ma' ? `alert ${sym} crosses MA${days}` : `alert ${sym} ${kind} ${target.toFixed(0)}`;
    return (
        <>
            <Title>It watches. You get an email.</Title>
            <Lead>A price above or below your target, or a cross of the 20, 50, 100 or 200-day moving average. Checked every 5 minutes in realtime mode.</Lead>
            <In d={2} className="mt-6 flex flex-wrap gap-1.5">
                <Key on={kind === 'above'} onClick={() => setKind('above')}>Above price</Key>
                <Key on={kind === 'below'} onClick={() => setKind('below')}>Below price</Key>
                <Key on={kind === 'ma'} onClick={() => setKind('ma')}>Moving average</Key>
            </In>
            {kind === 'ma' && <div className="mt-2 flex flex-wrap gap-1.5">{[20, 50, 100, 200].map((d) => <Key key={d} on={days === d} onClick={() => setDays(d)}>{d}-day</Key>)}</div>}
            <In d={3} className="tl-card mt-5 max-w-[560px]">
                <p className="text-[13px] text-brand-ink">&gt; {command}</p>
                <p className="mt-4 text-[11px] text-faint">Email, example</p>
                <p className="mt-1 font-semibold">{kind === 'ma' ? `${sym} crossed its ${days}-day moving average` : `${sym} went ${kind} ${money(sym, target)}`}</p>
            </In>
            <p className="tl-note">Also: a starred watchlist of 50 stocks, 10 named lists, and an AI-written digest of your week every Monday.</p>
        </>
    );
}

const NEWS = [
    [9, 'Chipmaker raises quarterly guidance', 'Directly changes the revenue outlook.'],
    [7, 'Large customer expands data-centre spend', 'Likely demand, not yet booked.'],
    [4, 'Analysts debate sector valuations', 'Context only.'],
    [2, 'Market wrap mentions the name in passing', 'Little to act on.'],
] as const;

export function News() {
    return (
        <>
            <Title>News with a score on it.</Title>
            <Lead>Recent stories rated 1 to 10 for relevance, each with what it means for the stock.</Lead>
            <ul className="mt-6 max-w-[760px]">
                {NEWS.map(([score, head, why], i) => (
                    <li key={head} className="tl-in tl-row" style={{ '--d': 2 + i } as CSSProperties}>
                        <span className={cn('tl-score num', score >= 7 && 'is-hot')}>{score}</span>
                        <span className="min-w-0">
                            <span className="block font-medium">{head}</span>
                            <span className="block text-[12.5px] text-faint">{why}</span>
                        </span>
                    </li>
                ))}
            </ul>
            <p className="tl-note">Example headlines. AI ratings use an AlphAI key.</p>
        </>
    );
}

const SOURCES = [['Reddit', 68], ['X', 57], ['News', 74], ['Polymarket', 61]] as const;

export function Sentiment({ sym }: Ctx) {
    return (
        <>
            <Title>The crowd, measured.</Title>
            <Lead>Sentiment from Reddit, X, the news and Polymarket, side by side for each stock.</Lead>
            <dl className="mt-8 grid max-w-[680px] gap-5">
                {SOURCES.map(([name, v], i) => (
                    <In key={name} d={2 + i} className="grid grid-cols-[104px_minmax(0,1fr)_40px] items-center gap-4">
                        <dt className="text-[13px] text-faint">{name}</dt>
                        <dd className="tl-meter"><span style={{ width: `${v}%` }} /></dd>
                        <dd className="num text-end text-[22px] font-medium tracking-[-0.04em]">{v}</dd>
                    </In>
                ))}
            </dl>
            <p className="tl-note">Example values for {sym}. Needs an Adanos key.</p>
        </>
    );
}

const LANGS = {
    en: { label: 'English', dir: 'ltr', title: 'Your market, in your language.', rows: [['Watchlist', 'Starred stocks and named lists'], ['Alerts', 'Sent to your email'], ['Weekly digest', 'Every Monday']] },
    pl: { label: 'Polski', dir: 'ltr', title: 'Twój rynek, w Twoim języku.', rows: [['Obserwowane', 'Oznaczone spółki i własne listy'], ['Alerty', 'Wysyłane e-mailem'], ['Przegląd tygodnia', 'W każdy poniedziałek']] },
    ar: { label: 'العربية', dir: 'rtl', title: 'سوقك، بلغتك.', rows: [['قائمة المتابعة', 'الأسهم المميزة والقوائم المسماة'], ['التنبيهات', 'تصلك بالبريد الإلكتروني'], ['الملخص الأسبوعي', 'كل يوم إثنين']] },
} as const;

export function Language() {
    const [lang, setLang] = useState<keyof typeof LANGS>('en');
    const l = LANGS[lang];
    return (
        <>
            <In d={0} className="flex flex-wrap gap-1.5">
                {(Object.keys(LANGS) as (keyof typeof LANGS)[]).map((k) => <Key key={k} on={k === lang} onClick={() => setLang(k)}><span lang={k}>{LANGS[k].label}</span></Key>)}
            </In>
            {/* The whole panel body turns around, the way the app does */}
            <div key={lang} lang={lang} dir={l.dir} className={cn('tl-flip mt-6', lang === 'ar' && 'tl-ar')}>
                <h2 className="tl-h2">{l.title}</h2>
                <ul className="mt-6 max-w-[760px]">
                    {l.rows.map(([a, b], i) => (
                        <li key={a} className="tl-row">
                            <span className="num text-faint">{i + 1}</span>
                            <span className="font-medium">{a}</span>
                            <span className="ms-auto text-[13px] text-faint">{b}</span>
                        </li>
                    ))}
                </ul>
            </div>
            <p className="tl-note">The app, sign-in pages and emails in English, Polish and Arabic, right to left. Fits phones from 320px.</p>
        </>
    );
}

export function SelfHost() {
    return (
        <>
            <Title>Run it on your own machine.</Title>
            <Lead>Docker, Railway, Vercel, or Cloudflare Workers (experimental). Your keys, your data, quotes every 15 seconds in realtime mode.</Lead>
            <In d={2} className="tl-card mt-6 max-w-[720px] overflow-x-auto">
                <pre className="text-[13px] leading-7">
                    <span className="text-faint">$ </span>git clone {REPO_URL}.git{'\n'}
                    <span className="text-faint">$ </span>cd OpenStock{'\n'}
                    <span className="text-faint"># add your keys to .env</span>{'\n'}
                    <span className="text-brand-ink">NEXT_PUBLIC_OPENSTOCK_DATA_MODE</span>=realtime{'\n'}
                    <span className="text-faint">$ </span>docker compose up -d --build
                </pre>
            </In>
            <In d={3} className="mt-5 flex flex-wrap gap-2">
                <a href={`${REPO_URL}#self-hosting`} target="_blank" rel="noreferrer" className="tl-btn">Self-hosting guide</a>
                <Link href="/compare" className="tl-btn">Comparison guides</Link>
                <Link href="/s/aapl" className="tl-btn">Public stock page: /s/aapl</Link>
            </In>
            <p className="tl-note">Every S&amp;P 500 and Nasdaq-100 company has a public page with a chart and its latest SEC filings.</p>
        </>
    );
}

export function Sponsors() {
    return (
        <>
            <Title>Sponsored by people who ship.</Title>
            <Lead>Partner sponsors keep OpenStock free to run.</Lead>
            <ul className="mt-6 grid max-w-[880px] gap-3 sm:grid-cols-2">
                {sidebarSponsors().map((s, i) => (
                    <li key={s.slug} className="tl-in flex" style={{ '--d': 2 + i } as CSSProperties}>
                        <SponsorLink sponsor={s} placement="landing" className="tl-card tl-sponsor flex w-full flex-col gap-4">
                            <span className="flex h-11 items-center gap-3">
                                {s.logo && <img src={s.logo} alt="" className="h-9 w-auto max-w-[180px] object-contain" />}
                                {(!s.logo || s.iconOnly) && <span className="text-[18px] font-semibold">{s.name}</span>}
                                <span className="sr-only">{s.name}</span>
                            </span>
                            <span className="text-[13px] leading-relaxed text-faint">{s.blurb}</span>
                        </SponsorLink>
                    </li>
                ))}
            </ul>
            <In d={5} className="mt-5 flex flex-wrap gap-2">
                <Link href="/sponsor" className="tl-btn is-primary">Become a sponsor</Link>
                <Link href="/love" className="tl-btn">Wall of love</Link>
            </In>
        </>
    );
}

export function Join({ stars }: Ctx) {
    return (
        <>
            <Title>Open your terminal.</Title>
            <Lead>{REGISTERED_USERS} registered users already have.{stars && ` ${stars} stars on GitHub.`}</Lead>
            <ul className="mt-6 max-w-[760px]">
                {[
                    ['Community', 'Free', 'Hosted. Quotes refresh every hour.', 'Get started', '/sign-up'],
                    ['Self-hosted', 'Free', 'Your server and your keys.', 'GitHub', REPO_URL],
                    ['OpenStock Cloud', '$5 a month', 'Coming soon. Live quotes and email alerts.', 'Discord', DISCORD_URL],
                ].map(([name, price, body, cta, href], i) => (
                    <li key={name} className="tl-in tl-row flex-wrap" style={{ '--d': 2 + i } as CSSProperties}>
                        <span className="w-[150px] font-medium">{name}</span>
                        <span className="num w-[96px] text-brand-ink">{price}</span>
                        <span className="min-w-[180px] flex-1 text-[13px] text-faint">{body}</span>
                        <a href={href} className="tl-btn is-small" {...(href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}>{cta}</a>
                    </li>
                ))}
            </ul>
            <In d={6} className="mt-7 flex flex-wrap gap-2">
                <Link href="/sign-up" className="tl-btn is-primary is-big">Get started free</Link>
                <Link href="/sign-in" className="tl-btn is-big">Sign in</Link>
            </In>
        </>
    );
}

export const PANELS = [
    { code: 'WHY', name: 'Why', say: 'why openstock', Body: Why },
    { code: 'MKT', name: 'Markets', say: 'markets --all', Body: Markets },
    { code: 'GP', name: 'Chart', say: 'chart', Body: Charting },
    { code: 'ALRT', name: 'Alerts', say: 'alerts new', Body: Alerts },
    { code: 'NEWS', name: 'News', say: 'news --rated', Body: News },
    { code: 'SENT', name: 'Sentiment', say: 'sentiment', Body: Sentiment },
    { code: 'LANG', name: 'Language', say: 'language', Body: Language },
    { code: 'HOST', name: 'Self-host', say: 'selfhost', Body: SelfHost },
    { code: 'SPSR', name: 'Sponsors', say: 'sponsors', Body: Sponsors },
    { code: 'JOIN', name: 'Join', say: 'join', Body: Join },
] as const;
