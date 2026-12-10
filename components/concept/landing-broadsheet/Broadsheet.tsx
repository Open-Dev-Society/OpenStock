import Link from 'next/link';
import { Scissors } from 'lucide-react';
import SponsorLink from '@/components/sponsors/SponsorLink';
import { DISCORD_URL, GOOD_FIRST_ISSUES_URL, REPO_URL } from '@/lib/constants';
import { formatCount, getRepoStats } from '@/lib/github';
import { REGISTERED_USERS, sidebarSponsors } from '@/lib/sponsors';
import { TAPE, UNIVERSE, fmt, hash, rng } from '../data';
import { EarConditions, EditionDate, EditionNumber, LeadPlate, MarketConditions } from './Live';
import './broadsheet.css';

// ---------- The stock pages: nine markets, typeset as agate. Illustrative closing levels. ----------

const tape = Object.fromEntries(TAPE.map((t) => [t.sym, t.price]));
const uni = Object.fromEntries(UNIVERSE.map((i) => [i.sym, i]));

type Listing = [sym: string, name: string, last: number];
const fromData = (sym: string, name?: string): Listing => [sym, name ?? uni[sym].name, uni[sym].price];

const LISTINGS: { market: string; venue: string; index: [string, number]; rows: Listing[] }[] = [
    { market: 'United States', venue: 'NYSE · Nasdaq', index: ['S&P 500', tape.SPX], rows: ['NVDA', 'AAPL', 'MSFT', 'AMZN', 'GOOGL', 'META', 'TSLA', 'JPM'].map((s) => fromData(s)) },
    { market: 'India', venue: 'NSE', index: ['Sensex', tape.SENSEX], rows: [fromData('RELIANCE', 'Reliance Inds'), ['TCS', 'Tata Consultancy', 4105.2], ['HDFCBANK', 'HDFC Bank', 1795.6], ['INFY', 'Infosys', 1912.3], ['ICICIBANK', 'ICICI Bank', 1302.5], ['SBIN', 'State Bank of India', 842.1]] },
    { market: 'Germany', venue: 'Xetra', index: ['DAX', tape.DAX], rows: [fromData('SAP'), ['SIE', 'Siemens', 191.4], ['ALV', 'Allianz', 296.8], ['DTE', 'Deutsche Telekom', 29.6], ['MBG', 'Mercedes-Benz', 55.2], ['BMW', 'BMW', 74.1]] },
    { market: 'Canada', venue: 'TSX', index: ['S&P/TSX', 25420.4], rows: [['RY', 'Royal Bank', 176.3], ['TD', 'Toronto-Dominion', 78.4], ['SHOP', 'Shopify', 158.9], ['ENB', 'Enbridge', 61.2], ['CNR', 'CN Railway', 152.7], ['BN', 'Brookfield', 81.5]] },
    { market: 'Australia', venue: 'ASX', index: ['ASX 200', 8350.2], rows: [['BHP', 'BHP Group', 41.2], ['CBA', 'Commonwealth Bank', 158.6], ['CSL', 'CSL', 281.4], ['NAB', 'National Australia', 38.9], ['WBC', 'Westpac', 32.1], ['WES', 'Wesfarmers', 72.8]] },
    { market: 'Saudi Arabia', venue: 'Tadawul', index: ['TASI', tape.TASI], rows: [fromData('2222', 'Saudi Aramco'), ['1120', 'Al Rajhi Bank', 98.4], ['2010', 'SABIC', 68.2], ['7010', 'STC', 42.9], ['1180', 'Saudi National Bank', 34.6]] },
    { market: 'Poland', venue: 'GPW', index: ['WIG20', tape.WIG20], rows: [fromData('PKO', 'PKO BP'), ['PKN', 'Orlen', 52.3], ['PZU', 'PZU', 46.1], ['PEO', 'Pekao', 151.2], ['KGH', 'KGHM', 128.4], ['LPP', 'LPP', 15820]] },
    { market: 'Crypto', venue: 'Around the clock', index: ['Bitcoin', tape.BTC], rows: [['BTC', 'Bitcoin', tape.BTC], ['ETH', 'Ether', tape.ETH], ['SOL', 'Solana', 228.4], ['XRP', 'XRP', 2.31], ['BNB', 'BNB', 712.5], ['DOGE', 'Dogecoin', 0.412]] },
    { market: 'Forex', venue: 'Spot rates', index: ['EUR/USD', tape.EURUSD], rows: [['EURUSD', 'Euro', tape.EURUSD], ['USDJPY', 'Yen', tape.USDJPY], ['GBPUSD', 'Sterling', 1.2731], ['USDCAD', 'Canadian dollar', 1.4182], ['AUDUSD', 'Aussie dollar', 0.6412], ['USDINR', 'Rupee', 84.86], ['USDPLN', 'Zloty', 4.041]] },
];

