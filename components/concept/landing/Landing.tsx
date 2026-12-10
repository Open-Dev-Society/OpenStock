import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Github } from 'lucide-react';
import { Tweet } from 'react-tweet';
import SponsorLink from '@/components/sponsors/SponsorLink';
import { RELEASES } from '@/lib/changelog';
import { DISCORD_URL, REPO_URL } from '@/lib/constants';
import { formatCount, getRepoStats } from '@/lib/github';
import { REGISTERED_USERS, sidebarSponsors } from '@/lib/sponsors';
import { cn } from '@/lib/utils';
import Hero from './Hero';
import Features from './Features';
import './landing.css';

const MARKETS = ['United States', 'India', 'Germany', 'Canada', 'Australia', 'Saudi Arabia', 'Poland', 'Crypto', 'Forex'];

const PLANS = [
    { name: 'Community', price: 'Free', body: 'The hosted site. Quotes refresh every hour; charts come from TradingView.', cta: ['Get started', '/sign-up'] },
    { name: 'OpenStock Cloud', price: '$5', per: 'a month', tag: 'Coming soon', body: 'Quotes every 15 seconds and price alerts by email, with nothing to set up.', cta: ['Get notified on Discord', DISCORD_URL] },
    { name: 'Self-hosted', price: 'Free', body: 'Your server and your Finnhub keys. Realtime mode refreshes every 15 seconds and sends alerts.', cta: ['See how', '#self-host'] },
];

// Real coverage only; the full list lives on /love
const PRESS = [
    ['Stop Paying for Stock Data! OpenStock Is the Free Platform Devs Are Switching To', 'Bright Coding', 'https://www.blog.brightcoding.dev/2026/07/22/stop-paying-for-stock-data-openstock-is-the-free-platform-devs-are-switching-to'],
    ['OpenStock: The Free, Open-Source Stock Market App Built for Everyone', 'Medium', 'https://medium.com/coding-nexus/openstock-the-free-open-source-stock-market-app-built-for-everyone-af6ae05b87de'],
    ['OpenStock: An Open-Source Alternative to Expensive Market Platforms', 'PyShine', 'https://pyshine.com/OpenStock-Open-Source-Alternative-to-Expensive-Market-Platforms/'],
];
const POSTS = ['2047252137604948054', '1976950915253834116', '1975379365866430873'];

const CONTRIBUTORS = [...new Set(RELEASES.flatMap((r) => r.credits.map((c) => c.login)))];

const external = (href: string) => (href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {});

