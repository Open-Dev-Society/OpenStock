'use client';

import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import Sidebar from "@/components/app-shell/Sidebar";
import TopBar from "@/components/app-shell/TopBar";
import SearchCommand from "@/components/SearchCommand";
import UpdateBanner from "@/components/UpdateBanner";
import { cn } from "@/lib/utils";
import "./app.css";

type AppShellProps = {
    user: User;
    watchlist: { symbol: string; company: string }[];
    initialStocks: StockWithWatchlistStatus[];
    children: React.ReactNode;
};

// The logged-in frame: a black sidebar behind a hairline, a top bar of page tabs, and the page.
// .os-app switches the app tokens to the public site's black + emerald (see app.css).
const AppShell = ({ user, watchlist, initialStocks, children }: AppShellProps) => {
    const t = useTranslations('UpdateBanner');
    const pathname = usePathname();
    const [navOpen, setNavOpen] = useState(false);
    const workRef = useRef<HTMLElement>(null);

    // The page area is the scroll container, so reset it on navigation
    useEffect(() => {
        setNavOpen(false);
        workRef.current?.scrollTo({ top: 0 });
    }, [pathname]);

    return (
        <div className="os-app as-shell">
            {/* Below 1024px the sidebar is a drawer from the reading side: the right in Arabic */}
            <div className={cn('as-drawer', navOpen && 'is-open')}>
                <Sidebar user={user} watchlist={watchlist} onClose={() => setNavOpen(false)} />
            </div>
            {navOpen && <div className="as-scrim lg:hidden" onClick={() => setNavOpen(false)} aria-hidden />}

            <div className="as-main">
                <TopBar onMenu={() => setNavOpen(true)} />
                <main ref={workRef} className="as-work">
                    <div className="as-work-inner">
                        <UpdateBanner labels={{ new: t('new'), seeWhatsNew: t('seeWhatsNew'), fullChangelog: t('fullChangelog') }} />
                        {children}
                    </div>
                </main>
            </div>

            <SearchCommand initialStocks={initialStocks} />
        </div>
    );
};

export default AppShell;
