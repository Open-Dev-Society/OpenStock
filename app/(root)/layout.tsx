import { getSession } from "@/lib/better-auth/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";
import HtmlLang from "@/components/HtmlLang";
import AppShell from "@/components/shell/AppShell";
import { SignedInNote } from "@/components/site/signed-in";
import DonatePopup from "@/components/DonatePopup";
import { NEXT_HEADER, withNext } from "@/lib/next-path";
import { searchStocks } from "@/lib/actions/finnhub.actions";
import { LATEST_RELEASE } from "@/lib/changelog";
import { getUserWatchlist } from "@/lib/actions/watchlist.actions";

const Layout = async ({ children }: { children: React.ReactNode }) => {
    const session = await getSession();

    if (!session?.user) redirect(withNext('/sign-in', (await headers()).get(NEXT_HEADER)));

    const user = {
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
    }

    const [initialStocks, watchlist, locale] = await Promise.all([
        searchStocks(),
        getUserWatchlist(),
        getLocale(),
    ]);

    const { date, title, summary, highlights } = LATEST_RELEASE;
    return (
        <NextIntlClientProvider>
            <HtmlLang locale={locale} />
            <AppShell
                user={user}
                watchlist={watchlist.map(({ symbol, company }: { symbol: string; company: string }) => ({ symbol, company }))}
                initialStocks={initialStocks}
                release={{ date, title, summary, highlights }}
            >
                {children}
            </AppShell>
            <DonatePopup />
            <SignedInNote on />
        </NextIntlClientProvider>
    )
}
export default Layout
