/** A count as the site shows it, rounded down so it never claims more: 22,557 is "22.5k". */
export const formatCount = (count: number) => (count < 1000 ? String(count) : `${Math.floor(count / 100) / 10}k`);
