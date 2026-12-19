// Builds public/logos and data/company-logos.json, so logos are served from our own domain.
//
//   node scripts/company-logos.mjs              every ticker in data/us-tickers.json
//   node scripts/company-logos.mjs KO AAPL      only these, merged into the manifest
//
// The twelve in MARKS are vector marks. Every other company is matched in Wikidata (SEC CIK, else
// exchange and ticker), and the icon its own website publishes is re-encoded to a 128px WebP.
// No keys and no logo services. A site that refuses is skipped. Downloads are cached in
// node_modules/.cache/company-logos, so a rerun does not ask the sites again.
// After a run, look at the logos; put a wrong one in REJECT.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const OUT = root('public/logos');
const MANIFEST = root('data/company-logos.json');
const CACHE = root('node_modules/.cache/company-logos');
const UA = 'logo-fetcher/1.0';
const MAX_BYTES = 30 * 1024;

const simple = (slug, color) => ({ url: `https://cdn.jsdelivr.net/npm/simple-icons@15/icons/${slug}.svg`, color }); // CC0
const svgl = (slug) => ({ url: `https://svgl.app/library/${slug}.svg` });
const commons = (name) => ({ url: `https://commons.wikimedia.org/wiki/Special:FilePath/${name}` });

const MARKS = {
    AAPL: simple('apple', '#000000'),
    AMZN: commons('Amazon_icon.svg'),
    DIS: commons('Disney_wordmark.svg'),
    GOOGL: svgl('google'),
    INTC: simple('intel', '#0071C5'),
    KO: simple('cocacola', '#F40009'),
    META: svgl('meta'),
    MSFT: svgl('microsoft'),
    NFLX: simple('netflix', '#E50914'),
    NVDA: simple('nvidia', '#76B900'),
    TSLA: simple('tesla', '#CC0000'),
    WMT: commons('Walmart_spark_(2025).svg'),
};

// Looked at and not certainly the company's own mark: these use the initial instead.
const REJECT = new Set([
    'COO', 'ROL', 'XYZ', // the icon could not be told to be the company's mark
    'DOC', // an exchange listing badge
    'DPZ', // the site redirects to a franchisee
    'QCOM', // the React framework's default icon
    'INTU', // a generic information icon
    'IEX', 'LHX', 'USB', // blurry
]);

// ---------- network ----------

async function get(url) {
    const key = `${CACHE}/${createHash('sha1').update(url).digest('hex')}`;
    if (existsSync(`${key}.json`)) {
        const meta = JSON.parse(readFileSync(`${key}.json`, 'utf8'));
        return meta.ok ? { ...meta, body: readFileSync(key) } : meta;
    }
    let meta = { ok: false, url, status: 0 };
    let body;
    try {
        const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: '*/*' }, signal: AbortSignal.timeout(15000) });
        meta = { ok: res.ok, url: res.url, status: res.status };
        if (res.ok) {
            body = Buffer.from(await res.arrayBuffer());
            if (body.length > 5_000_000) meta.ok = false;
        }
    } catch {
        meta.ok = false;
    }
    if (meta.ok) writeFileSync(key, body);
    writeFileSync(`${key}.json`, JSON.stringify(meta));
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

// Best website per company: the item with the most sitelinks, then an https .com with a short path.
function pickSite(rows) {
    const score = (r) => Number(r.links) * 100 + (r.site.startsWith('https:') ? 20 : 0)
        + (new URL(r.site).hostname.endsWith('.com') ? 30 : 0) - r.site.length / 10;
    return rows.sort((a, b) => score(b) - score(a) || a.site.localeCompare(b.site))[0]?.site;
}

