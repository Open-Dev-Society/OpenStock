export const MAX = 50; // the same as a signed-in watchlist
export type Starred = { readonly symbol: string; readonly name: string };

/** What the browser kept, with anything that isn't a company dropped: visitors and old versions can write this too. */
export const parseList = (kept: string | null): ReadonlyArray<Starred> => {
  try {
    const value: unknown = JSON.parse(kept ?? "[]");
    if (!Array.isArray(value)) return [];
    const seen = new Set<string>();
    return value
      .filter((each): each is Starred => typeof each?.symbol === "string" && /^[A-Z0-9&.-]{1,19}$/.test(each.symbol) && typeof each.name === "string" && each.name !== "")
      .filter(({ symbol }) => !seen.has(symbol) && seen.add(symbol))
      .slice(0, MAX)
      .map(({ symbol, name }) => ({ symbol, name: name.slice(0, 80) }));
  } catch {
    return [];
  }
};
