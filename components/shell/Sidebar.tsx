'use client';

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowUpRight, BookOpen, Code2, Heart, Info, LayoutDashboard, LifeBuoy, LogOut, Search, Star } from "lucide-react";
import { openSearch } from "@/components/SearchCommand";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { signOut } from "@/lib/actions/auth.actions";
import { cn } from "@/lib/utils";
import { sidebarSponsors } from "@/lib/sponsors";
import SponsorLink from "@/components/sponsors/SponsorLink";
import { OpenSlotTile, openSlots as openSlotsOf } from "@/components/site/sponsor-bits";

type SidebarProps = {
    user: User;
    watchlist: { symbol: string; company: string }[];
};

const RESOURCES = [
    { href: '/help', label: 'help', icon: LifeBuoy },
    { href: '/api-docs', label: 'apiDocs', icon: Code2 },
    { href: '/about', label: 'about', icon: Info },
    { href: '/terms', label: 'terms', icon: BookOpen },
] as const;

const Sidebar = ({ user, watchlist }: SidebarProps) => {
    const t = useTranslations('Sidebar');
    const pathname = usePathname();
    const router = useRouter();
    const partners = sidebarSponsors();
    const openSlots = openSlotsOf('partner');

    const handleSignOut = async () => {
        await signOut();
        router.push('/sign-in');
    };

    return (
        <aside className="sidebar">
            <Link href="/dashboard" className="px-2 pb-1" aria-label={t('homeAria')}>
                <Image src="/assets/images/logo.png" alt="OpenStock" width={132} height={33} priority />
            </Link>

            <button type="button" onClick={openSearch} className="side-cta">
                <Search className="size-4" strokeWidth={2.5} />
                <span className="flex-1 text-start">{t('searchStocks')}</span>
                <kbd className="kbd bg-on-brand/12 text-on-brand/80">⌘K</kbd>
            </button>

            <nav className="flex flex-col gap-0.5">
                <Link href="/dashboard" className={cn('side-item', pathname === '/dashboard' && 'is-active')}>
                    <LayoutDashboard /> {t('overview')}
                </Link>
                <Link href="/watchlist" className={cn('side-item', pathname === '/watchlist' && 'is-active')}>
                    <Star /> <span className="flex-1">{t('watchlist')}</span>
                    <span className="num text-[11.5px] text-faint">{watchlist.length}</span>
                </Link>
            </nav>

            <div className="flex min-h-0 flex-col gap-1">
                <p className="side-label shrink-0">{t('watching')}</p>
                {watchlist.length === 0 ? (
                    <p className="px-2.5 text-[12.5px] text-faint">{t('watchingEmpty')}</p>
                ) : (
                    <ul className="scrollbar-hide-default flex min-h-0 flex-col gap-0.5 overflow-y-auto">
                        {watchlist.map(({ symbol, company }) => (
                            <li key={symbol}>
                                <Link
                                    href={`/stocks/${symbol}`}
                                    title={company}
                                    className={cn('side-item h-7 gap-2', pathname === `/stocks/${symbol}` && 'is-active')}
                                >
                                    <span dir="ltr" className="w-[84px] shrink-0 truncate rtl:text-right text-[12.5px] font-semibold tracking-[0.01em] text-foreground">{symbol.replace('BINANCE:', '')}</span>
                                    {company !== symbol && <span dir="auto" className="truncate text-[12px] text-faint">{company}</span>}
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            <div className="mt-auto flex flex-col gap-0.5">
                {RESOURCES.map(({ href, label, icon: Icon }) => (
                    <Link key={href} href={href} className={cn('side-item h-7', pathname === href && 'is-active')}>
                        <Icon /> {t(`resources.${label}`)}
                    </Link>
                ))}
                <button
                    type="button"
                    onClick={() => window.dispatchEvent(new CustomEvent('open-donate-popup'))}
                    className="side-item h-7 text-start"
                >
                    <Heart /> {t('support')}
                </button>
                <LanguageSwitcher className="h-7" />
            </div>

            <section aria-label={t('partners')} className="flex flex-col gap-1">
                <p className="side-label">{t('partners')}</p>
                {partners.map((sponsor) => (
                    <SponsorLink
                        key={sponsor.name}
                        sponsor={sponsor}
                        placement="sidebar"
                        title={sponsor.name}
                        className="group flex h-9 items-center gap-2 rounded-[9px] bg-white/[0.025] px-2.5 shadow-[inset_0_1px_0_oklch(1_0_0/0.04),inset_0_0_0_1px_oklch(1_0_0/0.06)] transition-[background-color,box-shadow] duration-150 hover:bg-white/[0.05] hover:shadow-[inset_0_1px_0_oklch(1_0_0/0.06),inset_0_0_0_1px_oklch(0.8_0.13_176/0.3)]"
                    >
                        {sponsor.logo && <img src={sponsor.logo} alt={sponsor.iconOnly ? '' : sponsor.name} className={cn('h-[18px] w-auto max-w-[128px] object-contain')} />}
                        {(!sponsor.logo || sponsor.iconOnly) && <span className="truncate text-[13px] font-semibold text-foreground">{sponsor.name}</span>}
                        <ArrowUpRight className="ms-auto size-3.5 text-faint opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" />
                    </SponsorLink>
                ))}
                {openSlots > 0 && (
                    // OpenSlotTile is the public site's; give it the site's hairline and accent in the app
                    <div className="[--accent:var(--brand)] [--hairline-strong:oklch(1_0_0/0.14)]">
                        <OpenSlotTile tier="partner" label={t('yourLogoHere')} className="h-[52px] !gap-0.5 !rounded-[9px] [&_span]:!text-[12px]" />
                    </div>
                )}
                <Link href="/sponsor#tiers" className="btn btn-primary mt-1 h-8 w-full text-[13px]" title={t('sponsorPitch')}>
                    {openSlots > 0 ? t('becomePartner') : t('sponsor')}
                </Link>
                {openSlots > 0 && (
                    <p className="text-center text-[11.5px] text-faint">{t('sponsorSlotsLeft', { count: openSlots })}</p>
                )}
            </section>

            <div className="flex items-center gap-2 border-t border-line px-1 pt-3">
                <Link href="/profile" className={cn('-m-1 flex min-w-0 flex-1 items-center gap-2.5 rounded-[10px] p-1 transition-colors hover:bg-white/5', pathname === '/profile' && 'bg-white/5')}>
                    <span className="grid size-8 flex-none place-items-center rounded-full bg-brand-soft text-[13px] font-bold text-brand-ink shadow-[inset_0_0_0_1px_oklch(0.8_0.13_176/0.3)]">
                        {user.name?.[0]?.toUpperCase() ?? '?'}
                    </span>
                    <span className="min-w-0 flex-1">
                        <span dir="auto" className="block truncate text-[13px] font-semibold text-foreground rtl:text-right">{user.name}</span>
                        <span dir="auto" className="block truncate text-[12px] text-faint rtl:text-right">{user.email}</span>
                    </span>
                </Link>
                <button type="button" onClick={handleSignOut} className="icon-btn" title={t('signOut')} aria-label={t('signOut')}>
                    <LogOut />
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
