// Builds public/logos, data/company-logos.json (ticker -> file and plate, imported by CompanyLogo)
// and data/company-logo-sources.json (ticker -> source URL), so logos are served from our own domain.
//
//   node scripts/company-logos.mjs              every ticker in data/us-tickers.json
//   node scripts/company-logos.mjs KO AAPL      only these, merged into the manifest
//
// The marks in MARKS come first. Every other company takes the first of these that gives a square
// enough mark: Simple Icons or svgl under its exact name, its own website's icon, and Wikidata's
// small logo, logo or GitHub organisation avatar. Companies are matched by SEC CIK, else exchange
// and ticker, else exact name. Everything but MARKS is re-encoded to a 128px WebP.
// No keys and no logo services. A site that refuses is skipped. Downloads are cached in
// node_modules/.cache/company-logos, so a rerun does not ask again.
// After a run, look at the logos; put a wrong one in REJECT.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const OUT = root('public/logos');
const MANIFEST = root('data/company-logos.json');
const CACHE = root('node_modules/.cache/company-logos');
const UA = 'logo-fetcher/1.0';
const MAX_BYTES = 30 * 1024;
const SOURCES = root('data/company-logo-sources.json');

const simple = (slug, color) => ({ url: `https://cdn.jsdelivr.net/npm/simple-icons@15/icons/${slug}.svg`, color }); // CC0
const svgl = (slug) => ({ url: `https://svgl.app/library/${slug}.svg` });
const commons = (name) => ({ url: `https://commons.wikimedia.org/wiki/Special:FilePath/${name}` });

const MARKS = {
    AAPL: simple('apple', '#000000'),
    AMZN: commons('Amazon_icon.svg'),
    DIS: commons('Disney_wordmark.svg'),
    GOOGL: svgl('google'),
    // Thin wordmarks: white on a tile of the brand colour, so they hold up at 24px.
    INTC: { ...simple('intel'), tile: '#0071C5' },
    KO: { ...simple('cocacola'), tile: '#F40009' },
    META: svgl('meta'),
    MSFT: svgl('microsoft'),
    NFLX: simple('netflix', '#E50914'),
    NVDA: simple('nvidia', '#76B900'),
    TSLA: simple('tesla', '#CC0000'),
    WMT: commons('Walmart_spark_(2025).svg'),
    UAL: simple('unitedairlines', '#002244'), // the globe, on a light plate
    // Coins, keyed as the app names them.
    'BINANCE:BTCUSDT': simple('bitcoin', '#F7931A'),
    'BINANCE:ETHUSDT': simple('ethereum', '#3C3C3D'),
    'BINANCE:SOLUSDT': simple('solana', '#9945FF'),
    'BINANCE:BNBUSDT': simple('bnbchain', '#F0B90B'),
    'BINANCE:XRPUSDT': { url: 'https://cdn.jsdelivr.net/npm/cryptocurrency-icons@0.18.1/svg/color/xrp.svg' }, // CC0; Simple Icons' is the ledger's
    'BINANCE:ADAUSDT': simple('cardano', '#0133AD'),
    'BINANCE:DOGEUSDT': simple('dogecoin', '#C2A633'),
    'BINANCE:AVAXUSDT': { url: 'https://cdn.jsdelivr.net/npm/cryptocurrency-icons@0.18.1/svg/color/avax.svg' }, // CC0
    'BINANCE:LINKUSDT': simple('chainlink', '#375BD2'),
    'BINANCE:DOTUSDT': simple('polkadot', '#E6007A'),
    'BINANCE:XNOUSDT': simple('nano', '#209CE9'),
};

// Sources picked by hand for well-known companies the search below does not reach. Each was looked at.
const avatar = (org) => `https://github.com/${org}.png?size=200`; // the organisation's own avatar
const PICKS = {
    CI: avatar('cigna'), CRWV: avatar('coreweave'), DE: avatar('JohnDeere'), HPE: avatar('hpe'), INTU: avatar('intuit'),
    JNJ: avatar('johnsonandjohnson'), MRVL: avatar('MarvellEmbeddedProcessors'), MS: avatar('morganstanley'),
    NOW: avatar('ServiceNow'), STX: avatar('Seagate'), TMO: avatar('thermofisher'), VEEV: avatar('veeva'), XYZ: avatar('block'),
    TT: 'https://www.tranetechnologies.com/content/dam/cs-corporate/images/logos/favicon.png',
    FCX: 'https://commons.wikimedia.org/wiki/Special:FilePath/Logo_Freeport_McMoRan.svg?width=500',
};

