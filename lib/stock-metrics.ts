// The ratios on the stock page, worked out from Finnhub's yearly figures and the price on screen.
// Finnhub's own dividend yield lags by months (Apple: 0.51% when $1.08 on $337.76 is 0.32%), and for foreign companies
// its per-share figures are in the reporting currency, per home-market share. So those give no yield or EPS here, only a P/E.

export type FinnhubMetric = {
    dividendIndicatedAnnual?: number | null;
    epsTTM?: number | null;
    peTTM?: number | null;
};

const positive = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n) && n > 0;

export function stockRatios(metric: FinnhubMetric | undefined, price: number | undefined, reportingCurrency: string | undefined) {
    const { dividendIndicatedAnnual: dividend, epsTTM: eps, peTTM: pe } = metric ?? {};
    const inDollars = reportingCurrency === 'USD' && positive(price);
    // Berkshire B comes with class A's EPS: a P/E far from Finnhub's own says the two aren't for the same share
    const sameShare = positive(eps) && positive(pe) && positive(price) ? Math.abs(price / eps / pe - 1) < 0.5 : true;
    const epsShown = inDollars && typeof eps === 'number' && Number.isFinite(eps) && sameShare ? eps : null;
    return {
        dividendYield: inDollars && positive(dividend) ? (dividend / price) * 100 : null,
        eps: epsShown,
        pe: positive(epsShown) && positive(price) ? price / epsShown : positive(pe) ? pe : null,
    };
}
