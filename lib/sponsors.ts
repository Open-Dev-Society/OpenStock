// Everything sponsor-related lives here: edit this file when someone starts or stops sponsoring.
// Perks only name placements the code actually renders (README, sponsor wall, site footer,
// landing page, in-app sidebar), so the page never promises something the site doesn't do.

export type SponsorPerk = {
    code: string;
    discount: string;
    note?: string;
};

export type Sponsor = {
    slug: string;        // stable id in /go/<slug> links and the click and view counts: never rename once live
    name: string;
    url: string;
    logo?: string;       // white/transparent logo in /public, shown on dark surfaces
    iconOnly?: boolean;  // logo is a mark without the name, so the name is shown beside it
    banner?: string;     // sponsor-supplied banner, shown whole in the sponsor band instead of the logo
    blurb?: string;      // one line for the floating banner on the landing page
    perk?: SponsorPerk;  // checkout code shown in a modal before leaving OpenStock
    // The sponsor's offer card (the popup and the code modal). With a perk the headline is the discount and the code, so
    // only `line` is needed; without one, `headline` is their promise in two parts, the second in the accent.
    offer?: { headline?: [string, string]; line?: string };
    tier?: SponsorTierId;
    period?: string;     // e.g. "2026"
};

export type SponsorTierId = 'backer' | 'supporter' | 'company' | 'partner';

// One colour per tier, wherever it is named (TierTag in components/site/sponsor-bits). Emerald is for actions, so no
// tier wears it. Both colours pass AA as text on the paper and the surface.
export const TIER_COLOR: Record<SponsorTierId, string> = {
    backer: 'var(--os-muted)',
    supporter: 'var(--os-muted)',
    company: '#8ab4ff',
    partner: '#f2c14e',
};
export const tierBorder = (tier: SponsorTierId) => `color-mix(in srgb, ${TIER_COLOR[tier]} 35%, transparent)`;

// Registered accounts on the hosted app (15,689 on 20 December 2026). Update from the user collection count.
export const REGISTERED_USERS = '15,000+';

// Partners share the app sidebar; the Partner tier sells exactly this many slots.
export const SIDEBAR_SPONSOR_SLOTS = 6;

export const SPONSOR_TIERS: {
    id: SponsorTierId;
    name: string;
    monthly: number;
    blurb: string;
    perks: string[];
    slots?: number;
    featured?: boolean;
}[] = [
    {
        id: 'backer', name: 'Backer', monthly: 5,
        blurb: 'For people who use OpenStock and want it to stay free.',
        perks: ['Your name in the README sponsor list', 'Our thanks, every month'],
    },
    {
        id: 'supporter', name: 'Supporter', monthly: 25,
        blurb: 'For regulars who want to be seen backing open source.',
        perks: ['Everything in Backer', 'Name and avatar on the sponsor wall', 'Listed on this page'],
    },
    {
        id: 'company', name: 'Company', monthly: 100, featured: true,
        blurb: 'For teams and products that reach developers and investors.',
        perks: ['Logo in the footer of every public page', 'Logo in the README', 'Logo on this page, linked to your site'],
    },
    {
        id: 'partner', name: 'Partner', monthly: 500, slots: SIDEBAR_SPONSOR_SLOTS,
        blurb: `The most visible spots in OpenStock, limited to ${SIDEBAR_SPONSOR_SLOTS}.`,
        perks: ['Everything in Company', `One of ${SIDEBAR_SPONSOR_SLOTS} sponsor slots in the app sidebar, seen by ${REGISTERED_USERS} registered users`, 'Logo on the landing page'],
    },
];

export const PROXY_SELLER_URL = 'https://proxy-seller.com/?partner=0PC6QUN0HW8FI0';

