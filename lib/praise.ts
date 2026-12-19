// What people write, post and film about OpenStock, for /love and the home page. Real public items only, each opened at
// its source. Quotes are copied exactly, cut only with "…", and at most 25 words. Translations are ours, kept literal.
// X posts are stored by id alone: the site shows their words as X returns them.

type Checked = { /** The day someone last opened it at its source. */ checked: string };
export type Praise = Checked &
    (
        | { kind: 'post'; id: string; lang: string; translation?: string }
        | { kind: 'quote'; source: string; url: string; author?: string; handle?: string; avatar?: string; quote: string; lang: string; translation?: string }
        | { kind: 'article'; source: string; url: string; title: string; author?: string; lang: string; translation?: string }
        | { kind: 'video'; url: string; title: string; channel: string; thumbnail?: string; lang: string; translation?: string }
    );

const checked = '2026-12-20';

const QUOTES = {
    laoyu: { kind: 'quote', source: 'laoyulaoyu.com', author: '老余捞鱼', url: 'https://laoyulaoyu.com/index.php/2025/12/16/%E8%BF%99%E6%AC%BE%E5%AE%8C%E5%85%A8%E5%BC%80%E6%BA%90%E7%9A%84%E8%82%A1%E7%A5%A8%E7%A5%9E%E5%99%A8%EF%BC%8C%E8%AE%A9%E4%B8%AA%E4%BA%BA%E6%8A%95%E8%B5%84%E8%80%85%E7%BB%88%E4%BA%8E%E6%9C%89%E4%B8%93/', quote: '我推荐给朋友用了一个月后，他直接把付费了几年的某V炒股软件会员给取消了。', lang: 'zh', translation: 'I recommended it to a friend. After a month, they cancelled the paid stock app membership they had kept for years.', checked },
    yunzhan: { kind: 'quote', source: '云栈社区', author: 'linuxx', url: 'https://yunpan.plus/t/324-1-1', quote: '打开OpenStock的第一印象是简洁——没有花里胡哨的广告，没有弹窗推销，只有一个清爽的登录界面。', lang: 'zh', translation: 'The first impression on opening OpenStock is how clean it is: no flashy ads, no pop-up sales pitch, just a tidy sign-in screen.', checked },
    genz: { kind: 'quote', source: 'GenZTech', url: 'https://genztech.blog/p/openstock-self-hosted-stock-tracker-setup/', quote: 'OpenStock is a well-built, honest dashboard rather than a finance platform, and that is the right ambition for a community project.', lang: 'en', checked },
    mavendow: { kind: 'quote', source: 'GitHub', author: 'Mavendow', handle: 'Mavendow', avatar: 'https://github.com/Mavendow.png?size=96', url: 'https://github.com/Open-Dev-Society/OpenStock/issues/187', quote: "First of all, I want to say you've produced an amazing project.", lang: 'en', checked },
    ownlife: { kind: 'quote', source: 'OwnLife', url: 'https://www.ownlife.dev/articles/openstock-the-free-open-source-stock-tracker-with-16k-stars-what-it-gets-right-and-wrong', quote: 'For individual developers and fintech tinkerers, this is genuinely useful.', lang: 'en', checked },
    pyshine: { kind: 'quote', source: 'PyShine', url: 'https://pyshine.com/OpenStock-Open-Source-Alternative-to-Expensive-Market-Platforms/', quote: '…as a demonstration that a polished market app can live entirely outside the subscription economy, it is a compelling piece of evidence.', lang: 'en', checked },
    achao: { kind: 'quote', source: '阿超的博客', author: '阿超', url: 'https://vampireachao.github.io/2026/06/03/OpenStock/index.html', quote: '市场信息不该只属于少数人，优秀工具也不该天然昂贵。', lang: 'zh', translation: 'Market information should not belong only to a few, and good tools should not be expensive by nature.', checked },
    yuimaru: { kind: 'quote', source: 'note', author: 'ゆいまる', url: 'https://note.com/humble_bobcat51/n/n4da16ef2f352', quote: '商用ツールが利益を最大化する一方で、OpenStockはユーザーの成功を最大化することに軸足を置いています。', lang: 'ja', translation: "While commercial tools maximise profit, OpenStock puts its weight on maximising its users' success.", checked },
    revesery: { kind: 'quote', source: 'Revesery', author: 'Alex Ruiez', handle: 'alex', url: 'https://revesery.com/@alex/openstock-is-an-open-source-stock-platform-with-ai-charts-and-summaries-muffcg6w', quote: '…this is a complete product to take apart instead of a toy demo.', lang: 'en', checked },
    linuxlinks: { kind: 'quote', source: 'LinuxLinks', author: 'Steve Emms', url: 'https://www.linuxlinks.com/openstock-stock-market-research-monitoring-platform/', quote: '…a workspace for monitoring companies, following market movements and investigating potential investments without having to switch between several financial websites.', lang: 'en', checked },
    beihai: { kind: 'quote', source: 'aabhyun.com', author: '贝海', url: 'https://www.aabhyun.com/archives/OpenStock', quote: '界面简洁流畅，部署门槛极低，无论是个人学习、日常看盘，还是二次开发都非常合适。', lang: 'zh', translation: 'A clean, fluid interface that is very easy to deploy, and a great fit for learning, watching the market or building on.', checked },
    smzdm: { kind: 'quote', source: 'SMZDM', author: '数码搬砖员', url: 'https://post.smzdm.com/p/an5rk6lv/', quote: 'OpenStock作为一款功能全面、完全免费的开源金融平台，真正实现了金融信息的民主化。', lang: 'zh', translation: 'A full-featured, completely free, open-source financial platform, OpenStock truly democratises financial information.', checked },
    aibit: { kind: 'quote', source: 'AIBit', url: 'https://aibit.im/en/article/openstock-your-free-open-source-market-platform-alternative', quote: 'In an era dominated by subscription models and proprietary platforms, OpenStock emerges as a refreshing alternative.', lang: 'en', checked },
    bright: { kind: 'quote', source: 'Bright Coding', author: 'Mohamed IDBRAHIM', url: 'https://www.blog.brightcoding.dev/2026/07/22/stop-paying-for-stock-data-openstock-is-the-free-platform-devs-are-switching-to', quote: "…OpenStock isn't a weekend hack—it's a statement.", lang: 'en', checked },
    danko: { kind: 'quote', source: 'Threads', handle: 'dankopeng', url: 'https://www.threads.com/@dankopeng/post/DPoYj8bkcas', quote: '分享一個剛剛開源的股票市場數據平台，這個叫OpenStock 的項目號稱永久免費。', lang: 'zh', translation: 'Sharing a newly open-sourced stock market data platform: the project, called OpenStock, promises to be free forever.', checked },
} as const satisfies Record<string, Praise>;

