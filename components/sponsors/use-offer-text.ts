"use client";

import { useTranslations } from "next-intl";
import type { OfferText } from "./offer-labels";

/** The offer card's words in the viewer's language, for pages inside NextIntlClientProvider. */
export function useOfferText(): OfferText {
  const t = useTranslations("DonatePopup");
  return (key, values) => t(key, values);
}