export default async function Landing() {
    const repo = await getRepoStats();
    const stars = repo ? formatCount(repo.stars) : null;
    const partners = sidebarSponsors();

    return (
        <div className="lp overflow-x-clip">
            <header className="sticky top-0 z-40 border-b border-line bg-page/85 backdrop-blur-md">
                <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-6 px-4 sm:px-5">
                    <Link href="/" aria-label="OpenStock home" className="shrink-0">
                        <Image src="/assets/images/logo.png" alt="OpenStock" width={140} height={35} priority className="h-auto w-[112px] sm:w-[132px]" />
                    </Link>
                    <nav className="hidden items-center gap-1 lg:flex">
                        {[['#inside', 'Product'], ['#price', 'Pricing'], ['#self-host', 'Self-host'], ['/sponsor', 'Sponsor']].map(([href, label]) => (
                            <a key={href} href={href} className="side-item h-8 font-semibold">{label}</a>
                        ))}
                    </nav>
                    <div className="ms-auto flex items-center gap-1.5">
                        <Link href="/sign-in" className="btn h-9 px-3 text-muted-foreground hover:text-foreground">Sign in</Link>
                        <Link href="/sign-up" className="btn btn-primary h-9 px-3.5">Get started</Link>
                    </div>
                </div>
            </header>

            <main>
                <Hero stars={stars} users={REGISTERED_USERS} />

                {partners.length > 0 && (
                    <aside aria-label="Partner sponsors" className="mx-auto mt-16 max-w-[1200px] px-4 sm:px-5">
                        <p className="kicker flex items-center justify-between gap-3">
                            <span>Partner sponsors</span>
                            <Link href="/sponsor" className="text-brand-ink hover:underline">Become a sponsor</Link>
                        </p>
                        <div className="mt-3 grid gap-3 md:grid-cols-2">
                            {partners.map((s) => (
                                <SponsorLink key={s.slug} sponsor={s} placement="landing" className="lp-cell group flex items-center gap-4 rounded-[16px] p-5 transition-colors hover:bg-hover">
                                    {s.logo && <img src={s.logo} alt="" className={cn('h-10 w-auto shrink-0 object-contain', !s.iconOnly && 'max-w-[120px]')} />}
                                    <span className="min-w-0 flex-1">
                                        <span className="block text-[16px] font-bold">{s.name}</span>
                                        <span className="block text-[13px] leading-relaxed text-muted-foreground">{s.blurb}</span>
                                    </span>
                                    <ArrowUpRight className="size-4 shrink-0 text-faint transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                                </SponsorLink>
                            ))}
                        </div>
                    </aside>
                )}

                <section aria-label="Markets" className="mt-24 border-y border-line py-8">
                    <p className="kicker mx-auto max-w-[1200px] px-4 sm:px-5">Nine markets on one switch</p>
                    <ul className="mx-auto mt-4 flex max-w-[1200px] flex-wrap items-baseline gap-x-7 gap-y-2 px-4 text-[28px] font-bold tracking-[-0.045em] sm:px-5 md:text-[44px]">
                        {MARKETS.map((m) => <li key={m} className="lp-market">{m}</li>)}
                    </ul>
                    <p className="mx-auto mt-4 max-w-[1200px] px-4 text-[13px] text-faint sm:px-5">Saudi and Polish prices come from Yahoo Finance and are delayed.</p>
                </section>

                <Features />

                <section id="price" className="mx-auto mt-32 max-w-[1200px] scroll-mt-20 px-4 sm:px-5">
                    <h2 className="lp-h2">The software is free. <span className="text-faint">All of it.</span></h2>
                    <div className="lp-grid mt-10 md:grid-cols-3">
                        {PLANS.map((p) => (
                            <article key={p.name} className="lp-cell lp-reveal flex flex-col gap-4 p-6 sm:p-8">
                                <p className="flex items-center justify-between gap-2 text-[14px] font-bold">{p.name}{p.tag && <span className="pill is-brand">{p.tag}</span>}</p>
                                <p className="num text-[56px] font-bold leading-none tracking-[-0.06em]">{p.price}{p.per && <span className="ms-2 text-[14px] font-semibold tracking-normal text-faint">{p.per}</span>}</p>
                                <p className="text-[14.5px] leading-relaxed text-muted-foreground">{p.body}</p>
                                <a href={p.cta[1]} {...external(p.cta[1])} className={cn('btn mt-auto h-11', p.name === 'Community' ? 'btn-primary' : 'btn-ghost')}>{p.cta[0]}</a>
                            </article>
                        ))}
                    </div>
                </section>

                <section id="self-host" className="mx-auto mt-32 grid max-w-[1200px] scroll-mt-20 items-center gap-10 px-4 sm:px-5 lg:grid-cols-2">
                    <div>
                        <h2 className="lp-h2">Your server. Your keys. Your data.</h2>
                        <p className="mt-5 max-w-[480px] text-[16px] leading-relaxed text-muted-foreground">
                            Run it with Docker, on Railway or Vercel, or on Cloudflare Workers (experimental). Each free Finnhub key you add gives 60 more requests a minute.
                        </p>
                        <a href={`${REPO_URL}#self-hosting`} target="_blank" rel="noreferrer" className="btn btn-ghost mt-6 h-11">Self-hosting guide <ArrowUpRight /></a>
                    </div>
                    <pre className="lp-cell lp-reveal overflow-x-auto rounded-[16px] p-6 font-mono text-[13px] leading-7 text-muted-foreground">
                        <span className="text-faint">$ </span>git clone {REPO_URL}.git{'\n'}
                        <span className="text-faint">$ </span>cd OpenStock{'\n\n'}
                        <span className="text-brand-ink">FINNHUB_API_KEYS</span>=key_one,key_two{'\n'}
                        <span className="text-brand-ink">NEXT_PUBLIC_OPENSTOCK_DATA_MODE</span>=realtime{'\n\n'}
                        <span className="text-faint">$ </span>docker compose up -d --build
                    </pre>
                </section>

                <section className="mx-auto mt-32 max-w-[1200px] px-4 sm:px-5">
                    <h2 className="lp-h2">Built in the open, by many hands.</h2>
                    <dl className="lp-grid mt-10 grid-cols-2 lg:grid-cols-4">
                        {[
                            ['Registered users', REGISTERED_USERS],
                            ['GitHub stars', stars],
                            ['Forks', repo ? formatCount(repo.forks) : null],
                            ['License', 'AGPL-3.0'],
                        ].filter(([, v]) => v).map(([k, v]) => (
                            <div key={k} className="lp-cell flex flex-col gap-2 p-5 sm:p-8">
                                <dt className="kicker">{k}</dt>
                                <dd className="num text-[26px] font-bold tracking-[-0.05em] sm:text-[40px]">{v}</dd>
                            </div>
                        ))}
                    </dl>

                    <div className="mt-3 grid gap-3 md:grid-cols-3">
                        {PRESS.map(([title, source, url]) => (
                            <a key={url} href={url} target="_blank" rel="noreferrer" className="lp-cell lp-reveal flex flex-col justify-between gap-6 rounded-[16px] p-6 transition-colors hover:bg-hover">
                                <blockquote className="text-[19px] font-semibold leading-snug tracking-[-0.025em]">“{title}”</blockquote>
                                <span className="kicker flex items-center gap-1 text-brand-ink">{source} <ArrowUpRight className="size-3" /></span>
                            </a>
                        ))}
                    </div>
                    <div data-theme="dark" className="lp-tweets mt-3 grid items-start gap-3 md:grid-cols-3">
                        {POSTS.map((id) => <div key={id} className="min-w-0"><Tweet id={id} fetchOptions={{ next: { revalidate: 86400 } }} /></div>)}
                    </div>
                    <p className="mt-4 text-[14px]"><Link href="/love" className="font-semibold text-brand-ink hover:underline">Read the whole Wall of love</Link></p>

                    <div className="mt-16 flex flex-col gap-5">
                        <p className="max-w-[560px] text-[16px] text-muted-foreground">People whose pull requests and issues shipped in OpenStock releases.</p>
                        <ul className="flex flex-wrap gap-2">
                            {CONTRIBUTORS.map((login) => (
                                <li key={login}>
                                    <a href={`https://github.com/${login}`} target="_blank" rel="noreferrer" title={login} aria-label={login}>
                                        <img src={`https://github.com/${login}.png?size=96`} alt="" width={48} height={48} loading="lazy" className="size-12 rounded-full bg-card transition-transform hover:-translate-y-1" />
                                    </a>
                                </li>
                            ))}
                        </ul>
                        <a href={`${REPO_URL}#contributing`} target="_blank" rel="noreferrer" className="btn btn-ghost h-11 self-start"><Github /> Contribute</a>
                    </div>
                </section>

                <section className="mx-auto mt-32 max-w-[1200px] px-4 sm:px-5">
                    <div className="lp-closing lp-reveal rounded-[24px] px-6 py-16 text-center md:py-24">
                        <blockquote className="mx-auto max-w-[820px] text-[30px] font-bold leading-[1.15] tracking-[-0.045em] md:text-[52px]">
                            Technology should belong to everyone.
                        </blockquote>
                        <p className="mt-4 text-[15px] text-muted-foreground">Open Dev Society keeps OpenStock free because people and companies back it.</p>
                        <div className="mt-8 flex flex-wrap justify-center gap-2">
                            <Link href="/sign-up" className="btn btn-primary h-12 px-6 text-[15px]">Get started free</Link>
                            <Link href="/sponsor" className="btn btn-ghost h-12 px-6 text-[15px]">Become a sponsor</Link>
                        </div>
                    </div>
                </section>
            </main>
        </div>
    );
}
