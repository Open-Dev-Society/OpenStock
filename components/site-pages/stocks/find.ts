// Matching for the company search on /s. The text of every row is written once on the server and compared in the browser.

const plain = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f'’]/g, "")
    .replace(/[^a-z0-9&]+/g, " ")
    .trim();

// Names people type that the companies no longer use
const ALSO: Record<string, string> = { GOOG: "google", GOOGL: "google", META: "facebook", XYZ: "square" };

/** What a company is found by: " aapl | apple inc / technology hardware storage & peripherals " */
export const searchText = ({ symbol, name, subIndustry }: { symbol: string; name: string; subIndustry: string }) =>
  ` ${plain(symbol)} | ${plain(`${name} ${ALSO[symbol] ?? ""}`)} / ${plain(subIndustry)} `;

/** How well a row answers the query, 0 best, -1 not at all. One or two letters only match where a word starts. */
export function rank(text: string, query: string): number {
  const wanted = plain(query);
  if (wanted === "") return 0;
  if (text.startsWith(` ${wanted} |`)) return 0;
  if (text.startsWith(` ${wanted}`)) return 1;
  // Of two names that start the same, the shorter: "coca cola" is KO before Coca-Cola Europacific Partners
  if (text.includes(`| ${wanted}`)) return 2 + (text.indexOf(" /") - text.indexOf("|")) / 1000;
  return text.includes(wanted.length < 3 ? ` ${wanted}` : wanted) ? 3 : -1;
}