// Seeded per symbol, so the paper prints the same figures on server and client
const change = (sym: string) => (rng(hash(sym))() - 0.45) * 4.2;
const dp = (v: number) => (v < 10 ? 4 : v >= 10000 ? 0 : v >= 1000 ? 1 : 2);

const Signed = ({ v }: { v: number }) => (
    <td className="bs-num" data-dir={v >= 0 ? 'up' : 'down'}>{v >= 0 ? '+' : '−'}{Math.abs(v).toFixed(2)}</td>
);

// ---------- Copy ----------

const BRIEFS = [
    { head: 'Wall Street’s mood, measured four ways', body: 'Each stock page sets the buzz and bullishness from Reddit, X, the news and Polymarket side by side, so the crowd is one glance instead of four tabs.' },
    { head: 'The news, scored from one to ten', body: 'Recent stories are rated for how much they matter to the stock, with a line on what each one means for it. The noise sinks; the story that moved the price floats.' },
    { head: 'Fifty stars and ten lists', body: 'Star up to 50 stocks, then file them into as many as ten named lists of 50, from any watchlist row or straight from search.' },
    { head: 'A digest for Monday mornings', body: 'Every Monday, a short AI-written summary of the week’s news for the stocks you watch arrives by email.' },
    { head: 'Every company, down to the dividend', body: 'Financials, technicals, the company profile and the dividend yield sit under every chart.' },
    { head: 'No account? The public pages are open', body: <>A chart and the latest SEC filings for every S&amp;P 500 and Nasdaq-100 company at <Link href="/s">/s/&lt;ticker&gt;</Link>, and plain comparison guides at <Link href="/compare">/compare</Link>.</> },
    { head: 'Made for the phone in your pocket', body: 'The whole app fits phones and tablets from 320 pixels wide. The terminal on your desk comes with you on the train.' },
];

const LANGUAGES = [
    { lang: 'en', dir: 'ltr', name: 'English', line: 'Free and open source. No card needed.' },
    { lang: 'pl', dir: 'ltr', name: 'Polski', line: 'Darmowe i open source. Nie potrzebujesz karty.' },
    { lang: 'ar', dir: 'rtl', name: 'العربية', line: 'مجاني ومفتوح المصدر. بدون بطاقة.' },
];

// Real coverage, quoted by its own headline; the rest lives on /love
const LETTERS = [
    { quote: 'Stop paying for stock data! OpenStock is the free platform devs are switching to.', from: 'Bright Coding', href: 'https://www.blog.brightcoding.dev/2026/07/22/stop-paying-for-stock-data-openstock-is-the-free-platform-devs-are-switching-to' },
    { quote: 'The free, open-source stock market app built for everyone.', from: 'Coding Nexus, on Medium', href: 'https://medium.com/coding-nexus/openstock-the-free-open-source-stock-market-app-built-for-everyone-af6ae05b87de' },
    { quote: 'An open-source alternative to expensive market platforms.', from: 'PyShine', href: 'https://pyshine.com/OpenStock-Open-Source-Alternative-to-Expensive-Market-Platforms/' },
    { quote: 'Free and cool stock market app.', from: 'HelloGitHub', href: 'https://hellogithub.com/en/repository/Open-Dev-Society/OpenStock' },
];

const SECTIONS = [['#markets', 'Markets'], ['#briefs', 'Briefs'], ['#self-host', 'Self-hosting'], ['#patrons', 'Patrons'], ['#letters', 'Letters'], ['#subscribe', 'Subscribe']];

const ext = { target: '_blank', rel: 'noreferrer' } as const;

const Flag = ({ id, children, note }: { id?: string; children: React.ReactNode; note?: string }) => (
    <header className="bs-flag">
        <h2 id={id}>{children}</h2>
        {note && <p>{note}</p>}
    </header>
);