export const ACTIVE_SPONSORS: Sponsor[] = [
    { slug: 'orbit', name: 'Orbit', url: 'https://github.com/diip3sh/orbit', logo: '/assets/icons/orbit.png', iconOnly: true, tier: 'partner', blurb: 'Free, open-source screen recorder and video editor for macOS.', offer: { headline: ['Free, open-source screen recorder', 'and video editor for macOS.'] } },
    { slug: 'proxy-seller', name: 'Proxy-Seller', url: PROXY_SELLER_URL, logo: '/assets/images/proxy-seller-logo.png', tier: 'partner', blurb: '47M+ residential IPs across 220+ locations, with 99.7% uptime and 24/7 support. 15% off with promo code RAVI.', perk: { code: 'RAVI', discount: '15% off' }, offer: { line: '47M+ residential IPs across 220+ locations, with 99.7% uptime and 24/7 support.' } },
    { slug: 'swiftproxy', name: 'Swiftproxy', url: 'https://www.swiftproxy.net/?ref=OpenStock', logo: '/assets/images/swiftproxy-badge.png', banner: '/assets/images/swiftproxy-badge.png', tier: 'company', blurb: '90M+ residential IPs across 220+ locations, with free testing and 10% off using code PROXY90.', perk: { code: 'PROXY90', discount: '10% off', note: 'Free testing is also available.' }, offer: { line: '90M+ residential IPs across 220+ locations, with free testing.' } },
    { slug: 'ipstar', name: 'IPStar', url: 'https://ipstar.io/?referrer=openstock', logo: '/assets/images/ipstar-logo.png', banner: '/assets/images/ipstar-logo.png', tier: 'company', blurb: '90M+ clean residential IPs across 190+ countries, over SOCKS5 and HTTP(S), with traffic that never expires.', offer: { headline: ['90M+ clean residential IPs', 'across 190+ countries.'], line: 'Over SOCKS5 and HTTP(S), with traffic that never expires.' } },
    // Six months from December 2026
    { slug: 'byteful', name: 'Byteful', url: 'https://byteful.com/?utm_source=github&utm_medium=github-sponsor&utm_campaign=openstock_github_sponsorship', logo: '/assets/images/byteful-logo.png', banner: '/assets/images/byteful-badge.png', tier: 'company', blurb: 'Byteful supplies ethical residential, mobile, ISP, and datacenter proxies, plus scraping and AI automation tools. Use code OPENSTOCK10: 10% off residential proxies.', perk: { code: 'OPENSTOCK10', discount: '10% off', note: 'On residential proxies.' }, offer: { line: 'The code is for residential proxies. Byteful also has mobile, ISP and datacenter proxies, plus scraping and AI automation tools.' } },
];

export const PREVIOUS_SPONSORS: Sponsor[] = [
    { slug: 'atlas-cloud', name: 'Atlas Cloud', url: 'https://www.atlascloud.ai', logo: '/assets/icons/atlascloud.svg', tier: 'partner' },
    { slug: 'siray', name: 'Siray.ai', url: 'https://www.siray.ai', logo: '/assets/icons/siray.svg', tier: 'partner', period: '2026' },
    { slug: 'rapidproxy', name: 'RapidProxy', url: 'https://www.rapidproxy.io', logo: '/assets/icons/rapidproxy.png', tier: 'company', period: '2026' },
];

// People who used to sponsor publicly on GitHub (private sponsors stay anonymous). Avatars come from GitHub.
export const PREVIOUS_SUPPORTERS: { name: string; login: string }[] = [
    { name: 'Jonas Gunklach', login: 'jonasgunklach' },
    { name: 'Dan Sellars', login: 'xlab-nyc' },
    { name: 'Mangolito', login: 'Mangolito' },
];

// Counted from GitHub Sponsors; individual sponsors stay anonymous unless they sponsor publicly.
export const SPONSOR_GOAL = { label: 'monthly sponsors', target: 1000, current: 1 };

export const SPONSOR_CONTACT_EMAIL = 'opendevsociety@gmail.com';

// Who receives sponsorships today (GitHub Sponsors is on the founder's personal account).
export const SPONSOR_RECIPIENT = { name: 'Ravi Pratap Singh', handle: 'ravixalgorithm', role: 'founder of Open Dev Society' };

// Where sponsorship money goes. Add `monthly` (USD) to a line once the real bill is known;
// the page then shows amounts and each line's share. Lines without it never show a figure.
export const FUNDING_USES: { label: string; detail: string; monthly?: number }[] = [
    { label: 'Hosting', detail: 'Cloudflare Workers serves the app and site, on the Workers Paid plan ($5 a month).' },
    { label: 'Market data', detail: 'Finnhub keys, so quotes stay fast for everyone and OpenStock Cloud can go live.' },
    { label: 'Database', detail: 'MongoDB Atlas for accounts, watchlists and alerts.' },
    { label: 'AI and email', detail: 'Gemini for welcome emails and the weekly digest, plus email delivery.' },
    { label: 'Maintenance', detail: 'Time to review community pull requests, fix bugs and ship features.' },
];

// Where a sponsor link was shown. Views and clicks are counted for each, so every sponsor gets a report (scripts/sponsor-report.mts).
export const SPONSOR_PLACEMENTS = ['popup', 'sidebar', 'landing', 'rail', 'footer', 'sponsor-page', 'love', 'readme'] as const;
export type SponsorPlacement = (typeof SPONSOR_PLACEMENTS)[number];

// Every outbound sponsor link goes through /go/<slug>, which counts the click and redirects to the sponsor's referral URL.
export const sponsorHref = (sponsor: Pick<Sponsor, 'slug'>, placement: SponsorPlacement) => `/go/${sponsor.slug}?p=${placement}`;

export const sidebarSponsors = () => ACTIVE_SPONSORS.filter((s) => s.tier === 'partner').slice(0, SIDEBAR_SPONSOR_SLOTS);
