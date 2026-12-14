'use client';

// Plain <img>: small sponsor logos at fixed sizes, nothing for next/image to gain.
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowRight, BookOpen, Code2, Heart, Info, LayoutDashboard, LifeBuoy, LogOut, Search, Star, X } from "lucide-react";
import { openSearch } from "@/components/SearchCommand";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import SponsorLink from "@/components/sponsors/SponsorLink";
import { OpenSlotTile, openSlots } from "@/components/site/sponsor-bits";
import { signOut } from "@/lib/actions/auth.actions";
import { sidebarSponsors } from "@/lib/sponsors";
import { cn } from "@/lib/utils";

type SidebarProps = {
    user: User;
    watchlist: { symbol: string; company: string }[];
    onClose: () => void;
};

const RESOURCES = [
    { href: '/help', label: 'help', icon: LifeBuoy },
    { href: '/api-docs', label: 'apiDocs', icon: Code2 },
    { href: '/about', label: 'about', icon: Info },
    { href: '/terms', label: 'terms', icon: BookOpen },
] as const;

const Sidebar = ({ user, watchlist, onClose }: SidebarProps) => {
    const t = useTranslations('Sidebar');
    const pathname = usePathname();
    const router = useRouter();
    const partners = sidebarSponsors();
    const open = openSlots('partner');

    const handleSignOut = async () => {
        await signOut();
        router.push('/sign-in');
    };

    return (
        <aside className="as-side">
            <div className="flex items-center justify-between gap-2 px-1.5">
                <Link href="/dashboard" aria-label={t('homeAria')} className="py-1">
                    <Image src="/assets/images/logo.png" alt="OpenStock" width={750} height={140} priority className="h-auto w-[128px]" />
                </Link>
                <button type="button" onClick={onClose} className="icon-btn lg:hidden" aria-label={t('closeMenu')}>
                    <X />
                </button>
            </div>

            <button type="button" onClick={openSearch} className="as-search">
                <Search className="size-4" />
                <span className="flex-1 text-start">{t('searchStocks')}</span>
                <kbd className="as-kbd">⌘K</kbd>
            </button>

            <nav className="flex flex-col gap-px">
                <Link href="/dashboard" className={cn('side-item', pathname === '/dashboard' && 'is-active')}>
                    <LayoutDashboard /> {t('overview')}
                </Link>
                <Link href="/watchlist" className={cn('side-item', pathname === '/watchlist' && 'is-active')}>
                    <Star /> <span className="flex-1">{t('watchlist')}</span>
                    <span className="mono text-[12px] text-faint">{watchlist.length}</span>
                </Link>
            </nav>

            <div className="flex min-h-0 flex-col gap-1">
                <p className="side-label shrink-0">{t('watching')}</p>
                {watchlist.length === 0 ? (
                    <p className="px-2.5 text-[12.5px] text-faint">{t('watchingEmpty')}</p>
                ) : (
                    <ul className="scrollbar-hide-default flex min-h-0 flex-col gap-px overflow-y-auto">
                        {watchlist.map(({ symbol, company }) => (
                            <li key={symbol}>
                                <Link
                                    href={`/stocks/${symbol}`}
                                    title={company}
                                    className={cn('side-item h-8', pathname === `/stocks/${symbol}` && 'is-active')}
                                >
                                    <span className="mono min-w-14 max-w-24 shrink-0 truncate text-[12px] font-medium text-foreground">{symbol}</span>
                                    {company !== symbol && <span dir="auto" className="truncate text-[12.5px] font-normal text-faint">{company}</span>}
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            <div className="mt-auto flex flex-col gap-px">
                {RESOURCES.map(({ href, label, icon: Icon }) => (
                    <Link key={href} href={href} className="side-item h-8">
                        <Icon /> {t(`resources.${label}`)}
                    </Link>
                ))}
                <button
                    type="button"
                    onClick={() => window.dispatchEvent(new CustomEvent('open-donate-popup'))}
                    className="side-item h-8 text-start"
                >
                    <Heart /> {t('support')}
                </button>
                <LanguageSwitcher />
            </div>

            {/* Partner tier only, as on the public site's gutters; every click goes through /go/[slug] */}
            <section aria-label={t('partners')} className="as-kit flex flex-col gap-2">
                <div className="flex items-baseline justify-between px-1">
                    <p className="side-label px-0">{t('partners')}</p>
                    {open > 0 && <span className="text-[11.5px] text-faint">{t('sponsorSlotsLeft', { count: open })}</span>}
                </div>
                {partners.map((sponsor) => (
                    <SponsorLink key={sponsor.slug} sponsor={sponsor} placement="sidebar" title={sponsor.name} className="as-partner">
                        {sponsor.logo && <img src={sponsor.logo} alt={sponsor.iconOnly ? '' : sponsor.name} className="h-5 w-auto max-w-[130px] object-contain" />}
                        {(!sponsor.logo || sponsor.iconOnly) && <span className="truncate text-[13px] font-semibold text-foreground">{sponsor.name}</span>}
                    </SponsorLink>
                ))}
                {Array.from({ length: open }, (_, i) => <OpenSlotTile key={i} tier="partner" className="h-[52px]" />)}
                <Link href="/sponsor#tier-partner" className="btn btn-primary h-9 w-full text-[13px]">
                    {t('becomePartner')} <ArrowRight className="rtl:-scale-x-100" />
                </Link>
            </section>

            <div className="flex items-center gap-2 border-t border-line px-1 pt-3">
                <Link href="/profile" className={cn('-m-1 flex min-w-0 flex-1 items-center gap-2.5 rounded-[10px] p-1 transition-colors hover:bg-white/5', pathname === '/profile' && 'bg-white/[0.06]')}>
                    <span className="grid size-8 flex-none place-items-center rounded-full border border-line-strong text-[13px] font-semibold text-foreground">
                        {user.name?.[0]?.toUpperCase() ?? '?'}
                    </span>
                    <span className="min-w-0 flex-1">
                        <span dir="auto" className="block truncate text-[13px] font-semibold text-foreground rtl:text-right">{user.name}</span>
                        <span dir="auto" className="block truncate text-[12px] text-faint rtl:text-right">{user.email}</span>
                    </span>
                </Link>
                <button type="button" onClick={handleSignOut} className="icon-btn" title={t('signOut')} aria-label={t('signOut')}>
                    <LogOut className="rtl:-scale-x-100" />
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