export default async function Broadsheet() {
    const repo = await getRepoStats();
    const stars = repo ? formatCount(repo.stars) : null;
    const partners = sidebarSponsors();

    return (
        <div className="bs">
            <div className="bs-sheet">
                {/* Ribbon: the only chrome a newspaper needs */}
                <nav aria-label="Account" className="bs-ribbon">
                    <a href={REPO_URL} {...ext}>GitHub{stars && <span className="bs-num"> · {stars} stars</span>}</a>
                    <span className="bs-ribbon-end">
                        <Link href="/sign-in">Sign in</Link>
                        <Link href="/sign-up" className="bs-cta-sm">Get started</Link>
                    </span>
                </nav>

                <header className="bs-masthead">
                    <div className="bs-ear">
                        <p className="bs-ear-k">Price</p>
                        <p className="bs-ear-v">Free. Forever.</p>
                        <p className="bs-ear-s">Open source, AGPL-3.0</p>
                    </div>
                    <p className="bs-title"><Link href="/" aria-label="The OpenStock, home">The OpenStock</Link></p>
                    <div className="bs-ear bs-ear-r">
                        <p className="bs-ear-k">Conditions</p>
                        <p className="bs-ear-v"><EarConditions /></p>
                        <p className="bs-ear-s">Circulation {REGISTERED_USERS}</p>
                    </div>
                </header>
                <div className="bs-edition">
                    <EditionNumber />
                    <EditionDate />
                    <span>Free. Forever.</span>
                </div>
                <nav aria-label="Sections" className="bs-index">
                    {SECTIONS.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
                </nav>

                <main>
                    {/* ---------- Lead story ---------- */}
                    <div className="bs-lead">
                        <article className="bs-story" aria-labelledby="bs-lead-head">
                            <div className="bs-storyhead">
                                <p className="bs-kicker">Markets · Open source</p>
                                <p className="bs-byline"><span>By Open Dev Society</span><span>Filed from GitHub</span></p>
                            </div>
                            {/* Bodoni's W leaves a hole before "all" and its $ runs into the 3: both kerned by hand */}
                            <h1 id="bs-lead-head" className="bs-headline"><span className="bs-kern">W</span>all Street’s <span className="bs-dollar">$</span>30,000 screen is now free</h1>
                            <p className="bs-deck">
                                OpenStock puts a market terminal in any browser: nine markets, live charts, alerts and the crowd’s mood, open source and paid for by no one.
                            </p>

                            <LeadPlate />

                            <div className="bs-body">
                                <p className="bs-dropcap">
                                    For decades the screen on a trader’s desk has cost about $30,000 a year a seat, and the paid charting plans most of the rest of us rent
                                    are not cheap either. OpenStock is the same idea at no price at all. It is open source under the AGPL-3.0 licence, built in public by
                                    Open Dev Society, and used by more than {REGISTERED_USERS.replace('+', '')} registered readers.
                                </p>
                                <p>
                                    It opens on the whole market. Nine of them, in fact: the United States, India, Germany, Canada, Australia, Saudi Arabia, Poland,
                                    crypto and forex, each with an index pulse, top stories and a heatmap or a table of the day’s movers.
                                </p>
                                <p>
                                    Press <kbd>⌘K</kbd> to search every exchange Finnhub covers, and the stock opens as a tab, the way a page does in a browser. Keep
                                    a dozen open; close them when the bell rings.
                                </p>
                                <blockquote className="bs-pull">
                                    <p>Technology should belong to everyone. Knowledge should be open, free, and accessible.</p>
                                    <footer>Open Dev Society</footer>
                                </blockquote>
                                <p>
                                    Every stock carries TradingView candles with drawing tools, from trend lines to Fibonacci. Pick your indicators once (SMA, EMA,
                                    Bollinger Bands, VWAP, RSI, MACD, Stochastic and ATR) and they stay on every chart after.
                                </p>
                                <p>
                                    There are two ways to read it. The Simple view is for everyone: a price, a chart, your list. The Terminal view is for the
                                    keyboard: dense panes, commands and a running news wire, a desk that answers to typing.
                                </p>
                                <p>
                                    The app, its sign-in pages and its emails speak English, Polish and Arabic, the last laid out right to left. Nothing here asks
                                    for a card.
                                </p>
                            </div>
                        </article>

                        <aside className="bs-rail" aria-label="Today">
                            <MarketConditions />
                            <Coupon />
                        </aside>
                    </div>

                    {/* ---------- Markets ---------- */}
                    <section className="bs-section" aria-labelledby="markets">
                        <Flag id="markets" note="Closing levels and daily change. Illustrative figures, not market data.">Markets</Flag>
                        <div className="bs-agate">
                            {LISTINGS.map((m) => {
                                const idx = change(m.index[0]);
                                return (
                                    <table key={m.market} className="bs-listing">
                                        <caption>
                                            <span>{m.market}</span>
                                            <small>{m.venue}</small>
                                        </caption>
                                        <thead>
                                            <tr><th scope="col">Stock</th><th scope="col">Last</th><th scope="col">%Chg</th></tr>
                                        </thead>
                                        <tbody>
                                            <tr className="bs-idx">
                                                <th scope="row">{m.index[0]}</th>
                                                <td className="bs-num">{fmt(m.index[1], dp(m.index[1]))}</td>
                                                <Signed v={idx} />
                                            </tr>
                                            {m.rows.map(([sym, name, last]) => (
                                                <tr key={sym}>
                                                    <th scope="row"><abbr title={name}>{sym}</abbr><span>{name}</span></th>
                                                    <td className="bs-num">{fmt(last, dp(last))}</td>
                                                    <Signed v={change(sym)} />
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                );
                            })}
                        </div>
                    </section>

                    {/* ---------- Briefs and sidebars ---------- */}
                    <section className="bs-section" aria-labelledby="briefs">
                        <Flag id="briefs">In brief</Flag>
                        <div className="bs-briefs-wrap">
                            <div className="bs-briefs">
                                {BRIEFS.map((b) => (
                                    <article key={b.head} className="bs-brief">
                                        <h3>{b.head}</h3>
                                        <p>{b.body}</p>
                                    </article>
                                ))}
                            </div>
                            <div className="bs-sidebars">
                                <aside className="bs-box" aria-labelledby="bs-alerts">
                                    <h3 id="bs-alerts" className="bs-boxhead">Alerts</h3>
                                    <p className="bs-box-lede">The paper that writes to you when the price moves.</p>
                                    <ul className="bs-ticks">
                                        <li>Above a target price</li>
                                        <li>Below a target price</li>
                                        <li>Crossing the 20, 50, 100 or 200-day moving average</li>
                                    </ul>
                                    <p className="bs-box-p">Checked every five minutes and sent by email in realtime mode, on OpenStock Cloud or your own server. US stocks and crypto.</p>
                                </aside>
                                <aside className="bs-box" aria-labelledby="bs-lang">
                                    <h3 id="bs-lang" className="bs-boxhead">In other languages</h3>
                                    <ul className="bs-langs">
                                        {LANGUAGES.map((l) => (
                                            <li key={l.lang} lang={l.lang} dir={l.dir}>
                                                <span className="bs-lang-name">{l.name}</span>
                                                <span className="bs-lang-line">{l.line}</span>
                                            </li>
                                        ))}
                                    </ul>
                                    <p className="bs-box-p">The app, sign-in pages and emails, with Arabic laid out right to left.</p>
                                </aside>
                            </div>
                        </div>
                    </section>

                    {/* ---------- Self-hosting ---------- */}
                    <section id="self-host" className="bs-section bs-press" aria-labelledby="bs-print">
                        <div>
                            <p className="bs-kicker">Self-hosting</p>
                            <h2 id="bs-print" className="bs-h2">The paper you print yourself</h2>
                            <p className="bs-press-p">
                                Run OpenStock on your own server with Docker, Railway, Vercel or Cloudflare Workers (experimental). Bring your own free Finnhub
                                keys: each adds 60 requests a minute, and realtime mode refreshes prices every 15 seconds and sends your alerts.
                            </p>
                            <p className="bs-press-links">
                                <a href={`${REPO_URL}#docker-setup`} {...ext}>Setup guide in the README</a>
                                <a href={REPO_URL} {...ext}>Source on GitHub{repo && <span className="bs-num"> · {formatCount(repo.stars)} stars · {formatCount(repo.forks)} forks</span>}</a>
                            </p>
                        </div>
                        <pre className="bs-code" aria-label="Setup commands">
                            <span className="bs-c-dim">$ </span>git clone {REPO_URL}.git{'\n'}
                            <span className="bs-c-dim">$ </span>cd OpenStock{'\n\n'}
                            <span className="bs-c-dim"># .env</span>{'\n'}
                            FINNHUB_API_KEYS=key_one,key_two{'\n'}
                            NEXT_PUBLIC_OPENSTOCK_DATA_MODE=realtime{'\n\n'}
                            <span className="bs-c-dim">$ </span>docker compose up -d --build
                        </pre>
                    </section>

                    {/* ---------- Letters and patrons ---------- */}
                    <div className="bs-section bs-back">
                        <section id="letters" aria-labelledby="bs-letters" className="bs-letters">
                            <Flag id="bs-letters" note="What others wrote about OpenStock, in their own headlines.">Letters</Flag>
                            <div className="bs-letter-cols">
                                {LETTERS.map((l) => (
                                    <blockquote key={l.from} className="bs-letter">
                                        <p>{l.quote}</p>
                                        <footer><a href={l.href} {...ext}>{l.from}</a></footer>
                                    </blockquote>
                                ))}
                            </div>
                            <p className="bs-more"><Link href="/love">More letters, posts and films on the Wall of love</Link></p>

                            <section aria-labelledby="bs-numbers" className="bs-numbers">
                                <h3 id="bs-numbers" className="bs-boxhead">By the numbers</h3>
                                <dl>
                                    {[
                                        [REGISTERED_USERS, 'Registered readers'],
                                        ...(repo ? [[formatCount(repo.stars), 'Stars on GitHub'], [formatCount(repo.forks), 'Forks']] : []),
                                        ['$0', 'Cover price'],
                                    ].map(([value, label]) => (
                                        <div key={label}>
                                            <dt>{label}</dt>
                                            <dd>{value}</dd>
                                        </div>
                                    ))}
                                </dl>
                            </section>
                        </section>

                        <section id="patrons" aria-labelledby="bs-patrons" className="bs-patrons">
                            <Flag id="bs-patrons">Our patrons</Flag>
                            {partners.map((s) => (
                                <SponsorLink key={s.slug} sponsor={s} placement="landing" className="bs-ad">
                                    <span className="bs-ad-k">Partner sponsor</span>
                                    {/* eslint-disable-next-line @next/next/no-img-element -- sponsor logos are small static PNGs, as in SponsorsBand */}
                                    {s.logo && <img src={s.logo} alt={s.iconOnly ? '' : s.name} className={s.iconOnly ? 'bs-ad-mark' : 'bs-ad-logo'} />}
                                    {(s.iconOnly || !s.logo) && <span className="bs-ad-name">{s.name}</span>}
                                    {s.blurb && <span className="bs-ad-blurb">{s.blurb}</span>}
                                    <span className="bs-ad-go">Visit {s.name}</span>
                                </SponsorLink>
                            ))}
                            <div className="bs-classifieds">
                                <p><strong>Patrons wanted.</strong> Keep market data free for everyone. Monthly from $5, or a partnership. <Link href="/sponsor">Become a sponsor</Link></p>
                                <p><strong>Hands wanted.</strong> Good first issues, docs and design. <a href={GOOD_FIRST_ISSUES_URL} {...ext}>See open issues</a></p>
                                <p><strong>The society meets daily.</strong> Questions, ideas and news. <a href={DISCORD_URL} {...ext}>Join on Discord</a></p>
                            </div>
                        </section>
                    </div>

                    <p className="bs-colophon">
                        Set in Bodoni Moda, Newsreader and IBM Plex Sans Condensed. Printed nowhere, read everywhere.
                    </p>
                </main>
            </div>
        </div>
    );
}

function Coupon() {
    return (
        <section id="subscribe" className="bs-coupon" aria-labelledby="bs-sub">
            <Scissors className="bs-scissors" aria-hidden />
            <p className="bs-coupon-k">Subscription offer</p>
            <h2 id="bs-sub" className="bs-coupon-head">Subscribe: <span>$0</span></h2>
            <p className="bs-coupon-p">
                Yes, start my copy of The OpenStock: nine markets, charts with saved indicators, watchlists and the Monday digest. I understand the price is $0,
                now and later.
            </p>
            <Link href="/sign-up" className="bs-cta">Get started</Link>
            <p className="bs-coupon-alt">Already a reader? <Link href="/sign-in">Sign in</Link></p>
            <p className="bs-fine">
                Free quotes refresh hourly; charts are live. OpenStock Cloud, with quotes every 15 seconds and email alerts, will be $5 a month. Coming soon.
            </p>
        </section>
    );
}