const firstWord = (name) => name.toLowerCase().replace(/^the\s+/, '').split(/[\s,.'’&-]+/)[0];

async function websites(companies) {
    const byCik = await sparql(`SELECT ?cik ?site ?links WHERE {
        VALUES ?cik { ${companies.map((c) => `"${c.cik.padStart(10, '0')}"`).join(' ')} }
        ?item wdt:P5531 ?cik; wdt:P856 ?site; wikibase:sitelinks ?links. }`);
    const sites = new Map();
    for (const c of companies) {
        const site = pickSite(byCik.filter((r) => r.cik === c.cik.padStart(10, '0')));
        if (site) sites.set(c.cik, site);
    }
    const rest = companies.filter((c) => !sites.has(c.cik));
    if (rest.length) {
        // NYSE and Nasdaq listings that have not ended. The name must agree too: tickers get reused.
        const byTicker = await sparql(`SELECT ?ticker ?site ?links ?label WHERE {
            VALUES ?ticker { ${rest.flatMap((c) => c.symbols.map((s) => `"${s}"`)).join(' ')} }
            VALUES ?exchange { wd:Q13677 wd:Q82059 }
            ?item p:P414 ?listing. ?listing ps:P414 ?exchange; pq:P249 ?ticker.
            FILTER NOT EXISTS { ?listing pq:P582 ?ended }
            ?item wdt:P856 ?site; wikibase:sitelinks ?links; rdfs:label ?label. FILTER(LANG(?label) = "en") }`);
        for (const c of rest) {
            const site = pickSite(byTicker.filter((r) => c.symbols.includes(r.ticker) && firstWord(r.label) === firstWord(c.name)));
            if (site) sites.set(c.cik, site);
        }
    }
    return sites;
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

// favicon.ico: take the largest entry, only if it is stored as PNG.
function pngFromIco(buf) {
    if (buf.length < 6 || buf.readUInt32LE(0) !== 0x00010000) return buf;
    let best;
    for (let i = 0; i < buf.readUInt16LE(4) && 22 + i * 16 <= buf.length; i++) {
        const e = 6 + i * 16;
        const entry = { w: buf[e] || 256, size: buf.readUInt32LE(e + 8), at: buf.readUInt32LE(e + 12) };
        if (!best || entry.w > best.w) best = entry;
    }
    return best ? buf.subarray(best.at, best.at + best.size) : buf;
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
async function vector(source, color) {
    const clean = sanitizeSvg(source);
    const [, head, body] = clean.match(/^<svg([^>]*)>([\s\S]*)<\/svg>$/) ?? [];
    const viewBox = head?.match(/viewBox="([^"]*)"/i)?.[1];
    if (!viewBox) throw new Error('SVG without a viewBox');
    const paint = color ? ` fill="${color}"` : head.match(/\sfill="[^"]*"/)?.[0] ?? '';
    const wrap = (pad) => `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="128" height="128" viewBox="0 0 128 128"><svg x="${pad}" y="${pad}" width="${128 - pad * 2}" height="${128 - pad * 2}" viewBox="${viewBox}"${paint}>${body}</svg></svg>`;
    const { plate } = await inspect(Buffer.from(wrap(10)));
    return { ext: 'svg', data: Buffer.from(wrap(plate === 'light' ? 16 : 10)), plate };
}

// A downloaded icon, decoded and written again as WebP. Null when too small or blank.
async function raster(buf) {
    const isSvg = /<svg[\s>]/i.test(buf.subarray(0, 2000).toString());
    // Rendering to pixels is what makes an SVG safe: librsvg runs no script and loads nothing from a buffer.
    const input = isSvg ? buf : pngFromIco(buf);
    const { width, height } = await sharp(input).metadata();
    if (!isSvg && Math.min(width, height) < 64) return null;
    if (Math.max(width, height) > Math.min(width, height) * 4) return null;
    const density = isSvg ? Math.min(2400, Math.max(72, (72 * 256) / Math.max(width, height))) : 72;
    let mark = await sharp(input, { density, limitInputPixels: 4096 * 4096 }).ensureAlpha().png().toBuffer();
    const corners = async (png) => {
        const { data, info } = await sharp(png).raw().toBuffer({ resolveWithObject: true });
        return [0, info.width - 1, (info.height - 1) * info.width, info.height * info.width - 1].map((p) => data.subarray(p * 4, p * 4 + 4));
    };
    const tile = (await corners(mark)).every((c) => c[3] > 250);
    let image;
    let plate = 'dark';
    if (tile) {
        const [r, g, b] = (await corners(mark))[0];
        image = sharp(mark).resize(128, 128, { fit: 'contain', background: { r, g, b, alpha: 1 } });
    } else {
        mark = await sharp(mark).trim({ background: '#0000', threshold: 8 }).png().toBuffer();
        ({ plate } = await inspect(mark));
        const size = plate === 'light' ? 96 : 108;
        const pad = (128 - size) / 2;
        mark = await sharp(mark).resize(size, size, { fit: 'contain', background: '#0000' }).png().toBuffer();
        image = sharp(mark).extend({ top: pad, bottom: pad, left: pad, right: pad, background: '#0000' });
    }
    const png = await image.png().toBuffer();
    // Blank: nothing visible, or one flat colour.
    const stats = await sharp(png).stats();
    if ((await inspect(png)).seen < 200 || (tile && stats.channels.slice(0, 3).every((c) => c.stdev < 2))) return null;
    for (const quality of [92, 80, 60]) {
        const data = await sharp(png).webp({ quality, alphaQuality: 100 }).toBuffer();
        if (data.length <= MAX_BYTES) return { ext: 'webp', data, plate };
    }
    return null;
}

async function siteIcon(site) {
    const page = await get(site);
    if (!page.ok) return null; // refused or down: leave it, use the initial
    const html = page.body.toString();
    const declared = [...iconLinks(html, page.url), ...(await manifestIcons(html, page.url))];
    const urls = new Set([...declared, new URL('/apple-touch-icon.png', page.url).href, new URL('/favicon.ico', page.url).href]);
    for (const url of [...urls].slice(0, 10)) {
        const res = await get(url);
        if (!res.ok) continue;
        try {
            const logo = await raster(res.body);
            if (logo) return { ...logo, source: url };
        } catch {
            // Not an image we can decode.
        }
    }
    return null;
}

// ---------- run ----------

async function main(only) {
    mkdirSync(OUT, { recursive: true });
    mkdirSync(CACHE, { recursive: true });
    const { tickers } = JSON.parse(readFileSync(root('data/us-tickers.json'), 'utf8'));
    // Share classes of one company (GOOGL and GOOG) share a file.
    const companies = new Map();
    for (const t of tickers) {
        const c = companies.get(t.cik) ?? { cik: t.cik, name: t.name, symbols: [] };
        c.symbols.push(t.symbol);
        companies.set(t.cik, c);
    }
    let todo = [...companies.values()];
    if (only.length) todo = todo.filter((c) => c.symbols.some((s) => only.includes(s)));

    const manifest = only.length && existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, 'utf8')) : {};
    const save = (c, logo) => {
        const main = c.symbols.find((s) => MARKS[s]) ?? c.symbols[0];
        const file = `${main}.${logo.ext}`;
        writeFileSync(`${OUT}/${file}`, logo.data);
        for (const s of c.symbols) manifest[s] = { file, source: logo.source, plate: logo.plate };
    };
    for (const c of todo) for (const s of c.symbols) delete manifest[s];

    const rest = [];
    for (const c of todo) {
        const mark = c.symbols.map((s) => MARKS[s]).find(Boolean);
        if (!mark) { if (!c.symbols.some((s) => REJECT.has(s))) rest.push(c); continue; }
        const res = await get(mark.url);
        if (!res.ok) throw new Error(`${mark.url} returned ${res.status}`);
        save(c, { ...(await vector(res.body.toString(), mark.color)), source: mark.url });
    }

    if (rest.length) {
        const sites = await websites(rest);
        console.log(`${sites.size} of ${rest.length} companies have a website in Wikidata`);
        const queue = rest.filter((c) => sites.has(c.cik));
        let done = 0;
        await Promise.all(Array.from({ length: 4 }, async () => {
            for (let c = queue.shift(); c; c = queue.shift()) {
                try {
                    const logo = await siteIcon(sites.get(c.cik));
                    if (logo) save(c, logo);
                } catch (error) {
                    console.log(`${c.symbols[0]}: ${error.message}`);
                }
                if (++done % 50 === 0) console.log(`${done} done`);
            }
        }));
    }

    const sorted = Object.fromEntries(Object.keys(manifest).sort().map((k) => [k, manifest[k]]));
    writeFileSync(MANIFEST, `${JSON.stringify(sorted, null, 1)}\n`);
    // Files of rejected or vanished companies are not left behind.
    const used = new Set(Object.values(sorted).map((e) => e.file));
    for (const file of readdirSync(OUT)) if (!used.has(file)) rmSync(`${OUT}/${file}`);
    console.log(`${Object.keys(sorted).length} of ${tickers.length} tickers have a logo`);
}

await main(process.argv.slice(2));
