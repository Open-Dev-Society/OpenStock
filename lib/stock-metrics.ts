// The ratios on the stock page, worked out from Finnhub's yearly figures and the price on screen.
// Finnhub's own dividend yield lags by months (Apple: 0.51% when $1.08 on $337.76 is 0.32%). For companies from outside
// the US its per-share figures can be per home-market share, in pence or yuan, even when the company reports in dollars
// (AstraZeneca's dividend comes as 239). A wrong figure is worse than none: those show a dash.
// Compared with TradingView's figures for 60 companies on 2026-12-20.

export type FinnhubMetric = {
    dividendIndicatedAnnual?: number | null;
    epsTTM?: number | null;
    peTTM?: number | null;
};

type Company = { country?: string; currency?: string }; // currency: the one it reports in

const positive = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n) && n > 0;
const MAX_YIELD = 25;

export function stockRatios(metric: FinnhubMetric | undefined, price: number | undefined, { country, currency }: Company) {
    const { dividendIndicatedAnnual: dividend, epsTTM: eps, peTTM: pe } = metric ?? {};
    const nothing = { dividendYield: null, eps: null, pe: null };
    if (currency !== 'USD' || !positive(price)) return nothing;

    // Is the EPS for the share this price is for? Then price / EPS is near Finnhub's own P/E. Berkshire B comes with
    // class A's EPS, BHP with the Sydney share's. US companies get more room: their P/E may be from before a big move.
    const american = country === 'US';
    const gap = positive(eps) && positive(pe) ? Math.abs(price / eps / pe - 1) : null;
    const sameShare = gap === null ? american : gap < (american ? 0.5 : 0.15);

    const epsShown = sameShare && typeof eps === 'number' && Number.isFinite(eps) ? eps : null;
    const dividendYield = american && sameShare && positive(dividend) ? (dividend / price) * 100 : null;
    return {
        dividendYield: dividendYield !== null && dividendYield < MAX_YIELD ? dividendYield : null,
        eps: epsShown,
        pe: positive(epsShown) ? price / epsShown : american && positive(pe) ? pe : null,
    };
}

type Capitalised = { country?: string; marketCapitalization?: number; shareOutstanding?: number }; // both in millions

/**
 * The market cap in dollars (millions, as Finnhub sends it), or undefined when it isn't in dollars. For foreign companies
 * Finnhub counts it in the home market's currency and doesn't say so (BHP's $188B came as 286B, in Australian dollars).
 * It is in dollars when each share comes out at the US price.
 */
export function dollarMarketCap(company: Capitalised | null | undefined, price: number | undefined): number | undefined {
    const { country, marketCapitalization: cap, shareOutstanding: shares } = company ?? {};
    if (!positive(cap)) return undefined;
    if (country === 'US') return cap;
    return positive(shares) && positive(price) && Math.abs(cap / shares / price - 1) < 0.06 ? cap : undefined;
}
