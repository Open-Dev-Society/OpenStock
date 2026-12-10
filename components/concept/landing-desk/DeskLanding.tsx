import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Github } from 'lucide-react';
import SponsorLink from '@/components/sponsors/SponsorLink';
import { DISCORD_URL, REPO_URL } from '@/lib/constants';
import { formatCount, getRepoStats } from '@/lib/github';
import { REGISTERED_USERS, sidebarSponsors } from '@/lib/sponsors';
import DeskStory, { type Step } from './DeskStory';
import { DIAL, GLASS, HEIGHT, KEY_LIST, MARKET_FROM, MARKET_SPAN, MOVES, PARTS, PHONE_GLASS, PIVOT, WIDTH, deskSvg } from './desk-art';
import './iso.css';
import './desk.css';

const MARKETS = ['United States', 'India', 'Germany', 'Canada', 'Australia', 'Saudi Arabia', 'Poland', 'Crypto', 'Forex'];

const STEPS: Step[] = [
    {
        part: 'screen', no: '01', kicker: 'The screen', title: 'Candles you can draw on.',
        body: <p>A candle chart with drawing tools and eight indicators that stay saved with it. Beside the chart sit the financials, the technicals, the company profile and the dividend yield.</p>,
        facts: ['SMA', 'EMA', 'Bollinger', 'VWAP', 'RSI', 'MACD', 'Stochastic', 'ATR'],
    },
    {
        part: 'views', no: '02', kicker: 'The switch', title: 'Two views, one switch.',
        body: <p><strong>Simple</strong> is for everyone: a clear quote, a clean chart and the news. <strong>Terminal</strong> is keyboard-first and dense, for people who live in the market.</p>,
        facts: ['Simple', 'Terminal'],
    },
    {
        part: 'keyboard', no: '03', kicker: 'Two keys', title: 'Every stock, one keystroke away.',
        body: <p>Press <kbd>⌘</kbd><kbd>K</kbd>, type a name or a ticker, and the stock opens as a tab, the way a browser opens a page. Keep several open and flip between them.</p>,
    },
    {
        part: 'knob', no: '04', kicker: 'The selector', title: 'Nine markets on one dial.',
        body: <p>Each market brings its own index tiles, movers or a heatmap, and its top stories.</p>,
        facts: MARKETS,
    },
    {
        part: 'meter', no: '05', kicker: 'The meter', title: 'One needle, four sources.',
        body: <p>Buzz and bullishness from Reddit, X, the news and Polymarket, read side by side for each stock. The four lamps are the four sources; the needle is where they land together.</p>,
        facts: ['Reddit', 'X', 'News', 'Polymarket'],
    },
    {
        part: 'printer', no: '06', kicker: 'The printer', title: 'Every headline, scored.',
        body: <p>Recent news for each stock, rated by AI from 1 to 10 for relevance, with a line on what each story means for the stock. The 9 gets read before the 3.</p>,
        facts: ['Relevance, 1 to 10', 'What it means for the stock'],
    },
    {
        part: 'tray', no: '07', kicker: 'The in-tray', title: 'A letter every Monday.',
        body: <p>A short, AI-written digest of the week&rsquo;s news for the stocks you watch, by email every Monday.</p>,
        facts: ['Weekly', 'Your watchlist', 'By email'],
    },
    {
        part: 'drawer', no: '08', kicker: 'The drawer', title: 'A card for every idea.',
        body: <p>Star up to 50 stocks, then file them into up to 10 named lists, from any watchlist row or straight from search.</p>,
        facts: ['50 starred', '10 named lists'],
    },
    {
        part: 'bell', no: '09', kicker: 'The bell', title: 'It rings, then it writes.',
        body: <p>Set a target price, or follow the 20, 50, 100 or 200-day moving average. When the price crosses, the alert arrives by email, on OpenStock Cloud or your own server.</p>,
        facts: ['Target price', '20-day', '50-day', '100-day', '200-day'],
    },
    {
        part: 'phone', no: '10', kicker: 'The phone', title: 'Down to 320 pixels.',
        body: (
            <p>
                The whole app works on a phone, in English, Polish and Arabic, with Arabic laid out right to left. Public pages at <code>/s/&lt;ticker&gt;</code> show a chart and the latest SEC filings with no account, and <Link href="/compare">/compare</Link> guides weigh OpenStock against the paid tools.
            </p>
        ),
        facts: ['English', 'Polski', 'العربية'],
    },
    {
        part: 'server', no: '11', kicker: 'The server', title: 'Or run the whole desk yourself.',
        body: <p>OpenStock is self-hostable with Docker. Bring your own Finnhub keys, switch on realtime mode, and quotes and alerts run on your server for you and your team.</p>,
        facts: ['Docker', 'Your Finnhub keys', 'AGPL-3.0'],
    },
];

