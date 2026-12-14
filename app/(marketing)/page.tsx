import { Bell, CandlestickChart, Command, FileText, GitPullRequest, Grid3x3, HeartHandshake, Languages, ListChecks, MailOpen, MessagesSquare, Star } from "lucide-react";
import { MarketDial, MarketStatus } from "@/components/landing/MarketClock";
import ProductPreview from "@/components/landing/ProductPreview";
import RailSection from "@/components/site/RailSection";
import Pair from "@/components/site/Pair";
import SponsorBand from "@/components/site/SponsorBand";
import { SponsorMark } from "@/components/site/sponsor-bits";
import { Accent, Board, Button, DotFigure, Heading, Kicker, Lede, LinkArrow, Slant } from "@/components/site/primitives";
import SponsorLink from "@/components/sponsors/SponsorLink";
import { formatCount, getRepoStats } from "@/lib/github";
import { ACTIVE_SPONSORS, REGISTERED_USERS, type Sponsor } from "@/lib/sponsors";
import { DISCORD_URL, GOOD_FIRST_ISSUES_URL, REPO_URL } from "@/lib/constants";

const FEATURES = [
    { icon: CandlestickChart, title: 'Charts that move', body: 'TradingView candles, technicals and financials for any listed company, full screen when you need room.' },
    { icon: Bell, title: 'Alerts by email', body: 'With OpenStock Cloud, set a target price, or follow the 20, 50, 100 or 200-day moving average. We check every five minutes and write when it crosses.' },
    { icon: MessagesSquare, title: 'Sentiment in one read', body: 'Buzz and bullishness from Reddit, X.com, news and Polymarket, side by side for each stock.' },
    { icon: Grid3x3, title: 'The whole market', body: 'Nine markets on one switch: US, India, Germany, Canada, Australia, Saudi Arabia, Poland, crypto and forex, each with index tiles, movers or a heatmap, and top stories.' },
    { icon: Command, title: 'Find anything with ⌘K', body: 'Search every exchange Finnhub covers and open a stock as a tab, like a browser.' },
    { icon: MailOpen, title: 'A Monday digest', body: 'A short, AI-written summary of the week’s news for the stocks you watch.' },
    { icon: ListChecks, title: 'Lists for every idea', body: 'Star up to 50 stocks, then group them into up to 10 named lists of 50, from any watchlist row or straight from search.' },
    { icon: Languages, title: 'In your language', body: 'The app, sign-in pages and emails in English, Polish and Arabic, with Arabic laid out right to left.' },
    { icon: FileText, title: 'Open stock pages', body: 'A chart and the latest SEC filings for every S&P 500 and Nasdaq-100 company, no account needed.' },
];

const TIERS = [
    {
        name: 'Community', price: 'Free', cadence: 'Hourly', perHour: 1,
        body: 'This site. Quotes refresh every hour and are shared by everyone from the edge. Charts stay live.',
        cta: { label: 'Get started', href: '/sign-up' },
    },
    {
        name: 'OpenStock Cloud', price: '$5', per: '/month', tag: 'Coming soon', cadence: 'Every 15 seconds', perHour: 240,
        body: 'The same app with live quotes and email price alerts, hosted on a pool of market data keys. Nothing to set up.',
        cta: { label: 'Get notified on Discord', href: DISCORD_URL },
    },
    {
        name: 'Self-host', price: 'Free', cadence: 'Your call', perHour: 240,
        body: 'Run it on your own server with your own Finnhub keys: realtime quotes and alerts for you and your team.',
        cta: { label: 'Setup guide', href: '#self-host' },
    },
];

const SUPPORT = [
    {
        icon: HeartHandshake, title: 'Sponsor', primary: true,
        body: 'Monthly tiers from $5, a one-time gift, or a custom partnership. Sponsors are shown on this site, in the app and in the README.',
        cta: { label: 'See sponsor tiers', href: '/sponsor' },
    },
    {
        icon: GitPullRequest, title: 'Contribute',
        body: 'Pick a good first issue, improve the docs or design a screen. Every merged pull request keeps OpenStock moving.',
        cta: { label: 'Good first issues', href: GOOD_FIRST_ISSUES_URL },
    },
    {
        icon: Star, title: 'Spread the word',
        body: 'Star the repo and share it with someone paying for a terminal they barely use.',
        cta: { label: 'Star on GitHub', href: REPO_URL },
    },
];

