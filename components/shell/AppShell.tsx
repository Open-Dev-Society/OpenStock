'use client';

import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import Sidebar from "@/components/shell/Sidebar";
import TabBar from "@/components/shell/TabBar";
import AppFooter from "@/components/shell/AppFooter";
import SearchCommand from "@/components/SearchCommand";
import { cn } from "@/lib/utils";
import UpdateBanner, { type BannerRelease } from "@/components/UpdateBanner";
import "./app-depth.css";

type AppShellProps = {
    user: User;
    watchlist: { symbol: string; company: string }[];
    initialStocks: StockWithWatchlistStatus[];
    release: BannerRelease;
    children: React.ReactNode;
};

const AppShell = ({ user, watchlist, initialStocks, release, children }: AppShellProps) => {
    const t = useTranslations('UpdateBanner');
    const pathname = usePathname();
    const [navOpen, setNavOpen] = useState(false);
    const workspaceRef = useRef<HTMLElement>(null);

    // The workspace is the scroll container, so reset it on navigation
    useEffect(() => {
        setNavOpen(false);
        workspaceRef.current?.scrollTo({ top: 0 });
    }, [pathname]);

    return (
        <div className="shell">
            <div
                className={cn(
                    // The drawer slides in from the reading side: the right in Arabic
                    'min-h-0 max-lg:fixed max-lg:inset-y-0 max-lg:left-0 max-lg:rtl:left-auto max-lg:rtl:right-0 max-lg:z-50 max-lg:w-[272px] max-lg:transition-transform max-lg:duration-200',
                    navOpen ? 'max-lg:translate-x-0' : 'max-lg:-translate-x-full max-lg:rtl:translate-x-full',
                )}
            >
                <Sidebar user={user} watchlist={watchlist} />
            </div>
            {navOpen && (
                <div className="fixed inset-0 z-40 bg-page/60 backdrop-blur-[2px] lg:hidden" onClick={() => setNavOpen(false)} />
            )}

            <div className="shell-container">
                <div className="app">
                    <TabBar onMenu={() => setNavOpen(true)} />
                    <main ref={workspaceRef} className={cn('workspace', pathname === '/dashboard' && 'is-first-tab')}>
                        <div className="workspace-inner">
                            <UpdateBanner release={release} labels={{ new: t('new'), seeWhatsNew: t('seeWhatsNew'), fullChangelog: t('fullChangelog') }} />
                            {children}
                            <AppFooter className="lg:hidden" />
                        </div>
                    </main>
                    <AppFooter className="max-lg:hidden" />
                </div>
            </div>

            <SearchCommand initialStocks={initialStocks} />
        </div>
    );
};

export default AppShell;
