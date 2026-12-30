// OpenStock's changelog, newest first. The banner and its modal show RELEASES[0]; /changelog shows the whole timeline.
// Write "#123" in an item to link that pull request.
// Who made a release happen: pull requests they wrote and issues they opened that led to a change.
// Taken from GitHub (PR authors and the issues each PR closed); bots aren't listed.
export type Credit = { login: string; prs?: number[]; issues?: number[] };

export type Release = {
    id: string;
    date: string;
    title: string;
    summary: string;
    highlights?: string[]; // the short list in the banner's modal (latest release only)
    sections: { title: string; items: string[] }[];
    credits: Credit[];
};

export const MAINTAINER = 'ravixalgorithm';

export const RELEASES: Release[] = [
    {
        id: '2026-12-31',
        date: '31 Dec 2026',
        title: 'December end update',
        summary: 'Nano in the crypto market, market caps that read right at every size, a security fix, and Exa joins as a Partner',
        highlights: [
            'Nano (XNO) joins the Crypto market, with its logo.',
            'Market caps just under a trillion read 1.00T, not 1000.00B.',
            'A security fix for the build tools.',
            'Exa, the search engine for AI, joins as a Partner sponsor.',
        ],
        sections: [
            {
                title: 'Markets',
                items: [
                    'Nano (XNO) in the Crypto market’s More list, with its logo, chart and alerts. #206',
                    'Market caps and large numbers move up a unit when rounding reaches it, so 999.999B reads 1.00T. #207',
                ],
            },
            {
                title: 'Under the hood',
                items: [
                    'Vite 8.3.7, which fixes a critical advisory for development servers open to the network. #208',
                    'Self-hosters who choose MiniMax-M4 get the temperature that model requires. #205',
                ],
            },
            {
                title: 'Sponsors',
                items: [
                    'Exa joins as a Partner sponsor. IPStar’s term is over, and it moves to previously backed by. #210',
                ],
            },
        ],
        credits: [
            { login: 'ravixalgorithm', prs: [210] },
            { login: 'dhyabi2', prs: [206] },
            { login: 'SwastikTripathi', prs: [207] },
            { login: 'skytale-bot', prs: [208] },
            { login: 'octo-patch', prs: [205] },
        ],
    },
    {
        id: '2026-12-20',
        date: '20 Dec 2026',
        title: 'Mid-December update',
        summary: 'A new look everywhere, fuller company pages, company logos, search that opens what you typed, and more careful figures',
        highlights: [
            'A new design for the whole site and the app.',
            'Company pages with SEC filings, top stories and eight key figures beside the chart.',
            'Logos for about 500 companies and coins.',
            'Click a stock in the heatmap, Leaders or Quotes to open its OpenStock page.',
            'Markets know their holidays and early closes.',
            'A new home at openstock.opendevsociety.org.',
        ],
        sections: [
            {
                title: 'Design',
                items: [
                    'A new design for every public page, sign-in and the app, on desktop and phones. #203',
                    'A new wall of love: what people write, post and film about OpenStock, with translations, and a selection on the home page. #203',
                    'Help, API docs, About, Terms and Language move from the app’s sidebar to one line at the bottom. #203',
                ],
            },
            {
                title: 'Company pages',
                items: [
                    'The app’s company page adds company facts and SEC filings beside the chart, EPS, P/E and next earnings, top stories and more companies in the sector. #203',
                    'Public company pages are now a short preview. The full page opens with a free account, and signing in takes you straight to the stock you wanted. #203',
                    'Logos for 410 US companies, 79 foreign listings and 10 coins. #203',
                    'Dividend yield is worked out from today’s price. Where a foreign company’s figures can’t be trusted to be in dollars, the page shows a dash. #203',
                ],
            },
            {
                title: 'Dashboard and search',
                items: [
                    'Stocks in the heatmap, Leaders and Quotes open their OpenStock page instead of TradingView. #203',
                    'Press Enter in search and it waits for the stock you typed, with arrow keys to choose. #203',
                    'Market hours know the exchanges’ holidays and early closes. #203',
                ],
            },
            {
                title: 'Accounts',
                items: [
                    'Show or hide your password as you type it. #203',
                    'Sign-in says why it didn’t work, including with Google and GitHub. #203',
                ],
            },
            {
                title: 'Hosting and self-hosting',
                items: [
                    'OpenStock moved to Cloudflare Workers, at openstock.opendevsociety.org. #200 #201',
                    'On Workers, a visitor who leaves early can no longer leave a page hanging for others. #203',
                    'A Simafri button for one-click deploys. #193',
                ],
            },
            {
                title: 'Sponsors',
                items: [
                    'Sponsors get a report of views and clicks for every place their logo appears, with scripted clicks left out. #190 #203',
                    'Six Partner slots instead of three, and a clearer sponsor offer that shows at most once a day. #191 #203',
                ],
            },
        ],
        credits: [
            { login: 'ravixalgorithm', prs: [190, 191, 200, 201, 203] },
            { login: 'simon-vasconcelos-lee', prs: [193] },
        ],
    },
    {
        id: '2026-11-22',
        date: '22 Nov 2026',
        title: 'Late November update',
        summary: 'OpenStock in Polish and Arabic, named watchlists, moving-average alerts, pages that fit your phone, and safer sign-in',
        highlights: [
            'The app in Polish and Arabic, laid out right to left in Arabic.',
            'Named watchlists: up to 10 lists of 50 stocks.',
            'Alerts when a price crosses its 20 to 200-day moving average.',
            'The Technicals gauge works again for US stocks.',
            'Every page fits phones and tablets, from 320px up.',
            'Fixes to password reset, signed-out devices and sign-up limits.',
        ],
        sections: [
            {
                title: 'Languages',
                items: [
                    'OpenStock in Polish: the app, sign-in pages, error messages and the welcome and password reset emails, in your browser’s language or the one you pick from the new Language menu in the sidebar. #157',
                    'OpenStock in Arabic: the app, sign-in pages, error messages and emails, with the app laid out right to left in IBM Plex Sans Arabic and the menu drawer opening from the right. #146',
                ],
            },
            {
                title: 'Watchlist',
                items: [
                    'Named watchlists: group the stocks you watch into up to 10 lists of 50, and file a stock into one from any watchlist row or straight from search. #148',
                    'Live prices reach every row of a full 50-stock watchlist, not just the first 25, on realtime deployments. #162',
                ],
            },
            {
                title: 'Alerts',
                items: [
                    'Alerts can follow a moving average: get an email when a US stock or coin crosses above or below its 20, 50, 100 or 200-day simple moving average. It’s worked out from free daily closes, so no paid data plan is needed. OpenStock Cloud and self-hosted realtime mode. #183',
                ],
            },
            {
                title: 'Stock pages',
                items: [
                    'The Technicals gauge on US stock pages shows a reading again instead of “Permission denied”: each ticker now goes to TradingView with its real exchange (NASDAQ, NYSE, AMEX and so on). #176',
                    'An optional scored news card: recent stories rated 1 to 10 for relevance, with what each means for the stock, when the server has an AlphAI key. #173',
                ],
            },
            {
                title: 'Phones and tablets',
                items: [
                    'No more pages wider than the screen: the update banner, header, tables, stat tiles and stock headers now fit from 320px phones to tablets, and English names stay readable on the Arabic layout. #175',
                    'Public pages are served from Vercel’s cache instead of running a function on every visit, so they open faster. #154',
                ],
            },
            {
                title: 'Accounts and security',
                items: [
                    'Password reset emails always go out: the send is no longer cut off when the server answers first. #177',
                    'Signing out your other devices when you change your password stops them changing anything straight away. They can only view their own pages until the 5-minute session cache runs out. #181',
                    'mongoose 8.24.10, which closes a critical advisory in how database query filters are cleaned. #179',
                ],
            },
            {
                title: 'Self-hosting',
                items: [
                    'OpenStock can also run on Cloudflare Workers (experimental), with a database connection per request and a rate limiter that only trusts Cloudflare’s client address there. The hosted site stays on Vercel. #150',
                    'A team signing up from one shared address (one proxy, or Docker’s port forwarding) gets 30 sign-ups an hour instead of 5, with a per-email limit on top, and a forged client address no longer earns a fresh rate limit. Vercel keeps the strict limit. #178 #180',
                    'The Docker image builds again: the lockfile now installs with the npm 10 that ships in node:22-alpine. #158',
                    'The weekly news email no longer reports success when Kit only saved it as a draft, and doesn’t retry into more drafts. #151',
                    'The environment check counts the Finnhub key as a required variable, so it no longer reports 4/3. #170',
                    'Sign-in uses the same secret the production check looks for: BETTER_AUTH_SECRET, or AUTH_SECRET if that’s the one you set. #163',
                ],
            },
            {
                title: 'Community',
                items: [
                    'The landing page, help, architecture page, guides and README describe OpenStock as it is today: nine markets, three languages, named lists and where each price comes from. #184',
                    'The README shows the I Did My Own badge next to the Trendshift ones. #185',
                ],
            },
        ],
        credits: [
            { login: 'ravixalgorithm', prs: [150, 154, 175, 180, 181, 183, 184, 185] },
            { login: 'ahmaddirar-ios', prs: [146, 148] },
            { login: 'pawisoon', prs: [157, 158] },
            { login: 'gugamorato-svg', prs: [177, 178, 179] },
            { login: 'dajiaohuang', prs: [151] },
            { login: 'mhatipog', prs: [162] },
            { login: 'parmeetkxur', prs: [163] },
            { login: 'inshu5757', prs: [170] },
            { login: 'makeev', prs: [173] },
            { login: 'mjmcg', prs: [176] },
            { login: 'raclure', issues: [165] },
            { login: 'kumetin', issues: [59] },
            { login: 'soarkit', issues: [144, 149, 159, 160, 161] },
        ],
    },
    {
        id: '2026-11-09',
        date: '9 Nov 2026',
        title: 'November update',
        summary: 'Saudi Arabia and Poland on the dashboard, dividend yield, and public stock pages',
        highlights: [
            'Two new markets: Saudi Arabia (Tadawul) and Poland (Warsaw), with delayed prices.',
            'Stock pages show the dividend yield.',
            'Company and comparison pages anyone can open, signed in or not.',
            'Docker self-hosters can switch on realtime mode again.',
        ],
        sections: [
            {
                title: 'Markets',
                items: [
                    'Saudi Arabia (Tadawul) joins the dashboard: TASI, Aramco, Al Rajhi and STC tiles, today’s movers and a quotes table, priced from Yahoo Finance because TradingView blocks Tadawul in embeds. Saudi stock pages and watchlist rows show the price too. #145',
                    'Poland (GPW Warsaw) joins the dashboard: WIG20, WIG, mWIG40 and sWIG80 tiles, today’s movers and a quotes table of blue chips, priced from Yahoo Finance (delayed) because TradingView embeds have Warsaw only end of day. Polish stock pages and watchlist rows show the price too. #147',
                ],
            },
            {
                title: 'Stock pages',
                items: [
                    'A dividend yield card, from Finnhub’s real data, with a dash for stocks and crypto that don’t pay one. #137',
                    'Public company and comparison pages that work without signing in, and robots.txt and sitemap.xml that search engines can read. #136',
                ],
            },
            {
                title: 'Self-hosting',
                items: [
                    'Docker and Railway self-hosters can switch on realtime mode again: the data mode is passed in at build time. #134',
                    'MiniMax uses MiniMax-M3.1-Flash unless you pick another model. #140',
                    'better-auth 1.7.10 and nodemailer 10.1.2, with 81 fewer packages to install. #132 #133',
                ],
            },
            {
                title: 'Community',
                items: [
                    'Every release on this page credits the people who made it, and everyone who has built OpenStock is listed at the bottom. #131',
                    'A README rewritten for how OpenStock works today, with a latest-release badge. #135 #141',
                    'A Code of Conduct (Contributor Covenant 2.1) and a FLOSS/fund funding manifest. #139 #138',
                ],
            },
        ],
        credits: [
            { login: 'ravixalgorithm', prs: [131, 132, 133, 134, 135, 136, 138, 139, 141, 145] },
            { login: 'ahmaddirar-ios', prs: [142] },
            { login: 'octo-patch', prs: [140] },
            { login: 'pawisoon', prs: [147] },
            { login: 'samki6576', prs: [137] },
            { login: 'soarkit', issues: [143] },
        ],
    },
    {
        id: '2026-10-18',
        date: '18 Oct 2026',
        title: 'October update',
        summary: 'Draw on charts, keep your indicators, and safer sign-in',
        highlights: [
            'Draw trend lines, Fibonacci and text on any stock chart.',
            'The indicators you pick stay on every chart.',
            'Tickers like M&M, Bajaj-Auto and Ericsson B now chart correctly.',
            'Sign-in and password reset are rate-limited, and a reset signs out your other devices.',
            'A prebuilt Docker image for self-hosting.',
        ],
        sections: [
            {
                title: 'Charts',
                items: [
                    'Draw on the stock chart: trend lines, horizontal lines, Fibonacci, shapes and text. #118',
                    'The indicators you pick (SMA, EMA, Bollinger Bands, VWAP, RSI, MACD, Stochastic, ATR) stay on every chart, after a reload and in fullscreen. #119',
                    'Tickers with a - or & now chart correctly: M&M and Bajaj-Auto in India, Ericsson B in Stockholm, Novo Nordisk B in Copenhagen. #117',
                ],
            },
            {
                title: 'Watchlist',
                items: [
                    'Watchlists hold up to 50 stocks, and you’re told when yours is full. #127',
                    'The Watching list in the sidebar scrolls on its own instead of pushing the page. #110',
                ],
            },
            {
                title: 'Security',
                items: [
                    'Sign-in, sign-up and password reset are rate-limited, so nobody can guess passwords or flood inboxes. #126',
                    'Resetting your password signs you out on every other device. #125',
                    'Welcome emails can no longer carry links or markup injected at sign-up. #122',
                    'A background job no longer risks emailing the whole newsletter list, and subscriber addresses stay out of the logs. #120',
                    'Next.js security update covering about 30 advisories. #121',
                ],
            },
            {
                title: 'Self-hosting',
                items: [
                    'A prebuilt Docker image for amd64 and arm64: ghcr.io/open-dev-society/openstock, on Node 22 LTS. #128',
                    'Docker builds need no database or secrets, and no key is stored in the image. #123',
                    'docker compose no longer publishes MongoDB on your network, and its password comes from .env. #124',
                    'One-click deploys on RepoCloud, ZopDay and Railway. #111 #115 #94',
                ],
            },
            {
                title: 'Community',
                items: [
                    'A Wall of love: our sponsors and supporters, and the posts, videos and articles people have made about OpenStock.',
                    'Orbit and RapidProxy joined as sponsors.',
                ],
            },
        ],
        credits: [
            { login: 'ravixalgorithm', prs: [116, 117, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127, 128, 129, 130] },
            { login: 'cosmind-rusu', prs: [94] },
            { login: 'Yi-111-a', prs: [110] },
            { login: 'cosark', prs: [111] },
            { login: 'muskanbandta23', prs: [115] },
            { login: 'nexitpl', issues: [47, 54] },
            { login: 'brainistry10', issues: [113] },
            { login: 'Greatz08', issues: [83] },
            { login: 'saschabrockel', issues: [36] },
            { login: 'a-lacruz', issues: [109] },
        ],
    },
    {
        id: '2026-09-25',
        date: '25 Sep 2026',
        title: 'The redesign',
        summary: 'A new look, a public landing page, more markets and a lot of fixes',
        sections: [
            {
                title: 'New',
                items: [
                    'A redesigned app: floating shell, browser-style tabs and a warmer palette. #106',
                    'A public landing page with a live NYSE session dial, and a Sponsor page. #106',
                    'More markets on the dashboard: US, India, Germany, Canada, Australia, Crypto and Forex. #106',
                    'A profile page to edit your details, see connected sign-ins and change your password, and sign-in with Google or GitHub. #106',
                ],
            },
            {
                title: 'Changed',
                items: [
                    'Quotes refresh hourly for everyone on the free site. #106',
                    'Price alerts are now part of OpenStock Cloud and self-hosting.',
                    'Server functions run in Mumbai, next to the database, so pages respond faster.',
                ],
            },
            {
                title: 'Fixed',
                items: [
                    'Watchlist and alert changes are tied to the signed-in user; before, one user could change another’s. #106',
                    'Welcome emails, price alerts and the weekly digest run again, and password reset completes. #106',
                    'Pages no longer hang when market data is slow, and email addresses with + are accepted. #106',
                    'Charts no longer get stuck on exchanges TradingView blocks, or on Hong Kong stocks.',
                    'A clearer environment check for self-hosters. #104',
                    'The README now says the news summary is weekly, not daily. #91',
                    'Community fixes brought into the redesign: no “NaN” market cap #82, Taiwan in the country picker #70, indicators that survive fullscreen #68, optional email settings #69, and tests for alert actions #93.',
                ],
            },
        ],
        credits: [
            { login: 'ravixalgorithm', prs: [106] },
            { login: 'keshav-005', prs: [68, 69, 70] },
            { login: 'Mubashirrrr', prs: [82] },
            { login: 'fuxicodex', prs: [93] },
            { login: 'BambaSatoru', prs: [104] },
            { login: 'kuishou68', prs: [91] },
            { login: 'nexitpl', issues: [49] },
            { login: 'juipeter-pixel', issues: [34] },
            { login: 'soonfatt', issues: [38] },
            { login: 'khajaG321', issues: [28] },
        ],
    },
    {
        id: '2026-08',
        date: 'Jun – Aug 2026',
        title: 'Summer fixes',
        summary: 'A market support guide, sturdier emails and a newer AI model',
        sections: [
            {
                title: 'Changes',
                items: [
                    'A Market Support guide explaining which exchanges chart, quote and alert, and why. #84',
                    'Email features are optional: the app runs without mail settings, and warning messages no longer show garbled characters. #85',
                    'Personalised emails use MiniMax’s newer M3 model by default. #87',
                ],
            },
        ],
        credits: [
            { login: 'akoweicollinxx', prs: [84, 85] },
            { login: 'octo-patch', prs: [87] },
            { login: 'maxsyst', issues: [37] },
        ],
    },
    {
        id: '2026-05',
        date: 'Apr – May 2026',
        title: 'Password reset',
        summary: 'Reset your password, see the password rules as you type, and better search',
        sections: [
            {
                title: 'Changes',
                items: [
                    'Forgot your password? Reset it by email. #71',
                    'Sign-up shows the password rules and ticks them off as you type. #79',
                    'Charts show the right time zone. #72',
                    'Search shows the correct exchange and company details. #73',
                    'No more Turbopack warning about the project root when running locally. #74',
                ],
            },
        ],
        credits: [
            { login: 'keshav-005', prs: [71, 72, 73, 74] },
            { login: 'Chukwuebuka-2003', prs: [79] },
            { login: 'danieldanielecki', issues: [66] },
            { login: 'nexitpl', issues: [35] },
            { login: 'aaronwork1205', issues: [55] },
            { login: 'k2alzhang', issues: [39] },
        ],
    },
    {
        id: '2026-03',
        date: 'Mar 2026',
        title: 'Sentiment and 40+ exchanges',
        summary: 'What the crowd thinks, and many more markets',
        sections: [
            {
                title: 'Changes',
                items: [
                    'Sentiment on every stock page: buzz and bullishness from Reddit, X, news and Polymarket. #64',
                    'Charts for 40+ international exchanges. #65',
                    'MiniMax as an alternative AI provider for personalised emails. #61',
                    'Updated dependencies and background jobs. #63',
                ],
            },
        ],
        credits: [
            { login: 'alexander-schneider', prs: [64] },
            { login: 'Bortlesboat', prs: [65] },
            { login: 'octo-patch', prs: [61] },
            { login: 'TPTBusiness', prs: [63] },
            { login: 'NicolasBohn', prs: [63] },
            { login: 'maplelaef0320', issues: [24] },
        ],
    },
    {
        id: '2026-02',
        date: 'Feb 2026',
        title: 'China and Hong Kong charts',
        summary: 'Shanghai, Shenzhen and Hong Kong stocks chart correctly',
        sections: [
            {
                title: 'Changes',
                items: ['Shanghai, Shenzhen and Hong Kong tickers are converted to TradingView’s format, so their charts load. #57'],
            },
        ],
        credits: [
            { login: 'CrixusWen', prs: [57] },
            { login: 'ravixalgorithm', prs: [51] },
        ],
    },
    {
        id: '2026-01',
        date: 'Jan 2026',
        title: 'Watchlist, alerts and news',
        summary: 'Save stocks, get alerted, and read the news that matters to you',
        sections: [
            {
                title: 'New',
                items: [
                    'A Watchlist page to save stocks and follow their prices, sortable by symbol. #40 #46',
                    'Price alerts when a stock goes above or below your target. #40',
                    'A news feed for the stocks on your watchlist. #40',
                    'Fullscreen charts. #45',
                    'About, Help and API docs pages, and Siray.ai as a fallback AI provider. #40',
                    'Fixed broken links in the README. #42',
                ],
            },
        ],
        credits: [
            { login: 'ravixalgorithm', prs: [40, 45, 46, 48] },
            { login: 'ettoreciolli', prs: [42] },
            { login: 'nexitpl', issues: [33, 44] },
            { login: 'cn-zeus-jp', issues: [27] },
        ],
    },
    {
        id: '2025-12',
        date: 'Dec 2025',
        title: 'Security and support',
        summary: 'A critical framework fix and a way to support the project',
        sections: [
            {
                title: 'Changes',
                items: [
                    'Fixed a critical React Server Components vulnerability. #30',
                    'Vercel Web Analytics. #31',
                    'A way to donate to the project. #32',
                ],
            },
        ],
        credits: [
            { login: 'ravixalgorithm', prs: [32] },
        ],
    },
    {
        id: '2025-10',
        date: 'Oct 2025',
        title: 'OpenStock launches',
        summary: 'Free, open-source market tracking for everyone',
        sections: [
            {
                title: 'Launch',
                items: [
                    'Started on 28 Sep 2025 and first deployed on 4 Oct 2025: accounts, stock search and a TradingView-powered dashboard. #1 #9',
                    'Docker and Docker Compose support. #17',
                    'Fixed a build error reported in the first weeks. #25',
                ],
            },
        ],
        credits: [
            { login: 'ravixalgorithm', prs: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14] },
            { login: 'chinnsenn', prs: [17] },
            { login: 'nb-src', prs: [25] },
            { login: 'Terry0930', issues: [23] },
        ],
    },
];

export const LATEST_RELEASE = RELEASES[0];