const HOSTS = [
    ['Docker', 'docker compose up on any server.'],
    ['Railway or Vercel', 'Deploy from the repo; the README lists every key.'],
    ['Cloudflare Workers', 'Experimental, documented in the README.'],
];

// 60 minutes of updates drawn as ticks: one line per refresh.
const CadenceRail = ({ perHour }: { perHour: number }) => (
    <div
        className="h-[28px] rounded-[var(--r-tab)] bg-[var(--tab-track)]"
        style={{
            backgroundImage: perHour > 1
                ? `repeating-linear-gradient(90deg, var(--accent) 0 1px, transparent 1px calc(100% / ${perHour}))`
                : 'linear-gradient(90deg, var(--accent) 0 2px, transparent 2px)',
        }}
        aria-hidden
    />
);

// A section's opening: kicker, Bebas heading with its emerald words, the mono lede under it.
const Head = ({ id, kicker, title, lede }: { id: string; kicker: string; title: React.ReactNode; lede?: string }) => (
    <div className="mb-[40px] max-w-[760px]">
        <Kicker>{kicker}</Kicker>
        <Heading id={id} className="mt-[14px]">{title}</Heading>
        {lede && <Lede className="mt-[18px] max-w-[640px]">{lede}</Lede>}
    </div>
);

/* A partner's panel: mark, tier, blurb, its perk code if it has one, and the way out through /go (placement landing). */
function PartnerPanel({ sponsor }: { sponsor: Sponsor }) {
    return (
        <div className="flex h-full flex-col gap-[20px]">
            <div className="flex min-h-[52px] items-center"><SponsorMark sponsor={sponsor} /></div>
            <p className="ok-chip !text-[var(--muted)]">Partner</p>
            {sponsor.blurb && <p className="ok-body max-w-[440px]">{sponsor.blurb}</p>}
            <div className="mt-auto flex flex-wrap items-end gap-x-[24px] gap-y-[16px] pt-[8px]">
                {sponsor.perk && (
                    <>
                        <div>
                            <DotFigure className="!text-[56px] !leading-[56px]">{sponsor.perk.discount.split(' ')[0]}</DotFigure>
                            <p className="ok-meta mt-[4px]">off with code</p>
                        </div>
                        <p className="mb-[6px] border border-dashed border-[var(--body)] px-[16px] py-[6px] font-[family-name:var(--font-data)] text-[20px] font-bold tracking-[0.2em] text-[var(--ink)]">
                            {sponsor.perk.code}
                        </p>
                    </>
                )}
                <SponsorLink sponsor={sponsor} placement="landing" className="ok-btn ok-btn-light mb-[6px] [&_svg]:size-[16px]">
                    {sponsor.perk ? `Claim ${sponsor.perk.discount}` : `Visit ${sponsor.name}`}
                    <LinkArrow external />
                </SponsorLink>
            </div>
        </div>
    );
}