// Companies of the app's other markets, from lib/markets.ts: the name Wikidata knows each by, and its website.
const ABROAD = {
    'BSE:HDFCBANK': ['HDFC Bank', 'hdfcbank.com'], 'BSE:ICICIBANK': ['ICICI Bank', 'icicibank.com'], 'BSE:SBIN': ['State Bank of India', 'sbi.co.in'],
    'BSE:KOTAKBANK': ['Kotak Mahindra Bank', 'kotak.com'], 'BSE:AXISBANK': ['Axis Bank', 'axisbank.com'], 'BSE:TCS': ['Tata Consultancy Services', 'tcs.com'],
    'BSE:INFY': ['Infosys', 'infosys.com'], 'BSE:WIPRO': ['Wipro', 'wipro.com'], 'BSE:HCLTECH': ['HCLTech', 'hcltech.com'],
    'BSE:TECHM': ['Tech Mahindra', 'techmahindra.com'], 'BSE:RELIANCE': ['Reliance Industries', 'ril.com'], 'BSE:LT': ['Larsen & Toubro', 'larsentoubro.com'],
    'BSE:ONGC': ['Oil and Natural Gas Corporation', 'ongcindia.com'], 'BSE:NTPC': ['NTPC Limited', 'ntpc.co.in'], 'BSE:TATASTEEL': ['Tata Steel', 'tatasteel.com'],
    'XETR:SIE': ['Siemens', 'siemens.com'], 'XETR:BAS': ['BASF', 'basf.com'], 'XETR:BMW': ['BMW', 'bmwgroup.com'],
    'XETR:MBG': ['Mercedes-Benz Group', 'group.mercedes-benz.com'], 'XETR:VOW3': ['Volkswagen Group', 'volkswagen-group.com'], 'XETR:ALV': ['Allianz', 'allianz.com'],
    'XETR:MUV2': ['Munich Re', 'munichre.com'], 'XETR:DBK': ['Deutsche Bank', 'db.com'], 'XETR:CBK': ['Commerzbank', 'commerzbank.com'],
    'XETR:SAP': ['SAP', 'sap.com'], 'XETR:IFX': ['Infineon Technologies', 'infineon.com'], 'XETR:DTE': ['Deutsche Telekom', 'telekom.com'], 'XETR:ADS': ['Adidas', 'adidas-group.com'],
    'TSX:RY': ['Royal Bank of Canada', 'rbc.com'], 'TSX:TD': ['Toronto-Dominion Bank', 'td.com'], 'TSX:BNS': ['Scotiabank', 'scotiabank.com'], 'TSX:BMO': ['Bank of Montreal', 'bmo.com'],
    'TSX:ENB': ['Enbridge', 'enbridge.com'], 'TSX:CNQ': ['Canadian Natural Resources', 'cnrl.com'], 'TSX:SU': ['Suncor Energy', 'suncor.com'],
    'TSX:SHOP': ['Shopify', 'shopify.com'], 'TSX:CNR': ['Canadian National Railway', 'cn.ca'], 'TSX:CP': ['Canadian Pacific Kansas City', 'cpkcr.com'],
    'ASX:CBA': ['Commonwealth Bank', 'commbank.com.au'], 'ASX:NAB': ['National Australia Bank', 'nab.com.au'], 'ASX:WBC': ['Westpac', 'westpac.com.au'],
    'ASX:ANZ': ['ANZ', 'anz.com.au'], 'ASX:MQG': ['Macquarie Group', 'macquarie.com'], 'ASX:BHP': ['BHP', 'bhp.com'], 'ASX:FMG': ['Fortescue', 'fortescue.com'],
    'ASX:RIO': ['Rio Tinto', 'riotinto.com'], 'ASX:CSL': ['CSL Limited', 'csl.com'], 'ASX:WES': ['Wesfarmers', 'wesfarmers.com.au'], 'ASX:WOW': ['Woolworths Group', 'woolworthsgroup.com.au'],
    'TADAWUL:1120': ['Al Rajhi Bank', 'alrajhibank.com.sa'], 'TADAWUL:1180': ['Saudi National Bank', 'alahli.com'], 'TADAWUL:1150': ['Alinma Bank', 'alinma.com'],
    'TADAWUL:1010': ['Riyad Bank', 'riyadbank.com'], 'TADAWUL:1060': ['Saudi Awwal Bank', 'sab.com'], 'TADAWUL:2222': ['Saudi Aramco', 'aramco.com'],
    'TADAWUL:2010': ['SABIC', 'sabic.com'], 'TADAWUL:2082': ['ACWA Power', 'acwapower.com'], 'TADAWUL:1111': ['Saudi Tadawul Group', 'tadawulgroup.sa'],
    'TADAWUL:7010': ['Saudi Telecom Company', 'stc.com.sa'], 'TADAWUL:7020': ['Mobily', 'mobily.com.sa'], 'TADAWUL:7030': ['Zain KSA', 'sa.zain.com'],
    'TADAWUL:2280': ['Almarai', 'almarai.com'], 'TADAWUL:4300': ['Dar Al Arkan', 'daralarkan.com'],
    'GPW:PKO': ['PKO Bank Polski', 'pkobp.pl'], 'GPW:PEO': ['Bank Pekao', 'pekao.com.pl'], 'GPW:PZU': ['PZU', 'pzu.pl'], 'GPW:MBK': ['mBank', 'mbank.pl'],
    'GPW:ALR': ['Alior Bank', 'aliorbank.pl'], 'GPW:PKN': ['Orlen', 'orlen.pl'], 'GPW:KGH': ['KGHM Polska Miedź', 'kghm.com'],
    'GPW:PGE': ['PGE Polska Grupa Energetyczna', 'gkpge.pl'], 'GPW:TPE': ['Tauron Polska Energia', 'tauron.pl'], 'GPW:BDX': ['Budimex', 'budimex.pl'],
    'GPW:DNP': ['Dino Polska', 'grupadino.pl'], 'GPW:LPP': ['LPP', 'lpp.com'], 'GPW:ALE': ['Allegro', 'allegro.eu'], 'GPW:CDR': ['CD Projekt', 'cdprojekt.com'], 'GPW:ZAB': ['Żabka', 'zabkagroup.com'],
};

