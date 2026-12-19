import React from "react";
import { redirect } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import HtmlLang from "@/components/HtmlLang";
import { localeDir } from "@/i18n/config";
import { getSession } from "@/lib/better-auth/auth";
import { getRepoStats } from "@/lib/github";
import SiteRoot from "@/components/site/SiteRoot";
import { ReleaseRow } from "@/components/site/ReleaseRow";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import SiteRails from "@/components/site/SiteRails";
import { SignedInNote } from "@/components/site/signed-in";
import { SocialProviders } from "@/components/site-pages/auth/fields";

// The auth pages in the public-site kit (components/site, scoped to SiteRoot's wrapper), with the marketing
// layout's header, partner rails and footer. A signed-in visitor goes straight to the dashboard.
const Layout = async ({ children }: { children: React.ReactNode }) => {
    const session = await getSession();
    if (session?.user) redirect('/dashboard');

    const [locale, repo, t] = await Promise.all([getLocale(), getRepoStats(), getTranslations('UpdateBanner')]);

    // Same condition that enables the providers in lib/better-auth/auth.ts
    const socialProviders = [
        ...(process.env.GOOGLE_CLIENT_ID ? ['google' as const] : []),
        ...(process.env.GITHUB_CLIENT_ID ? ['github' as const] : []),
    ];

    return (
        <NextIntlClientProvider>
            <HtmlLang locale={locale} />
            <SignedInNote on={false} />
            <SiteRoot>
                <ReleaseRow labels={{ new: t('new'), seeWhatsNew: t('seeWhatsNew') }} />
                <SiteHeader stars={repo?.stars} />
                <SiteRails />
                {/* HtmlLang turns <html> around once it runs; this has it right from the first paint */}
                <main lang={locale} dir={localeDir(locale)}>
                    <SocialProviders enabled={socialProviders}>{children}</SocialProviders>
                </main>
                <SiteFooter />
            </SiteRoot>
        </NextIntlClientProvider>
    );
};
export default Layout;