export default async function LandingPage() {
    const repo = await getRepoStats();
    const partners = ACTIVE_SPONSORS.filter((s) => s.tier === 'partner');
    const companies = ACTIVE_SPONSORS.filter((s) => s.tier === 'company');

    return (
        <>
            {/* ---------- hero ---------- */}
            <RailSection line={false} streams id="top" className="pb-[var(--sec-bottom)] pt-[40px] md:pt-[56px]">
                <div className="ok-wrap">
                    <div className="flex flex-col gap-[28px] lg:flex-row lg:items-end lg:justify-between">
                        <div className="min-w-0">
                            <MarketStatus />
                            <Heading as="h1" size="h1" className="mt-[24px]">
                                Markets, minus
                                <br />
                                <span className="relative inline-block">
                                    the paywall.
                                    <svg viewBox="0 0 220 24" preserveAspectRatio="none" className="pointer-events-none absolute left-[-4px] top-[44%] h-[0.3em] w-[calc(100%+8px)]" aria-hidden="true">
                                        <path className="ok-strike" d="M2 16 C50 8 90 14 130 9 S190 6 218 10" fill="none" stroke="var(--accent)" strokeWidth="6" strokeLinecap="round" />
                                    </svg>
                                </span>
                            </Heading>
                            <Lede className="mt-[24px] max-w-[560px]">
                                OpenStock is an open-source alternative to expensive market platforms. Track prices, watch the whole market and dig
                                into company insights, built openly, for everyone.
                            </Lede>
                        </div>
                        <div className="flex flex-wrap items-center gap-[16px] lg:shrink-0 lg:pb-[2px]">
                            <Button href="/sign-up" variant="accent">Get started free</Button>
                            <Button href={REPO_URL} variant="light">
                                Self-host it{repo && <span className="text-black/60">· {formatCount(repo.stars)} stars</span>}
                            </Button>
                        </div>
                    </div>

                    {/* the app itself, live: the same chrome and data a signed-in user sees */}
                    <Slant cut="bottom" className="mt-[40px]" innerClassName="!p-[12px] sm:!p-[20px]">
                        <div className="po-mat">
                            <ProductPreview />
                        </div>
                    </Slant>
                    <Pair
                        className="mt-[24px]"
                        split={[560, 639]}
                        fill="left"
                        tone={{ side: "left", corner: "bl" }}
                        left={
                            <div className="flex h-full flex-col gap-[16px] sm:flex-row sm:items-center lg:flex-col lg:items-start xl:flex-row xl:items-center">
                                <div className="w-full max-w-[220px] shrink-0"><MarketDial /></div>
                                <div>
                                    <p className="ok-chip">New York, right now</p>
                                    <p className="ok-body mt-[8px]">The trading day as a dial: pre-market, the regular session and after hours, in New York time.</p>
                                </div>
                            </div>
                        }
                        right={
                            <div className="flex h-full flex-col justify-center">
                                <p className="ok-chip">What it costs</p>
                                <DotFigure className="mt-[12px]">$0</DotFigure>
                                <p className="ok-body mt-[12px] max-w-[440px]">
                                    for charts, sentiment, watchlists and the whole market on this site. No card, no trial clock.
                                </p>
                            </div>
                        }
                    />
                </div>
            </RailSection>

            {/* ---------- what's inside ---------- */}
            <RailSection id="inside" className="ok-section scroll-mt-[80px]" aria-labelledby="inside-h">
                <div className="ok-wrap">
                    <Head id="inside-h" kicker="What's inside" title={<>A terminal for people <Accent>who aren&apos;t at a bank.</Accent></>} lede="Everything you need to follow the market, in one place, without a subscription." />
                    <Board cols={3}>
                        {FEATURES.map(({ icon: Icon, title, body }, i) => (
                            <div key={title} className={`flex flex-col gap-[14px] p-[24px] ${i === 4 ? 'fill' : ''}`}>
                                <div className="flex items-center justify-between">
                                    <span className="font-[family-name:var(--font-mono)] text-[11px] text-[var(--muted)]">{String(i + 1).padStart(2, '0')}</span>
                                    <Icon className="size-[20px] text-[var(--accent)]" aria-hidden />
                                </div>
                                <h3 className="font-[family-name:var(--font-display)] text-[28px] uppercase leading-[28px] text-[var(--ink)]">{title}</h3>
                                <p className="ok-body !text-[15px] !leading-[22px]">{body}</p>
                            </div>
                        ))}
                    </Board>
                </div>
            </RailSection>

            {/* ---------- partners: the landing placement ---------- */}
            <RailSection id="partners" className="ok-section scroll-mt-[80px]" aria-labelledby="partners-h">
                <div className="ok-wrap">
                    <Head
                        id="partners-h"
                        kicker="Who keeps it free"
                        title={<>Kept free by <Accent>our partners</Accent></>}
                        lede={`${partners.length} partners and ${companies.length} sponsors keep OpenStock free. Every visit through these links helps.`}
                    />
                    {partners.length === 2 ? (
                        <Pair split={[600, 599]} left={<PartnerPanel sponsor={partners[0]} />} right={<PartnerPanel sponsor={partners[1]} />} />
                    ) : (
                        <Board cols={2}>
                            {partners.map((s) => <div key={s.slug} className="p-[24px]"><PartnerPanel sponsor={s} /></div>)}
                        </Board>
                    )}
                    <SponsorBand placement="landing" tiers={["company"]} id="landing-sponsors" className="mt-[40px]" />
                </div>
            </RailSection>

            {/* ---------- data ---------- */}
            <RailSection id="data" className="ok-section scroll-mt-[80px]" aria-labelledby="data-h">
                <div className="ok-wrap">
                    <Head
                        id="data-h"
                        kicker="Data"
                        title={<>Pick how fresh <Accent>your numbers are.</Accent></>}
                        lede="Charts come from TradingView: live for most markets, end of day for some, and a link out where TradingView blocks the embed. Quotes, watchlists and alerts come from Finnhub (Saudi and Polish prices from Yahoo Finance, delayed), and this is how often they update."
                    />
                    <Board cols={3}>
                        {TIERS.map((tier, i) => (
                            <div key={tier.name} className={`flex flex-col gap-[16px] p-[24px] ${i === 1 ? 'fill' : ''}`}>
                                <div className="flex min-h-[28px] items-center justify-between gap-[12px]">
                                    <h3 className="ok-title !text-[30px] !leading-[30px]">{tier.name}</h3>
                                    {tier.tag && <span className="ok-pill">{tier.tag}</span>}
                                </div>
                                <div className="flex items-baseline gap-[8px]">
                                    <DotFigure className="!text-[56px] !leading-[56px]">{tier.price}</DotFigure>
                                    {tier.per && <span className="ok-meta">{tier.per}</span>}
                                </div>
                                <p className="ok-body !text-[15px] !leading-[22px]">{tier.body}</p>
                                <div className="mt-auto flex flex-col gap-[8px] pt-[8px]">
                                    <CadenceRail perHour={tier.perHour} />
                                    <p className="ok-axis flex justify-between">
                                        <span>{tier.cadence}</span>
                                        <span className="ok-num">{tier.perHour} {tier.perHour === 1 ? 'update' : 'updates'} an hour</span>
                                    </p>
                                </div>
                                <Button href={tier.cta.href} variant={i === 0 ? 'accent' : 'dark'} className="self-start">{tier.cta.label}</Button>
                            </div>
                        ))}
                    </Board>
                </div>
            </RailSection>

            {/* ---------- self-host ---------- */}
            <RailSection id="self-host" className="ok-section scroll-mt-[80px]" aria-labelledby="self-host-h">
                <div className="ok-wrap">
                    <Head
                        id="self-host-h"
                        kicker="Self-host"
                        title={<>Your server, your keys, <Accent>live quotes.</Accent></>}
                        lede="Add as many free Finnhub keys as you like and switch the data mode to realtime: prices refresh every 15 seconds."
                    />
                    <Pair
                        split={[680, 519]}
                        fill="left"
                        left={
                            <div className="flex h-full flex-col">
                                <p className="ok-chip !text-[var(--muted)]">
                                    License · {repo?.license ?? 'AGPL-3.0'}
                                    {repo && <> · <span className="text-[var(--accent)]">{formatCount(repo.stars)}</span> stars · <span className="text-[var(--accent)]">{formatCount(repo.forks)}</span> forks</>}
                                </p>
                                <h3 className="ok-title mt-[14px]">The code is the product</h3>
                                <div className="ok-code mt-[20px] overflow-x-auto" aria-label="Self-hosting commands">
                                    <pre className="p-[16px]">
                                        <code>
                                            <span className="block"><span className="syn-p">$ </span><span className="syn-k">git</span> clone <span className="syn-s">{REPO_URL}.git</span></span>
                                            <span className="block"><span className="syn-p">$ </span><span className="syn-k">cd</span> OpenStock</span>
                                            <span className="block">&nbsp;</span>
                                            <span className="block syn-p"># .env (every variable is in the README)</span>
                                            <span className="block"><span className="syn-c">FINNHUB_API_KEYS</span>=key_one,key_two,key_three</span>
                                            <span className="block"><span className="syn-c">NEXT_PUBLIC_OPENSTOCK_DATA_MODE</span>=realtime</span>
                                            <span className="block">&nbsp;</span>
                                            <span className="block"><span className="syn-p">$ </span><span className="syn-k">docker</span> compose up <span className="syn-n">-d --build</span></span>
                                        </code>
                                    </pre>
                                </div>
                                <div className="mt-[24px] lg:mt-auto lg:pt-[24px]">
                                    <Button href={`${REPO_URL}#docker-setup`} variant="light">Full setup in the README</Button>
                                </div>
                            </div>
                        }
                        right={
                            <div className="flex h-full flex-col">
                                <div className="flex items-end gap-[14px]">
                                    <DotFigure>60</DotFigure>
                                    <p className="ok-meta pb-[6px]">more requests a minute for each free Finnhub key you add</p>
                                </div>
                                <ul className="mt-[24px] border-t-2 border-[var(--line)]">
                                    {HOSTS.map(([name, line]) => (
                                        <li key={name} className="border-b border-[var(--hairline)] py-[16px]">
                                            <h4 className="font-[family-name:var(--font-display)] text-[26px] uppercase leading-[26px] text-[var(--ink)]">{name}</h4>
                                            <p className="ok-meta mt-[6px]">{line}</p>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        }
                    />
                </div>
            </RailSection>

            {/* ---------- the register ---------- */}
            <RailSection aria-labelledby="love-h" className="bg-[var(--tint-1)] py-[40px] md:py-[48px]">
                <div className="ok-wrap flex flex-col gap-[24px] lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex flex-col gap-[8px] sm:flex-row sm:items-end sm:gap-[24px]">
                        <DotFigure className="md:!text-[80px] md:!leading-[80px]">{REGISTERED_USERS}</DotFigure>
                        <div className="sm:pb-[6px]">
                            <p className="ok-chip !text-[var(--body)]">Registered users</p>
                            <h2 id="love-h" className="ok-title mt-[6px]">Chose an open app over a paid plan</h2>
                        </div>
                    </div>
                    <Button href="/love" variant="light" className="self-start lg:self-auto">Read the wall of love</Button>
                </div>
            </RailSection>

            {/* ---------- support ---------- */}
            <RailSection id="sponsor" className="ok-section scroll-mt-[80px]" aria-labelledby="support-h">
                <div className="ok-wrap">
                    <Head
                        id="support-h"
                        kicker="Support"
                        title={<>OpenStock is <Accent>open for sponsors.</Accent></>}
                        lede="It stays free because people and companies back it. Pay what you can, or give time instead."
                    />
                    <Board cols={3}>
                        {SUPPORT.map(({ icon: Icon, title, body, cta, primary }) => (
                            <div key={title} className={`relative flex flex-col gap-[14px] p-[24px] ${primary ? 'fill' : ''}`}>
                                {primary && <div className="ok-halftone ok-halftone-tr !h-[60%] !w-[50%]" aria-hidden="true" />}
                                <Icon className="relative size-[22px] text-[var(--accent)]" aria-hidden />
                                <h3 className="relative ok-title !text-[30px] !leading-[30px]">{title}</h3>
                                <p className="relative ok-body !text-[15px] !leading-[22px]">{body}</p>
                                <Button href={cta.href} variant={primary ? 'accent' : 'dark'} className="relative mt-auto self-start">{cta.label}</Button>
                            </div>
                        ))}
                    </Board>
                </div>
            </RailSection>

            {/* ---------- closing ---------- */}
            <RailSection className="ok-section" aria-labelledby="close-h">
                <div className="ok-wrap grid gap-[40px] lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-center">
                    <div>
                        <Kicker live>Open Dev Society</Kicker>
                        <Heading id="close-h" className="mt-[14px]">
                            Technology should belong to everyone. <Accent>Knowledge should be open, free, and accessible.</Accent>
                        </Heading>
                        <div className="mt-[32px] flex flex-wrap gap-[16px]">
                            <Button href="/sign-up" variant="accent">Get started free</Button>
                            <Button href="/about" variant="dark">Read the manifesto</Button>
                        </div>
                    </div>
                    {repo && (
                        <dl className="ok-board" data-cols="2" aria-label="OpenStock on GitHub">
                            {[
                                ['Stars', formatCount(repo.stars)],
                                ['Forks', formatCount(repo.forks)],
                                ['License', repo.license ?? 'AGPL-3.0'],
                                ['Written in', 'TypeScript'],
                            ].map(([label, value], i) => (
                                <div key={label} className={`flex flex-col gap-[10px] p-[20px] ${i < 2 ? 'fill' : ''}`}>
                                    <dt className="ok-chip !text-[var(--muted)]">{label}</dt>
                                    <dd className={i < 2 ? 'ok-figure !text-[48px] !leading-[48px]' : 'ok-title !text-[28px] !leading-[28px]'}>{value}</dd>
                                </div>
                            ))}
                        </dl>
                    )}
                </div>
            </RailSection>
        </>
    );
}