// The app's symbols for a lib/markets.ts exchange and ticker.
const APP_SUFFIXES = { BSE: ['BO', 'NS'], XETR: ['DE'], TSX: ['TO'], ASX: ['AX'], TADAWUL: ['SR'], GPW: ['WA'] };
// The same company as a US listing above: one file.
const SAME_AS = { 'SHOP.TO': 'SHOP' };

// Looked at and not certainly the company's current mark. A part of a source URL; the next source is tried.
const REJECT = [
    'coopercos.com', 'rollins.com/_assets', 'block.xyz', 'locations.ajg.com', 'allstate.ca', // could not be told to be the mark
    'Superstores', 'Edwards%20Lifesciences', 'Apache%20Corporation', 'intuit.com/apple-touch', // old or not the mark
    'github.com/square', 'icons/americanexpress', // a subsidiary's mark; unreadable
    'icons/stryker', // the mutation testing tool, not the medical company
    'alrajhibank.com.sa/favicon', // a CMS's default icon
    'nab-app-icon', 'nab.com.au/apple-touch', 'woolworthsgroup.com.au/etc', 'vw-mms.de', // a "www" badge; not certainly the mark
    'veeva.com', 'Intuitive%20Surgical', 'NextEra%20Energy%20logo', // blurry or unreadable
    'DOC_NYSE', // an exchange listing badge
    'dominos.co.in', // the site redirects to a franchisee
    'Intuit_FavIcon', // a generic information icon
    'qualcomm.com', // the React framework's default icon
    'website-files.com/6', 'l3harris.com/themes', 'usbank.com/apple-touch', // blurry
];

// Wider than 3.2:1, but looked at and still readable in a 24px box.
const READABLE = new Set(('AMD AME AMGN ANET AOS APH ASML BG CB CBRE CDNS CVS DD DECK DPZ EVRG EXPD FAST FDS FE GWW IT KEY '
    + 'KHC MCK MET MPWR NDAQ ON OTIS PCAR PEG PH RMD SNA SNPS SPGI STT TER TFC TMUS TXT VRSK VRT XOM '
    + '1010.SR 1120.SR 1180.SR ALV.DE PKN.WA RIO.AX').split(' '));

// Library names that differ from the index's.
const ALIAS = {
    AMD: 'AMD', CSCO: 'Cisco', MA: 'Mastercard', MCD: "McDonald's", HD: 'The Home Depot', GS: 'Goldman Sachs',
};

// ---------- network ----------

// Wikimedia and GitHub are asked one at a time, a second apart.
let queueTail = Promise.resolve();
function paced(url) {
    if (!/(^|\.)(wikimedia\.org|wikipedia\.org|github\.com|githubusercontent\.com)$/.test(new URL(url).hostname)) return null;
    const turn = queueTail;
    let release;
    queueTail = new Promise((resolve) => { release = () => setTimeout(resolve, 1000); });
    return turn.then(() => release);
}

async function get(url) {
    const key = `${CACHE}/${createHash('sha1').update(url).digest('hex')}`;
    if (existsSync(`${key}.json`)) {
        const meta = JSON.parse(readFileSync(`${key}.json`, 'utf8'));
        return meta.ok ? { ...meta, body: readFileSync(key) } : meta;
    }
    let meta = { ok: false, url, status: 0 };
    let body;
    const release = await paced(url);
    try {
        const ask = () => fetch(url, { headers: { 'User-Agent': UA, Accept: '*/*' }, signal: AbortSignal.timeout(15000) });
        let res = await ask();
        // Told to slow down: wait as asked, once.
        if (res.status === 429 && release) {
            await new Promise((resolve) => setTimeout(resolve, Math.min(120, Number(res.headers.get('retry-after')) || 30) * 1000));
            res = await ask();
        }
        meta = { ok: res.ok, url: res.url, status: res.status };
        if (res.ok) {
            body = Buffer.from(await res.arrayBuffer());
            if (body.length > 5_000_000) meta.ok = false;
        }
    } catch {
        meta.ok = false;
    } finally {
        release?.();
    }
    if (meta.ok) writeFileSync(key, body);
    // "Slow down" is not an answer, so a rerun asks again.
    if (meta.status !== 429) writeFileSync(`${key}.json`, JSON.stringify(meta));
    return { ...meta, body };
}

async function sparql(query) {
    const res = await fetch('https://query.wikidata.org/sparql', {
        method: 'POST',
        headers: { 'User-Agent': UA, Accept: 'application/sparql-results+json' },
        body: new URLSearchParams({ query }),
    });
    if (!res.ok) throw new Error(`Wikidata returned ${res.status}`);
    return (await res.json()).results.bindings.map((row) => Object.fromEntries(Object.entries(row).map(([k, v]) => [k, v.value])));
}

