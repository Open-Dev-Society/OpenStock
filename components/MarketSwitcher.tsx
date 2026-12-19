'use client';

import Link from "next/link";
import { useTranslations } from "next-intl";
import { MARKETS, MARKET_COOKIE, type MarketId } from "@/lib/markets";
import { cn } from "@/lib/utils";

// Market chips for the dashboard. The choice is remembered in a cookie so the server renders it next time.
export default function MarketSwitcher({ active, openIds }: { active: MarketId; openIds: MarketId[] }) {
    const t = useTranslations('MarketSwitcher');
    const tm = useTranslations('Markets');
    const remember = (id: MarketId) => {
        document.cookie = `${MARKET_COOKIE}=${id}; path=/; max-age=31536000; samesite=lax`;
    };

    return (
        <nav aria-label={t('label')} className="flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none]">
            {MARKETS.map((m) => {
                const selected = m.id === active;
                const open = openIds.includes(m.id);
                return (
                    <Link
                        key={m.id}
                        href={`/dashboard?market=${m.id}`}
                        onClick={() => remember(m.id)}
                        aria-current={selected ? 'page' : undefined}
                        className={cn('chip', selected && 'is-active')}
                    >
                        <span className={cn('size-1.5 rounded-[1px]', open ? 'bg-up' : 'bg-line-strong')} title={open ? t('openNow') : t('closedNow')} />
                        {tm(`names.${m.id}`)}
                    </Link>
                );
            })}
        </nav>
    );
}
