import { readdirSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import manifest from '@/data/company-logos.json';
import sources from '@/data/company-logo-sources.json';
import { MARKETS } from '@/lib/markets';
import { US_TICKERS } from '@/lib/seo/tickers';

const logos: Record<string, { file: string; plate: string }> = manifest;
const urls: Record<string, string> = sources;
const dir = 'public/logos';

describe('company logos', () => {
    it('has the twelve on the landing page', () => {
        for (const ticker of ['KO', 'DIS', 'WMT', 'INTC', 'AAPL', 'MSFT', 'AMZN', 'NVDA', 'NFLX', 'GOOGL', 'TSLA', 'META']) {
            expect(logos[ticker], ticker).toBeDefined();
        }
    });

    it('lists only known tickers, each with a file, a source and a plate', () => {
        // The app's own symbols: lib/markets.ts lists TradingView ones.
        const suffixes: Record<string, string[]> = { BSE: ['BO', 'NS'], XETR: ['DE'], TSX: ['TO'], ASX: ['AX'], TADAWUL: ['SR'], GPW: ['WA'] };
        const abroad = MARKETS.flatMap((m) => m.groups.flatMap((g) => g.symbols)).flatMap(([symbol]) => {
            const [exchange, ticker] = symbol.split(':');
            return exchange === 'BINANCE' ? [symbol] : (suffixes[exchange] ?? []).map((s) => `${ticker}.${s}`);
        });
        const known = new Set([...US_TICKERS.map((t) => t.symbol), ...abroad]);
        const files = new Set(readdirSync(dir));
        for (const [ticker, logo] of Object.entries(logos)) {
            expect(known.has(ticker), ticker).toBe(true);
            expect(files.has(logo.file), `${ticker} ${logo.file}`).toBe(true);
            expect(urls[ticker], ticker).toMatch(/^https?:\/\//);
            expect(['light', 'dark']).toContain(logo.plate);
        }
    });

    it('keeps the whole set near 2 MB', () => {
        const total = readdirSync(dir).reduce((sum, file) => sum + statSync(`${dir}/${file}`).size, 0);
        expect(total).toBeLessThanOrEqual(2 * 1024 * 1024);
    });

    it('keeps every file listed, small and free of active content', () => {
        const used = new Set(Object.values(logos).map((l) => l.file));
        for (const file of readdirSync(dir)) {
            expect(used.has(file), file).toBe(true);
            expect(statSync(`${dir}/${file}`).size, file).toBeLessThanOrEqual(30 * 1024);
            expect(file).toMatch(/\.(svg|webp)$/);
            if (file.endsWith('.svg')) {
                const svg = readFileSync(`${dir}/${file}`, 'utf8');
                expect(svg, file).not.toMatch(/<script|<foreignObject|<style|\son\w+=|javascript:|href="(?!#)|url\((?!#)/i);
            }
        }
    });
});
