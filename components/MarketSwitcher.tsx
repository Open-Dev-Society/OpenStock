'use client';

import Link from "next/link";
import { useTranslations } from "next-intl";
import { MARKETS, MARKET_COOKIE, type MarketId } from "@/lib/markets";
import type { MarketStatus } from "@/lib/market-session";
import { cn } from "@/lib/utils";

// Market chips for the dashboard. The choice is remembered in a cookie so the server renders it next time.
export default function MarketSwitcher({ active, statuses }: { active: MarketId; statuses: Record<MarketId, MarketStatus> }) {
    const t = useTranslations('MarketSwitcher');
    const tm = useTranslations('Markets');
    const remember = (id: MarketId) => {
        document.cookie = `${MARKET_COOKIE}=${id}; path=/; max-age=31536000; samesite=lax`;
    };

    return (
        <nav aria-label={t('label')} className="flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none]">
            {MARKETS.map((m) => {
                const selected = m.id === active;
                const status = statuses[m.id];
                return (
                    <Link
                        key={m.id}
                        href={`/dashboard?market=${m.id}`}
                        onClick={() => remember(m.id)}
                        aria-current={selected ? 'page' : undefined}
                        className={cn('chip', selected && 'is-active')}
                    >
                        <span className={cn('size-1.5 rounded-[1px]', status === 'open' ? 'bg-up' : 'bg-line-strong')} title={t(status)} />
                        {tm(`names.${m.id}`)}
                    </Link>
                );
            })}
        </nav>
    );
}
