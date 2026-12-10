import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Github, Star } from 'lucide-react';
import { Tweet } from 'react-tweet';
import SponsorLink from '@/components/sponsors/SponsorLink';
import { RELEASES } from '@/lib/changelog';
import { DISCORD_URL, REPO_URL } from '@/lib/constants';
import { formatCount, getRepoStats } from '@/lib/github';
import { REGISTERED_USERS, sidebarSponsors } from '@/lib/sponsors';
import { cn } from '@/lib/utils';
import Story, { HeroWindow } from './Story';
import './product.css';

// Everything here is a real feature from README.md "Features"
const INDEX = [
    ['Charts and drawing tools', 'TradingView candles with trend lines, Fibonacci, shapes and text, full screen when you need room.'],
    ['Eight saved indicators', 'SMA, EMA, Bollinger Bands, VWAP, RSI, MACD, Stochastic and ATR. Pick once, keep on every chart.'],
    ['The fundamentals', 'Financials, technicals, the company profile and the dividend yield for each stock.'],
    ['Sentiment in one read', 'Buzz from Reddit, X, news and Polymarket, side by side.'],
    ['News, scored', 'Recent stories rated 1 to 10 for relevance, with what each one means for the stock.'],
    ['Watchlists', 'A starred list of 50, plus up to 10 named lists of 50, filed from any row or from search.'],
    ['Alerts by email', 'Target prices and the 20, 50, 100 and 200-day moving averages, checked every five minutes.'],
    ['A Monday digest', 'A short, AI-written summary of the week’s news for the stocks you watch.'],
    ['⌘K and tabs', 'Search every exchange Finnhub covers and keep stocks open like browser tabs.'],
    ['Nine markets', 'US, India, Germany, Canada, Australia, Saudi Arabia, Poland, crypto and forex.'],
    ['Three languages', 'English, Polish and Arabic, with Arabic laid out right to left.'],
    ['Open stock pages', 'A chart and the latest SEC filings at /s/ticker, plus plain /compare guides, with no account.'],
];

const WAYS = [
    ['Community', 'Free', 'This site. Quotes refresh hourly; charts stay live.', '/sign-up', 'Get started'],
    ['OpenStock Cloud', '$5 a month', 'Coming soon: quotes every 15 seconds and email alerts, nothing to set up.', DISCORD_URL, 'Hear first on Discord'],
    ['Self-hosted', 'Free', 'Your server and Finnhub keys. Realtime quotes and alerts for your team.', `${REPO_URL}#self-hosting`, 'Self-hosting guide'],
];

// Real coverage only; the full list lives on /love
const PRESS = [
    ['Stop Paying for Stock Data! OpenStock Is the Free Platform Devs Are Switching To', 'Bright Coding', 'https://www.blog.brightcoding.dev/2026/07/22/stop-paying-for-stock-data-openstock-is-the-free-platform-devs-are-switching-to'],
    ['OpenStock: The Free, Open-Source Stock Market App Built for Everyone', 'Medium', 'https://medium.com/coding-nexus/openstock-the-free-open-source-stock-market-app-built-for-everyone-af6ae05b87de'],
    ['OpenStock: An Open-Source Alternative to Expensive Market Platforms', 'PyShine', 'https://pyshine.com/OpenStock-Open-Source-Alternative-to-Expensive-Market-Platforms/'],
];
const POSTS = ['2047252137604948054', '1976950915253834116'];

const CONTRIBUTORS = [...new Set(RELEASES.flatMap((r) => r.credits.map((c) => c.login)))];

const external = (href: string) => (href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {});