const PRESS = [
    ['Stop Paying for Stock Data! OpenStock Is the Free Platform Devs Are Switching To', 'Bright Coding', 'https://www.blog.brightcoding.dev/2026/07/22/stop-paying-for-stock-data-openstock-is-the-free-platform-devs-are-switching-to'],
    ['OpenStock: The Free, Open-Source Stock Market App Built for Everyone', 'Medium', 'https://medium.com/coding-nexus/openstock-the-free-open-source-stock-market-app-built-for-everyone-af6ae05b87de'],
    ['OpenStock: An Open-Source Alternative to Expensive Market Platforms', 'PyShine', 'https://pyshine.com/OpenStock-Open-Source-Alternative-to-Expensive-Market-Platforms/'],
];

const SPECS: [string, string][] = [
    ['Markets', 'US, India, Germany, Canada, Australia, Saudi Arabia, Poland, Crypto, Forex'],
    ['Views', 'Simple, for everyone. Terminal, keyboard-first'],
    ['Search', '⌘K across every exchange, stocks open as tabs'],
    ['Charts', 'Candles, drawing tools, 8 saved indicators'],
    ['Indicators', 'SMA, EMA, Bollinger, VWAP, RSI, MACD, Stochastic, ATR'],
    ['Company', 'Financials, technicals, profile, dividend yield'],
    ['Sentiment', 'Reddit, X, news and Polymarket'],
    ['News', 'Rated 1 to 10 for relevance, with what each story means'],
    ['Watchlists', '50 starred stocks, plus 10 named lists'],
    ['Alerts', 'Price, and 20, 50, 100, 200-day moving averages, by email'],
    ['Digest', 'AI summary of your stocks, every Monday'],
    ['Languages', 'English, Polish, Arabic (right to left)'],
    ['Screens', 'Phones from 320 px up'],
    ['Public pages', '/s/<ticker> with SEC filings, /compare guides'],
    ['Licence', 'AGPL-3.0, free and open source'],
    ['Hosting', 'This site, OpenStock Cloud, or your server with Docker'],
];

const external = (href: string) => (href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {});