const post = (id: string, lang: string, translation?: string): Praise => ({ kind: 'post', id, lang, ...(translation && { translation }), checked });
const article = (source: string, title: string, url: string, lang = 'en', translation?: string, author?: string): Praise => ({ kind: 'article', source, title, url, lang, ...(translation && { translation }), ...(author && { author }), checked });
const video = (channel: string, title: string, url: string, lang = 'en', thumbnail?: string, translation?: string): Praise => ({ kind: 'video', channel, title, url, lang, ...(thumbnail && { thumbnail }), ...(translation && { translation }), checked });

const IHTESHAM = post('2047252137604948054', 'en');
const GITHUB_DAILY = post('1976950915253834116', 'zh', "Busy at work, it's hard to keep an eye on the market, and professional data platforms charge a subscription that weighs on ordinary investors. On GitHub I found OpenStock, an open-source stock data platform with professional-grade market data, no payment needed…");

export const PRAISE: Praise[] = [
    IHTESHAM,
    QUOTES.laoyu,
    QUOTES.genz,
    GITHUB_DAILY,
    QUOTES.mavendow,
    video('CLI Stack', 'OpenStock: Free Open-Source Stock Platform You Can Self-Host (Setup + Architecture)', 'https://www.youtube.com/watch?v=kNdJtsDvapE', 'en', 'https://i.ytimg.com/vi/kNdJtsDvapE/hqdefault.jpg'),
    QUOTES.yunzhan,
    QUOTES.pyshine,
    post('1975379365866430873', 'zh', 'OpenStock, from the Open Dev Society community, is a free-forever, open-source stock tracker that lets professionals and students alike follow live prices, set their own alerts and get deep company insights, with no barrier to entry.'),
    QUOTES.yuimaru,
    QUOTES.ownlife,
    article('HelloGitHub', 'Free and Cool Stock Market App', 'https://hellogithub.com/en/repository/Open-Dev-Society/OpenStock'),
    QUOTES.achao,
    post('2073376806154219883', 'zh', 'Wow! Host your own free stock dashboard and never pay a steep subscription again! OpenStock is a community-driven open-source project…'),
    QUOTES.linuxlinks,
    QUOTES.revesery,
    QUOTES.beihai,
    video('ForkCast', 'Open-Dev-Society/OpenStock — Open Wall Street, no paywall.', 'https://www.youtube.com/shorts/WBYDHfiliPo', 'en', 'https://i.ytimg.com/vi/WBYDHfiliPo/hqdefault.jpg'),
    post('2108920494271680585', 'zh', 'Still switching between several sites to follow stocks? OpenStock brings quotes, candlesticks, technical indicators and financial news into one interface…'),
    QUOTES.aibit,
    QUOTES.smzdm,
    article('LinuxLinks', '12 Best Free and Open Source Stock Market Investment Tools', 'https://www.linuxlinks.com/best-free-open-source-stock-market-investment-tools/', 'en', undefined, 'Steve Emms'),
    QUOTES.bright,
    post('2104144373009334400', 'zh', 'A free, open-source answer to paid financial terminals, covering 30+ exchanges… Its promise: usable by everyone, free forever.'),
    QUOTES.danko,
    article('Substack', 'Completely Free and Open-Source Stock Ticker Dashboard', 'https://pythonlibraries.substack.com/p/completely-free-and-open-source-stock', 'en', undefined, 'Meng Li'),
    post('2104103243471106342', 'zh', 'A free, open-source tool for stock quotes and company research, in place of professional market platforms that charge by the month…'),
    video('Gourcer', 'Open-Dev-Society/OpenStock - Gource visualisation', 'https://www.youtube.com/watch?v=-RRCzE1sXOw', 'en', 'https://i.ytimg.com/vi/-RRCzE1sXOw/hqdefault.jpg'),
    video('IT咖啡馆', 'Github 一周热点 #133: 免费的股票看板', 'https://www.bilibili.com/video/BV1GbH469Erp/', 'zh', undefined, 'GitHub weekly highlights #133: a free stock dashboard'),
    article('daily.dev', 'OpenStock is an open-source alternative to expensive market platforms', 'https://daily.dev/posts/openstock-is-an-open-source-alternative-to-expensive-market-platforms--0cijqlabk', 'en', undefined, 'Dickson A.'),
];

/** The home page's pick: people's own words first, varied in voice, place and language. */
export const FEATURED: Praise[] = [IHTESHAM, QUOTES.laoyu, QUOTES.genz, QUOTES.mavendow, GITHUB_DAILY, QUOTES.pyshine, QUOTES.yunzhan, QUOTES.ownlife, QUOTES.yuimaru, QUOTES.linuxlinks, QUOTES.achao, QUOTES.revesery];