export default async function ProductLanding() {
    const repo = await getRepoStats();
    const stars = repo ? formatCount(repo.stars) : null;
    const partners = sidebarSponsors();

    return (
        <div className="overflow-x-clip">
            <header className="pl-header sticky top-0 z-40">
                <div className="mx-auto flex h-14 max-w-[1200px] items-center gap-6 px-4 sm:px-6">
                    <Link href="/" aria-label="OpenStock home" className="shrink-0 rounded-[6px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand">
                        <Image src="/assets/images/logo.png" alt="OpenStock" width={140} height={35} priority className="h-auto w-[108px] sm:w-[120px]" />
                    </Link>
                    <nav aria-label="Page" className="hidden items-center gap-6 text-[13.5px] text-muted-foreground lg:flex">
                        {[['#story', 'Product'], ['#features', 'Features'], ['#open-source', 'Open source'], ['/sponsor', 'Sponsor']].map(([href, label]) => (
                            <a key={href} href={href} className="pl-link">{label}</a>
                        ))}
                    </nav>
                    <div className="ms-auto flex items-center gap-1">
                        <Link href="/sign-in" className="btn h-8 px-3 text-[13px] text-muted-foreground hover:text-foreground">Sign in</Link>
                        <Link href="/sign-up" className="btn btn-primary h-8 px-3.5 text-[13px]">Get started</Link>
                    </div>
                </div>
            </header>

            <main>
                {/* Hero: one line, one window */}
                <section className="pl-hero relative px-4 pt-14 text-center sm:px-6 md:pt-16">
                    <p className="pl-rise pl-label inline-flex items-center gap-2"><span className="live-dot" /> Free and open source · AGPL-3.0</p>
                    <h1 className="pl-rise pl-display mx-auto mt-5 max-w-[1100px]" style={{ animationDelay: '80ms' }}>The terminal,<br /> opened up.</h1>
                    <p className="pl-rise mx-auto mt-6 max-w-[640px] text-pretty text-[17px] leading-[1.55] text-muted-foreground md:text-[18px]" style={{ animationDelay: '160ms' }}>
                        OpenStock is the free, open-source alternative to the Bloomberg Terminal and paid TradingView plans. Nine markets, live charts, alerts and scored news, by Open Dev Society.
                    </p>
                    <div className="pl-rise mt-8 flex flex-wrap justify-center gap-2" style={{ animationDelay: '240ms' }}>
                        <Link href="/sign-up" className="btn btn-primary h-11 px-5 text-[14.5px]">Get started free <ArrowRight /></Link>
                        <a href={REPO_URL} target="_blank" rel="noreferrer" className="btn btn-ghost h-11 px-5 text-[14.5px] shadow-[inset_0_0_0_1px_var(--line)]">
                            <Github /> GitHub {stars && <span className="num inline-flex items-center gap-1 text-faint"><Star className="!size-3.5" />{stars}</span>}
                        </a>
                    </div>

                    <div className="pl-rise pl-scene relative mx-auto mt-12 max-w-[1160px] md:mt-14" style={{ animationDelay: '320ms' }}>
                        <div className="pl-light" aria-hidden />
                        <div className="pl-floor" aria-hidden />
                        <div className="pl-tilt text-start">
                            <HeroWindow />
                        </div>
                    </div>
                    <p className="mx-auto mt-6 max-w-[1160px] text-[12.5px] text-faint">Design preview on simulated prices. <span className="num text-muted-foreground">{REGISTERED_USERS}</span> people have signed up for OpenStock.</p>
                </section>

                {/* The story: the frame stays, the chapters scroll */}
                <section id="story" aria-labelledby="story-h" className="mx-auto mt-32 max-w-[1200px] scroll-mt-14 px-4 sm:px-6 md:mt-44">
                    <p className="pl-label">The product</p>
                    <h2 id="story-h" className="pl-h2 mt-4 max-w-[760px]">Two views. One app. Every detail, in motion.</h2>
                    <div className="mt-6 lg:mt-0">
                        <Story />
                    </div>
                </section>

                {/* Calm index of everything else */}
                <section id="features" aria-labelledby="features-h" className="mx-auto mt-24 max-w-[1200px] scroll-mt-14 px-4 sm:px-6 md:mt-36">
                    <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] lg:gap-16">
                        <div>
                            <p className="pl-label">Feature index</p>
                            <h2 id="features-h" className="pl-h2 mt-4">What’s in the box.</h2>
                            <p className="mt-5 max-w-[340px] text-[16px] leading-[1.6] text-muted-foreground">All of it, in one app, in nine markets.</p>
                        </div>
                        <ol className="grid gap-x-10 gap-y-9 sm:grid-cols-2 xl:grid-cols-3">
                            {INDEX.map(([title, body], i) => (
                                <li key={title} className="pl-reveal">
                                    <p className="font-mono text-[11px] text-faint">{String(i + 1).padStart(2, '0')}</p>
                                    <h3 className="mt-2 text-[16px] font-semibold tracking-[-0.015em]">{title}</h3>
                                    <p className="mt-1.5 text-pretty text-[14.5px] leading-[1.55] text-muted-foreground">{body}</p>
                                </li>
                            ))}
                        </ol>
                    </div>
                </section>

                {/* Social proof */}
                <section aria-labelledby="proof-h" className="mx-auto mt-32 max-w-[1200px] px-4 sm:px-6 md:mt-44">
                    <p className="pl-label">In use</p>
                    <h2 id="proof-h" className="pl-h2 mt-4 max-w-[760px]">Used by thousands. Free for every one of them.</h2>
                    <dl className="mt-12 grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
                        {[
                            ['Registered users', REGISTERED_USERS],
                            ['GitHub stars', stars],
                            ['Forks', repo ? formatCount(repo.forks) : null],
                            ['Price', '$0'],
                        ].filter(([, v]) => v).map(([k, v]) => (
                            <div key={k} className="pl-reveal">
                                <dd className="num text-[40px] font-semibold leading-none tracking-[-0.05em] md:text-[64px]">{v}</dd>
                                <dt className="mt-3 text-[13.5px] text-muted-foreground">{k}</dt>
                            </div>
                        ))}
                    </dl>

                    <div className="mt-16 grid gap-3 md:grid-cols-3">
                        {PRESS.map(([title, source, url]) => (
                            <a key={url} href={url} target="_blank" rel="noreferrer" className="pl-card pl-reveal group flex flex-col justify-between gap-8 p-6">
                                <blockquote className="text-pretty text-[17px] font-medium leading-[1.4] tracking-[-0.015em]">“{title}”</blockquote>
                                <span className="font-mono text-[11.5px] text-faint transition-colors group-hover:text-brand-ink">{source}</span>
                            </a>
                        ))}
                    </div>
                    <div data-theme="dark" className="pl-tweets mt-3 grid items-start gap-3 md:grid-cols-2">
                        {POSTS.map((id) => <div key={id} className="min-w-0"><Tweet id={id} fetchOptions={{ next: { revalidate: 86400 } }} /></div>)}
                    </div>
                    <p className="mt-6"><Link href="/love" className="pl-link text-[15px] font-medium text-brand-ink">Read the Wall of love</Link></p>
                </section>

                {/* Open source and self-hosting */}
                <section id="open-source" aria-labelledby="oss-h" className="mx-auto mt-32 max-w-[1200px] scroll-mt-14 px-4 sm:px-6 md:mt-44">
                    <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-2 lg:gap-16">
                        <div>
                            <p className="pl-label">Open source</p>
                            <h2 id="oss-h" className="pl-h2 mt-4">Read every line. Run it yourself.</h2>
                            <p className="mt-5 max-w-[480px] text-pretty text-[16px] leading-[1.6] text-muted-foreground">
                                AGPL-3.0, built in public. Run it with Docker, on Railway or Vercel, or on Cloudflare Workers (experimental). Each free Finnhub key you add gives 60 more requests a minute.
                            </p>
                            <ul className="mt-8 flex flex-wrap gap-1.5" aria-label="Contributors">
                                {CONTRIBUTORS.map((login) => (
                                    <li key={login}>
                                        <a href={`https://github.com/${login}`} target="_blank" rel="noreferrer" title={login} aria-label={login} className="block rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
                                            {/* Remote avatars and sponsor logos of unknown size */}
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img src={`https://github.com/${login}.png?size=80`} alt="" width={36} height={36} loading="lazy" className="pl-avatar size-9 rounded-full bg-card" />
                                        </a>
                                    </li>
                                ))}
                            </ul>
                            <a href={REPO_URL} target="_blank" rel="noreferrer" className="btn btn-ghost mt-6 h-10 px-4 shadow-[inset_0_0_0_1px_var(--line)]"><Github /> Open Dev Society/OpenStock</a>
                        </div>
                        <div className="flex min-w-0 flex-col gap-3">
                            <pre className="pl-card pl-reveal overflow-x-auto p-6 font-mono text-[12.5px] leading-7 text-muted-foreground">
                                <span className="text-faint">$ </span>git clone {REPO_URL}.git{'\n'}
                                <span className="text-faint">$ </span>cd OpenStock{'\n\n'}
                                <span className="text-brand-ink">FINNHUB_API_KEYS</span>=key_one,key_two{'\n'}
                                <span className="text-brand-ink">NEXT_PUBLIC_OPENSTOCK_DATA_MODE</span>=realtime{'\n\n'}
                                <span className="text-faint">$ </span>docker compose up -d --build
                            </pre>
                            <ul className="pl-card divide-y divide-line">
                                {WAYS.map(([name, price, body, href, cta]) => (
                                    <li key={name} className="grid gap-1 p-5 sm:grid-cols-[150px_minmax(0,1fr)_auto] sm:items-center sm:gap-5">
                                        <p className="text-[14px] font-semibold">{name}<span className="mt-0.5 block font-mono text-[11.5px] font-normal text-faint">{price}</span></p>
                                        <p className="text-[13.5px] leading-[1.5] text-muted-foreground">{body}</p>
                                        <a href={href} {...external(href)} className="pl-link mt-1 text-[13px] font-medium text-brand-ink sm:mt-0">{cta}</a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </section>

                {/* Partner sponsors: paid placement */}
                {partners.length > 0 && (
                    <aside aria-labelledby="backed-h" className="mx-auto mt-32 max-w-[1200px] px-4 sm:px-6 md:mt-40">
                        <div className="flex items-baseline justify-between gap-4">
                            <h2 id="backed-h" className="pl-label">Backed by</h2>
                            <Link href="/sponsor" className="pl-link text-[13px] font-medium text-brand-ink">Become a sponsor</Link>
                        </div>
                        <div className={cn('mt-5 grid gap-3', partners.length > 1 && 'md:grid-cols-2')}>
                            {partners.map((s) => (
                                <SponsorLink key={s.slug} sponsor={s} placement="landing" className="pl-card pl-sponsor group flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:gap-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
                                    {s.logo && (
                                        <span className="grid h-14 shrink-0 place-items-center">
                                            {/* Sponsor logos come in any aspect ratio */}
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img src={s.logo} alt="" className={cn('h-auto max-h-12 w-auto object-contain', s.iconOnly ? 'h-12' : 'max-w-[150px]')} />
                                        </span>
                                    )}
                                    <span className="min-w-0 flex-1">
                                        <span className="block text-[16px] font-semibold">{s.name}</span>
                                        <span className="mt-0.5 block text-pretty text-[13.5px] leading-[1.5] text-muted-foreground">{s.blurb}</span>
                                    </span>
                                </SponsorLink>
                            ))}
                        </div>
                    </aside>
                )}

                {/* Closing call */}
                <section aria-labelledby="cta-h" className="mx-auto mt-32 max-w-[1200px] px-4 sm:px-6 md:mt-44">
                    <div className="pl-closing relative overflow-hidden rounded-[28px] px-6 py-20 text-center md:py-28">
                        <h2 id="cta-h" className="pl-display mx-auto max-w-[760px] text-[44px] md:text-[76px]">Open the terminal.</h2>
                        <p className="mx-auto mt-5 max-w-[460px] text-[16px] leading-[1.6] text-muted-foreground">Free for everyone, kept free by the people and companies who back Open Dev Society.</p>
                        <div className="mt-9 flex flex-wrap justify-center gap-2">
                            <Link href="/sign-up" className="btn btn-primary h-11 px-5 text-[14.5px]">Get started free <ArrowRight /></Link>
                            <Link href="/sponsor" className="btn btn-ghost h-11 px-5 text-[14.5px] shadow-[inset_0_0_0_1px_var(--line)]">Become a sponsor</Link>
                        </div>
                    </div>
                </section>
            </main>
        </div>
    );
}