export default async function DeskLanding() {
    const repo = await getRepoStats();
    const stars = repo ? formatCount(repo.stars) : null;
    const partners = sidebarSponsors();

    const geo = {
        svg: deskSvg(),
        parts: PARTS,
        moves: MOVES,
        keys: [...KEY_LIST],
        pivot: PIVOT,
        glass: GLASS,
        phone: PHONE_GLASS,
        dial: DIAL,
        marketFrom: MARKET_FROM,
        marketSpan: MARKET_SPAN,
        width: WIDTH,
        height: HEIGHT,
    };

    const intro = (
        <>
            <p className="dk-eyebrow"><span className="dk-dot" aria-hidden /> Free and open source · AGPL-3.0</p>
            <h1 className="dk-h1">The whole trading desk. <em>None of the bill.</em></h1>
            <p className="dk-lede">
                OpenStock is the open-source alternative to the Bloomberg Terminal, about $30,000 a seat each year, and to paid TradingView plans.
                Every part of this desk is a real feature. Scroll, and we&rsquo;ll take it apart.
            </p>
            <div className="dk-ctas">
                <Link href="/sign-up" className="dk-btn dk-btn-primary">Get started free</Link>
                <a href={REPO_URL} target="_blank" rel="noreferrer" className="dk-btn dk-btn-ghost">
                    <Github aria-hidden /> Star on GitHub{stars && <span className="dk-btn-count">{stars}</span>}
                </a>
            </div>
            <p className="dk-proof"><strong>{REGISTERED_USERS}</strong> registered users · built by Open Dev Society</p>
        </>
    );

    const outro = (
        <section className="dk-step dk-step-end" data-step={STEPS.length} aria-labelledby="dk-end">
            <p className="dk-kicker"><span className="dk-no">12</span> Assembled</p>
            <h2 id="dk-end" className="dk-h2">All of it, on your desk. <em>Free.</em></h2>
            <div className="dk-body"><p>Use it here, or run your own copy with Docker. The code is on GitHub for anyone to read, fork and improve.</p></div>
            <div className="dk-ctas">
                <Link href="/sign-up" className="dk-btn dk-btn-primary">Get started free</Link>
                <a href="#configurations" className="dk-btn dk-btn-ghost">See the options</a>
            </div>
        </section>
    );

    return (
        <div className="dk">
            <header className="dk-header">
                <div className="dk-wrap dk-header-in">
                    <Link href="/" aria-label="OpenStock home" className="shrink-0">
                        <Image src="/assets/images/logo.png" alt="OpenStock" width={124} height={31} priority style={{ height: "auto" }} />
                    </Link>
                    <nav aria-label="Page" className="dk-nav">
                        <a href="#anatomy">Anatomy</a>
                        <a href="#specs">Specs</a>
                        <a href="#configurations">Pricing</a>
                        <Link href="/sponsor">Sponsor</Link>
                    </nav>
                    <div className="dk-header-end">
                        <a href={REPO_URL} target="_blank" rel="noreferrer" className="dk-gh" aria-label={stars ? `GitHub, ${stars} stars` : 'GitHub'}>
                            <Github aria-hidden />{stars && <span>{stars}</span>}
                        </a>
                        <Link href="/sign-in" className="dk-link">Sign in</Link>
                        <Link href="/sign-up" className="dk-btn dk-btn-primary dk-btn-sm">Get started</Link>
                    </div>
                </div>
            </header>

            <main>
                <div id="anatomy" className="scroll-mt-16">
                    <DeskStory geo={geo} intro={intro} steps={STEPS} outro={outro} />
                </div>

                {partners.length > 0 && (
                    <aside aria-labelledby="dk-sponsors" className="dk-wrap dk-section dk-sponsors">
                        <div className="dk-sec-head">
                            <p className="dk-label" id="dk-sponsors">Partner sponsors</p>
                            <Link href="/sponsor" className="dk-more">Become a sponsor <ArrowUpRight aria-hidden /></Link>
                        </div>
                        <div className="dk-sponsor-row">
                            {partners.map((s) => (
                                <SponsorLink key={s.slug} sponsor={s} placement="landing" className="dk-sponsor group">
                                    {/* eslint-disable-next-line @next/next/no-img-element -- sponsor logos are any size and format */}
                                    {s.logo && <img src={s.logo} alt="" className="dk-sponsor-logo" />}
                                    <span className="min-w-0 flex-1">
                                        <span className="dk-sponsor-name">{s.name}</span>
                                        {s.blurb && <span className="dk-sponsor-blurb">{s.blurb}</span>}
                                    </span>
                                    <ArrowUpRight className="dk-sponsor-arrow" aria-hidden />
                                </SponsorLink>
                            ))}
                        </div>
                    </aside>
                )}

                <section id="specs" aria-labelledby="dk-specs" className="dk-wrap dk-section scroll-mt-16">
                    <div className="dk-split">
                        <div>
                            <p className="dk-label">Specifications</p>
                            <h2 id="dk-specs" className="dk-h2">Everything on the desk, in one sheet.</h2>
                            <p className="dk-sub">No tiers inside the app. Every account gets every instrument.</p>
                        </div>
                        <dl className="dk-specs">
                            {SPECS.map(([k, v]) => (
                                <div key={k} className="dk-spec">
                                    <dt>{k}</dt>
                                    <dd>{v}</dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                </section>

                <section id="configurations" aria-labelledby="dk-config" className="dk-wrap dk-section scroll-mt-16">
                    <p className="dk-label">Configurations</p>
                    <h2 id="dk-config" className="dk-h2">The software is free. <em>All of it.</em></h2>
                    <div className="dk-configs">
                        <article className="dk-config">
                            <p className="dk-config-name">Community</p>
                            <p className="dk-price">Free</p>
                            <p className="dk-config-body">This site. Quotes refresh every hour and charts come from TradingView. Make an account and start.</p>
                            <Link href="/sign-up" className="dk-btn dk-btn-primary">Get started</Link>
                        </article>
                        <article className="dk-config">
                            <p className="dk-config-name">OpenStock Cloud <span className="dk-tag">Coming soon</span></p>
                            <p className="dk-price">$5<span>a month</span></p>
                            <p className="dk-config-body">The same app with quotes every 15 seconds and price alerts by email. Nothing to set up.</p>
                            <a href={DISCORD_URL} {...external(DISCORD_URL)} className="dk-btn dk-btn-ghost">Get notified on Discord</a>
                        </article>
                        <article className="dk-config" id="self-host">
                            <p className="dk-config-name">Self-hosted</p>
                            <p className="dk-price">Free</p>
                            <p className="dk-config-body">Your server, your Finnhub keys, realtime quotes and alerts for you and your team.</p>
                            <pre className="dk-code" aria-label="Self-hosting commands"><span>$</span> git clone {REPO_URL}.git{'\n'}<span>$</span> cd OpenStock{'\n'}<span>$</span> docker compose up -d --build</pre>
                            <a href={`${REPO_URL}#self-hosting`} target="_blank" rel="noreferrer" className="dk-btn dk-btn-ghost">Self-hosting guide <ArrowUpRight aria-hidden /></a>
                        </article>
                    </div>
                </section>

                <section aria-labelledby="dk-proof" className="dk-wrap dk-section">
                    <p className="dk-label">In use</p>
                    <h2 id="dk-proof" className="dk-h2">Built in the open, by many hands.</h2>
                    <dl className="dk-stats">
                        {[
                            ['Registered users', REGISTERED_USERS],
                            ['GitHub stars', stars],
                            ['Forks', repo ? formatCount(repo.forks) : null],
                            ['Licence', 'AGPL-3.0'],
                        ].filter(([, v]) => v).map(([k, v]) => (
                            <div key={k} className="dk-stat"><dt>{k}</dt><dd>{v}</dd></div>
                        ))}
                    </dl>
                    <div className="dk-press">
                        {PRESS.map(([title, source, url]) => (
                            <a key={url} href={url} target="_blank" rel="noreferrer" className="dk-quote">
                                <blockquote>&ldquo;{title}&rdquo;</blockquote>
                                <span>{source} <ArrowUpRight aria-hidden /></span>
                            </a>
                        ))}
                    </div>
                    <p className="dk-love"><Link href="/love" className="dk-more">Read the Wall of love <ArrowUpRight aria-hidden /></Link></p>
                </section>

                <section aria-labelledby="dk-close" className="dk-wrap dk-section dk-close">
                    <h2 id="dk-close" className="dk-h1 dk-close-h">Technology should belong to <em>everyone.</em></h2>
                    <p className="dk-sub">Open Dev Society keeps OpenStock free because people and companies back it.</p>
                    <div className="dk-ctas dk-ctas-center">
                        <Link href="/sign-up" className="dk-btn dk-btn-primary">Get started free</Link>
                        <Link href="/sponsor" className="dk-btn dk-btn-ghost">Become a sponsor</Link>
                    </div>
                </section>
            </main>
        </div>
    );
}