const normal = (name) => name.toLowerCase()
    .replace(/\([^)]*\)/g, '')
    .replace(/\b(the|inc|corporation|corp|company|co|plc|ltd|limited|holdings?|incorporated|class [abc])\b/g, '')
    .replace(/&\s*$/, '')
    .replace(/[^a-z0-9&]+/g, '');

const firstWord = (name) => name.toLowerCase().replace(/^the\s+/, '').split(/[\s,.'’&-]+/)[0];

const quoted = (values) => values.map((v) => JSON.stringify(v)).join(' ');

// The Wikidata item of each company: by SEC CIK, else exchange and ticker, else exact name.
// Of several, the one with the most sitelinks.
async function wikidataItems(companies) {
    const items = new Map();
    const take = (rows, matches) => {
        for (const c of companies) {
            if (items.has(c.cik)) continue;
            const best = rows.filter((r) => matches(c, r)).sort((a, b) => Number(b.links) - Number(a.links) || a.item.localeCompare(b.item))[0];
            if (best) items.set(c.cik, best.item.split('/').pop());
        }
    };
    const rest = () => companies.filter((c) => !items.has(c.cik));
    const listed = companies.filter((c) => !c.site); // US listings, which have a CIK

    take(await sparql(`SELECT ?item ?cik ?links WHERE {
        VALUES ?cik { ${listed.map((c) => `"${c.cik.padStart(10, '0')}"`).join(' ')} }
        ?item wdt:P5531 ?cik; wikibase:sitelinks ?links. }`), (c, r) => r.cik === c.cik.padStart(10, '0'));

    // NYSE and Nasdaq listings that have not ended. The name must agree too: tickers get reused.
    take(await sparql(`SELECT ?item ?ticker ?links ?label WHERE {
        VALUES ?ticker { ${quoted(rest().filter((c) => !c.site).flatMap((c) => c.symbols))} }
        VALUES ?exchange { wd:Q13677 wd:Q82059 }
        ?item p:P414 ?listing. ?listing ps:P414 ?exchange; pq:P249 ?ticker.
        FILTER NOT EXISTS { ?listing pq:P582 ?ended }
        ?item wikibase:sitelinks ?links; rdfs:label ?label. FILTER(LANG(?label) = "en") }`),
    (c, r) => c.symbols.includes(r.ticker) && firstWord(r.label) === firstWord(c.name));

    // A listed company whose English name or alias is exactly this one.
    const names = (c) => [c.name, `${c.name} Inc.`, `${c.name}, Inc.`, c.name.replace(/\s*\([^)]*\)/, ''), c.name.replace(/,? (Inc\.?|Corporation|Company|plc|Ltd\.?)$/, '')];
    if (rest().length) {
        take(await sparql(`SELECT ?item ?name ?links WHERE {
            VALUES ?name { ${[...new Set(rest().flatMap(names))].map((n) => `${JSON.stringify(n)}@en`).join(' ')} }
            ?item rdfs:label|skos:altLabel ?name; wdt:P414 []; wikibase:sitelinks ?links. }`),
        (c, r) => names(c).includes(r.name));
    }
    return items;
}

// Current values only: not deprecated, not ended; preferred first, then the newest.
async function wikidataClaims(ids) {
    const rows = await sparql(`SELECT ?item ?prop ?value ?rank ?start WHERE {
        VALUES ?item { ${ids.map((id) => `wd:${id}`).join(' ')} }
        VALUES (?prop ?ps) { (p:P856 ps:P856) (p:P8972 ps:P8972) (p:P154 ps:P154) (p:P2037 ps:P2037) }
        ?item ?prop ?s. ?s ?ps ?value; wikibase:rank ?rank.
        FILTER(?rank != wikibase:DeprecatedRank)
        FILTER NOT EXISTS { ?s pq:P582 ?ended }
        OPTIONAL { ?s pq:P580 ?start } }`);
    const preferred = (r) => (r.rank.endsWith('PreferredRank') ? 1 : 0);
    rows.sort((a, b) => preferred(b) - preferred(a) || (b.start ?? '').localeCompare(a.start ?? '') || a.value.localeCompare(b.value));
    const claims = new Map();
    const labels = await sparql(`SELECT ?item ?label WHERE {
        VALUES ?item { ${ids.map((id) => `wd:${id}`).join(' ')} }
        ?item rdfs:label ?label. FILTER(LANG(?label) = "en") }`);
    // A preferred website replaces the others (the rest are regional or old).
    const starred = new Set(rows.filter((r) => preferred(r) && r.prop.endsWith('P856')).map((r) => r.item));
    for (const r of rows) {
        if (r.prop.endsWith('P856') && starred.has(r.item) && !preferred(r)) continue;
        const id = r.item.split('/').pop();
        const entry = claims.get(id) ?? { P856: [], P8972: [], P154: [], P2037: [] };
        entry[r.prop.split('/').pop()].push(r.value);
        claims.set(id, entry);
    }
    for (const r of labels) {
        const entry = claims.get(r.item.split('/').pop());
        if (entry) entry.label = r.label;
    }
    return claims;
}

// An https .com with a short path.
function pickSite(sites) {
    const score = (site) => (site.startsWith('https:') ? 20 : 0) + (new URL(site).hostname.endsWith('.com') ? 30 : 0) - site.length / 10;
    return [...sites].sort((a, b) => score(b) - score(a) || a.localeCompare(b))[0];
}

// Simple Icons and svgl entries, by normalised name.
async function libraries() {
    const json = async (url) => JSON.parse((await get(url)).body.toString());
    const found = new Map();
    const add = (title, candidate) => {
        const key = normal(title);
        if (key) found.set(key, [...(found.get(key) ?? []), candidate]);
    };
    for (const icon of await json('https://api.svgl.app')) {
        const route = typeof icon.route === 'string' ? icon.route : icon.route.dark; // the variant for dark grounds
        add(icon.title, { url: route });
    }
    for (const icon of await json('https://cdn.jsdelivr.net/npm/simple-icons@15/data/simple-icons.json')) {
        const slug = icon.slug ?? icon.title.toLowerCase().replace(/\+/g, 'plus').replace(/\./g, 'dot').replace(/&/g, 'and').replace(/[^a-z0-9]/g, '');
        add(icon.title, { ...simple(slug), color: `#${icon.hex}` });
    }
    return found;
}

// Icons the page declares, best first.
function iconLinks(html, base) {
    const found = [];
    for (const [tag] of html.matchAll(/<link\b[^>]*>/gi)) {
        const attr = (name) => tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'))?.slice(1).find((v) => v !== undefined);
        const rel = attr('rel')?.toLowerCase() ?? '';
        const href = attr('href')?.replace(/&amp;/g, '&');
        if (!href || !/(^|\s)(icon|apple-touch-icon|apple-touch-icon-precomposed)(\s|$)/.test(rel)) continue;
        let url;
        try { url = new URL(href, base); } catch { continue; }
        if (!/^https?:$/.test(url.protocol)) continue;
        const size = Math.max(0, ...(attr('sizes') ?? '').split(/\s+/).map((s) => parseInt(s, 10) || 0));
        const svg = url.pathname.endsWith('.svg');
        const score = rel.includes('apple') ? 2000 + (size || 180) : svg ? 1500 : size;
        found.push({ url: url.href, score });
    }
    const tile = html.match(/<meta\b[^>]*name=["']msapplication-TileImage["'][^>]*>/i)?.[0].match(/content=["']([^"']+)/i)?.[1];
    if (tile) {
        try {
            const url = new URL(tile, base);
            if (/^https?:$/.test(url.protocol)) found.push({ url: url.href, score: 144 });
        } catch {
            // not a URL
        }
    }
    return found.sort((a, b) => b.score - a.score).map((f) => f.url);
}

// Icons listed in the page's web app manifest, largest first.
async function manifestIcons(html, base) {
    const href = html.match(/<link\b[^>]*rel=["']?manifest\b[^>]*>/i)?.[0].match(/href=["']?([^"'\s>]+)/i)?.[1];
    if (!href) return [];
    try {
        const res = await get(new URL(href, base).href);
        if (!res.ok) return [];
        return JSON.parse(res.body.toString()).icons
            .filter((icon) => !/^(maskable|monochrome)$/.test(icon.purpose ?? ''))
            .sort((a, b) => (parseInt(b.sizes, 10) || 0) - (parseInt(a.sizes, 10) || 0))
            .map((icon) => new URL(icon.src, res.url))
            .filter((url) => /^https?:$/.test(url.protocol))
            .map((url) => url.href);
    } catch {
        return []; // not a manifest
    }
}

// favicon.ico: the largest entry, stored as PNG or as a 32-bit bitmap.
async function fromIco(buf) {
    if (buf.length < 22 || buf.readUInt32LE(0) !== 0x00010000) return buf;
    let best;
    for (let i = 0; i < buf.readUInt16LE(4) && 22 + i * 16 <= buf.length; i++) {
        const e = 6 + i * 16;
        const entry = { w: buf[e] || 256, bits: buf.readUInt16LE(e + 6), size: buf.readUInt32LE(e + 8), at: buf.readUInt32LE(e + 12) };
        if (!best || entry.w > best.w || (entry.w === best.w && entry.bits > best.bits)) best = entry;
    }
    const data = buf.subarray(best?.at, best?.at + best?.size);
    if (data.length < 40 || data.readUInt32LE(0) !== 40) return data; // PNG
    const width = data.readInt32LE(4);
    const height = data.readInt32LE(8) / 2; // the second half is the 1-bit mask
    if (data.readUInt16LE(14) !== 32 || width < 1 || width > 256 || height !== width || data.length < 40 + width * height * 4) return data;
    const rgba = Buffer.alloc(width * height * 4);
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const from = 40 + ((height - 1 - y) * width + x) * 4; // bottom-up BGRA
            rgba.set([data[from + 2], data[from + 1], data[from], data[from + 3]], (y * width + x) * 4);
        }
    }
    return sharp(rgba, { raw: { width, height, channels: 4 } }).png().toBuffer();
}

// ---------- images ----------

const luminance = (r, g, b) => {
    const lin = (v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};
const GROUND = luminance(0x1f, 0x1e, 0x1a);

async function pixels(input) {
    return sharp(input).resize(128, 128, { fit: 'contain', background: '#0000' }).ensureAlpha().raw().toBuffer();
}

// 'light' when a fair part of the mark would disappear into the dark ground.
async function inspect(input) {
    const data = await pixels(input);
    let seen = 0;
    let faint = 0;
    for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] < 128) continue;
        seen++;
        if ((luminance(data[i], data[i + 1], data[i + 2]) + 0.05) / (GROUND + 0.05) < 2.5) faint++;
    }
    const opaque = seen > 128 * 128 * 0.97;
    return { seen, opaque, plate: !opaque && faint / seen > 0.25 ? 'light' : 'dark' };
}

