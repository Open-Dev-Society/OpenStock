import type { SponsorTierId } from "@/lib/sponsors";

/** The offer card's words: messages/*.json, under DonatePopup. */
export type OfferKey = "sponsored" | "close" | "off" | "withCode" | "copy" | "copied" | "copyCode" | "copyAndVisit" | "visit" | "sponsorLine" | "becomeSponsor" | SponsorTierId;
export type OfferText = (key: OfferKey, values?: Record<string, string>) => string;

// English for the public site, which renders outside NextIntlClientProvider. __tests__/sponsor-offer.test.ts keeps it
// the same as messages/en.json.
export const ENGLISH_OFFER: Record<OfferKey, string> = {
  sponsored: "Sponsored",
  partner: "Partner",
  company: "Company",
  supporter: "Supporter",
  backer: "Backer",
  close: "Close",
  off: "{percent}% off",
  withCode: "with code {code}.",
  copy: "Copy",
  copied: "Copied",
  copyCode: "Copy code {code}",
  copyAndVisit: "Copy code and visit {name}",
  visit: "Visit {name}",
  sponsorLine: "Sponsors keep OpenStock free.",
  becomeSponsor: "Become a sponsor",
};
export const englishOffer: OfferText = (key, values = {}) => ENGLISH_OFFER[key].replace(/\{(\w+)\}/g, (_, name) => values[name] ?? "");
