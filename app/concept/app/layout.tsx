import type { Metadata } from "next";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import HtmlLang from "@/components/HtmlLang";
import FusionRoot from "@/components/concept/fusion-kit/FusionRoot";
import Footer from "@/components/concept/fusion-kit/Footer";
import Frame from "@/components/concept/redesign-app/Frame";
import { getSession } from "@/lib/better-auth/auth";
import { searchStocks } from "@/lib/actions/finnhub.actions";
import { getUserWatchlist } from "@/lib/actions/watchlist.actions";
import "@/components/concept/redesign-app/app.css";

// A design concept of the signed-in app (app/(root)) in the fusion system. /concept/* is public, so this
// layout does the sign-in check the real (root) layout does, then loads the same shell data.
export const metadata: Metadata = {
  title: "OpenStock · App concept",
  robots: { index: false, follow: false },
};

export default async function AppConceptLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  if (!session?.user) redirect("/sign-in");

  const [initialStocks, watchlist, locale] = await Promise.all([searchStocks(), getUserWatchlist(), getLocale()]);

  return (
    <NextIntlClientProvider>
      <HtmlLang locale={locale} />
      <FusionRoot>
        <Frame
          user={{ name: session.user.name, email: session.user.email }}
          watchlist={watchlist.map(({ symbol, company }: { symbol: string; company: string }) => ({ symbol, company }))}
          initialStocks={initialStocks}
        >
          {children}
        </Frame>
        <Footer />
      </FusionRoot>
    </NextIntlClientProvider>
  );
}