const SVG_TAGS = new Set(['svg', 'g', 'path', 'rect', 'circle', 'ellipse', 'polygon', 'polyline', 'line', 'defs', 'lineargradient', 'radialgradient', 'stop', 'clippath', 'mask', 'use']);
const SVG_ATTRS = new Set(['id', 'd', 'x', 'y', 'x1', 'y1', 'x2', 'y2', 'cx', 'cy', 'r', 'rx', 'ry', 'fx', 'fy', 'width', 'height', 'points', 'transform', 'viewbox', 'fill', 'fill-rule', 'fill-opacity', 'clip-rule', 'clip-path', 'mask', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'stroke-miterlimit', 'opacity', 'offset', 'stop-color', 'stop-opacity', 'gradientunits', 'gradienttransform', 'spreadmethod', 'href', 'xlink:href', 'style']);

// Allowlist: unknown elements and attributes go, and any reference must stay inside the file.
function sanitizeSvg(source) {
    const text = source
        .replace(/<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>|<\?[\s\S]*?\?>|<!DOCTYPE[^>]*>/gi, '')
        .replace(/<(script|style|foreignObject|title|desc|metadata)\b[^>]*?(\/>|>[\s\S]*?<\/\1\s*>)/gi, '');
    let out = '';
    for (const [, close, name, rest] of text.matchAll(/<(\/?)([A-Za-z][\w:-]*)((?:"[^"]*"|'[^']*'|[^>"'])*)>/g)) {
        if (!SVG_TAGS.has(name.toLowerCase())) continue;
        if (close) { out += `</${name}>`; continue; }
        let attrs = '';
        for (const [, key, double, single] of rest.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) {
            const value = (double ?? single).replace(/[<>"]/g, '');
            const lower = key.toLowerCase();
            if (!SVG_ATTRS.has(lower)) continue;
            if (lower.endsWith('href') && !value.startsWith('#')) continue;
            if (/javascript:|@import|expression|\\|&#/i.test(value) || /url\(\s*(?!['"]?#)/i.test(value)) continue;
            attrs += ` ${key}="${value}"`;
        }
        out += `<${name}${attrs}${rest.trimEnd().endsWith('/') ? '/' : ''}>`;
    }
    return out;
}

// A vector mark, centred with padding in a 128 square.
async function vector(source, color, tile) {
    const clean = sanitizeSvg(source);
    const [, head, body] = clean.match(/^<svg([^>]*)>([\s\S]*)<\/svg>$/) ?? [];
    const viewBox = head?.match(/viewBox="([^"]*)"/i)?.[1];
    if (!viewBox) throw new Error('SVG without a viewBox');
    const paint = color ? ` fill="${color}"` : head.match(/\sfill="[^"]*"/)?.[0] ?? '';
    const ground = tile ? `<rect width="128" height="128" fill="${tile}"/>` : '';
    const wrap = (pad) => `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="128" height="128" viewBox="0 0 128 128">${ground}<svg x="${pad}" y="${pad}" width="${128 - pad * 2}" height="${128 - pad * 2}" viewBox="${viewBox}"${paint}>${body}</svg></svg>`;
    const { plate } = await inspect(Buffer.from(wrap(10)));
    return { ext: 'svg', data: Buffer.from(wrap(tile ? 6 : plate === 'light' ? 16 : 10)), plate };
}

// A downloaded icon, decoded and written again as WebP. Null when too small, too wide or blank.
// `wide` marks a wordmark: kept only when nothing squarer turns up.
async function raster(buf, color, maxAspect = 3.2) {
    const isSvg = /<svg[\s>]/i.test(buf.subarray(0, 2000).toString());
    // Rendering to pixels is what makes an SVG safe: librsvg runs no script and loads nothing from a buffer.
    const input = isSvg ? (color ? Buffer.from(buf.toString().replace('<svg', `<svg fill="${color}"`)) : buf) : await fromIco(buf);
    const { width, height } = await sharp(input).metadata();
    if (!isSvg && Math.min(width, height) < 48 && Math.max(width, height) < 96) return null;
    const density = isSvg ? Math.min(2400, Math.max(72, (72 * 512) / Math.max(width, height))) : 72;
    let mark = await sharp(input, { density, limitInputPixels: 4096 * 4096 }).resize(512, 512, { fit: 'inside', withoutEnlargement: true }).ensureAlpha().png().toBuffer();
    const corners = async (png) => {
        const { data, info } = await sharp(png).raw().toBuffer({ resolveWithObject: true });
        return [0, info.width - 1, (info.height - 1) * info.width, info.height * info.width - 1].map((p) => data.subarray(p * 4, p * 4 + 4));
    };
    let found = await corners(mark);
    // A wordmark on white margins is trimmed like any other; a square tile stays whole.
    const meta = await sharp(mark).metadata();
    const square = Math.max(meta.width, meta.height) <= Math.min(meta.width, meta.height) * 1.15;
    const opaque = found.every((c) => c[3] > 250);
    const white = opaque && found.every((c) => c[0] > 245 && c[1] > 245 && c[2] > 245);
    if (opaque && !square) mark = await sharp(mark).trim({ threshold: 12 }).png().toBuffer();
    else if (!opaque) mark = await sharp(mark).trim({ background: '#0000', threshold: 8 }).png().toBuffer();
    const trimmed = await sharp(mark).metadata();
    const aspect = trimmed.width / trimmed.height;
    if (aspect > maxAspect || aspect < 1 / 3.2) return null;

    let image;
    let plate = 'dark';
    if (opaque && square) {
        const [r, g, b] = found[0];
        image = sharp(mark).resize(128, 128, { fit: 'contain', background: { r, g, b, alpha: 1 } });
    } else {
        if (opaque) found = await corners(mark);
        const background = white ? '#fff' : opaque ? { r: found[0][0], g: found[0][1], b: found[0][2], alpha: 1 } : '#0000';
        ({ plate } = opaque ? { plate: 'dark' } : await inspect(mark));
        // A wordmark fills the width of its plate.
        const size = aspect > 1.6 ? 116 : plate === 'light' ? 96 : 108;
        const pad = (128 - size) / 2;
        mark = await sharp(mark).resize(size, size, { fit: 'contain', background }).png().toBuffer();
        image = sharp(mark).extend({ top: pad, bottom: pad, left: pad, right: pad, background });
    }
    const png = await image.png().toBuffer();
    // Blank: nothing visible, or one flat colour.
    const stats = await sharp(png).stats();
    if ((await inspect(png)).seen < 200 || stats.channels.every((c) => c.stdev < 2)) return null;
    for (const quality of [82, 65, 45]) {
        const data = await sharp(png).webp({ quality, alphaQuality: 90, effort: 6 }).toBuffer();
        if (data.length <= MAX_BYTES) return { ext: 'webp', data, plate, wide: aspect > 1.6, small: !isSvg && Math.max(width, height) < 96 };
    }
    return null;
}

const rejected = (url) => REJECT.some((part) => url.includes(part));

async function fetched(url, color, maxAspect) {
    if (rejected(url)) return null;
    const res = await get(url);
    if (!res.ok || rejected(res.url)) return null;
    try {
        const logo = await raster(res.body, color, maxAspect);
        return logo && { ...logo, source: url };
    } catch {
        return null; // not an image we can decode
    }
}

async function siteIcons(sites) {
    const first = pickSite(sites);
    const domain = (url) => new URL(url).hostname.split('.').slice(-2).join('.');
    let page = await get(first);
    // A refusal is respected: only a site that is down or gone moves on to another domain.
    if (!page.ok && ![401, 403, 429].includes(page.status)) {
        const other = pickSite(sites.filter((site) => domain(site) !== domain(first)));
        if (other) page = await get(other);
    }
    if (!page.ok || rejected(page.url)) return [];
    const html = page.body.toString();
    const declared = [...iconLinks(html, page.url), ...(await manifestIcons(html, page.url))];
    const urls = new Set([...declared, new URL('/apple-touch-icon.png', page.url).href, new URL('/favicon.ico', page.url).href]);
    return [...urls].slice(0, 10);
}

const commonsFile = (value) => `${value.replace(/^http:/, 'https:')}?width=500`;

// Candidates in order of trust; the first large squarish one wins, else a small icon, else a wordmark.
async function findLogo(c, library, claims) {
    const pick = PICKS[c.symbols[0]] && (await fetched(PICKS[c.symbols[0]], undefined, 9));
    if (pick) return pick;
    let wordmark = null;
    let small = null;
    const groups = [
        // Under the company's name, or the name Wikidata knows it by (Advanced Micro Devices is AMD).
        () => library.get(normal(ALIAS[c.symbols[0]] ?? c.name)) ?? library.get(normal(claims?.label ?? '')) ?? [],
        // The best-looking website first, then one more on another domain (some are regional or dead).
        async () => {
            const sites = c.site ? [c.site] : claims?.P856 ?? [];
            return sites.length ? (await siteIcons(sites)).map((url) => ({ url })) : [];
        },
        () => [...(claims?.P8972 ?? []), ...(claims?.P154 ?? [])].slice(0, 4).map((v) => ({ url: commonsFile(v) })),
        () => (claims?.P2037 ?? []).slice(0, 2).map((org) => ({ url: `https://github.com/${encodeURIComponent(org)}.png?size=200` })),
    ];
    for (const group of groups) {
        for (const { url, color } of await group()) {
            const logo = await fetched(url, color, READABLE.has(c.symbols[0]) ? 9 : 3.2);
            if (!logo) continue;
            if (logo.wide) wordmark ??= logo;
            else if (logo.small) small ??= logo;
            else return logo;
        }
    }
    return small ?? wordmark;
}

// ---------- run ----------

const readJson = (file) => (existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {});
const writeSorted = (file, value) => writeFileSync(file, `{\n${Object.keys(value).sort().map((k) => ` ${JSON.stringify(k)}: ${JSON.stringify(value[k])}`).join(',\n')}\n}\n`);

async function main(only) {
    mkdirSync(OUT, { recursive: true });
    mkdirSync(CACHE, { recursive: true });
    const { tickers } = readJson(root('data/us-tickers.json'));
    // Share classes of one company (GOOGL and GOOG) share a file.
    const companies = new Map();
    for (const t of tickers) {
        const c = companies.get(t.cik) ?? { cik: t.cik, name: t.name, symbols: [] };
        c.symbols.push(t.symbol);
        companies.set(t.cik, c);
    }
    for (const [listing, [name, domain]] of Object.entries(ABROAD)) {
        const [exchange, ticker] = listing.split(':');
        const symbols = APP_SUFFIXES[exchange].map((suffix) => `${ticker}.${suffix}`).filter((s) => !SAME_AS[s]);
        if (symbols.length) companies.set(listing, { cik: listing, name, symbols, site: `https://www.${domain}/`.replace('www.group.', 'group.').replace('www.sa.', 'sa.') });
    }
    for (const symbol of Object.keys(MARKS).filter((k) => k.startsWith('BINANCE:'))) companies.set(symbol, { cik: symbol, name: symbol, symbols: [symbol] });
    let todo = [...companies.values()];
    if (only.length) todo = todo.filter((c) => c.symbols.some((s) => only.includes(s)));

    const manifest = only.length ? readJson(MANIFEST) : {};
    const sources = only.length ? readJson(SOURCES) : {};
    const save = (c, logo) => {
        const main = (c.symbols.find((s) => MARKS[s]) ?? c.symbols[0]).replace(/^BINANCE:(\w+)USDT$/, 'COIN-$1');
        const file = `${main}.${logo.ext}`;
        writeFileSync(`${OUT}/${file}`, logo.data);
        for (const s of c.symbols) {
            manifest[s] = { file, plate: logo.plate };
            sources[s] = logo.source;
        }
    };
    for (const c of todo) for (const s of c.symbols) { delete manifest[s]; delete sources[s]; }

    const rest = [];
    for (const c of todo) {
        const mark = c.symbols.map((s) => MARKS[s]).find(Boolean);
        if (!mark) { rest.push(c); continue; }
        const res = await get(mark.url);
        if (!res.ok) throw new Error(`${mark.url} returned ${res.status}`);
        save(c, { ...(await vector(res.body.toString(), mark.tile ? '#fff' : mark.color, mark.tile)), source: mark.url });
    }

    if (rest.length) {
        const library = await libraries();
        const items = await wikidataItems(rest);
        const claims = await wikidataClaims([...new Set(items.values())]);
        console.log(`${items.size} of ${rest.length} companies matched in Wikidata`);
        const queue = [...rest];
        let done = 0;
        await Promise.all(Array.from({ length: 4 }, async () => {
            for (let c = queue.shift(); c; c = queue.shift()) {
                try {
                    const logo = await findLogo(c, library, claims.get(items.get(c.cik)));
                    if (logo) save(c, logo);
                } catch (error) {
                    console.log(`${c.symbols[0]}: ${error.message}`);
                }
                if (++done % 50 === 0) console.log(`${done} done`);
            }
        }));
    }

    for (const [symbol, as] of Object.entries(SAME_AS)) {
        if (manifest[as]) [manifest[symbol], sources[symbol]] = [manifest[as], sources[as]];
    }
    writeSorted(MANIFEST, manifest);
    writeSorted(SOURCES, sources);
    // Files of rejected or vanished companies are not left behind.
    const used = new Set(Object.values(manifest).map((e) => e.file));
    for (const file of readdirSync(OUT)) if (!used.has(file)) rmSync(`${OUT}/${file}`);
    const bytes = [...used].reduce((sum, file) => sum + statSync(`${OUT}/${file}`).size, 0);
    const abroad = [...companies.values()].filter((c) => c.site);
    const coins = [...companies.keys()].filter((k) => k.startsWith('BINANCE:'));
    const us = tickers.filter((t) => manifest[t.symbol]).length;
    console.log(`US ${us} of ${tickers.length}; other markets ${abroad.filter((c) => manifest[c.symbols[0]]).length + Object.keys(SAME_AS).filter((s) => manifest[s]).length} of ${Object.keys(ABROAD).length} companies; coins ${coins.filter((k) => manifest[k]).length} of ${coins.length}; ${Math.round(bytes / 1024)} KB`);
    console.log(`missing: ${tickers.filter((t) => !manifest[t.symbol]).map((t) => t.symbol).join(' ')}`);
    console.log(`missing abroad: ${abroad.filter((c) => !manifest[c.symbols[0]]).map((c) => c.symbols[0]).join(' ')}`);
}

await main(process.argv.slice(2));
