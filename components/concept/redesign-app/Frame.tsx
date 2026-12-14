"use client";

import { useEffect, useState, useTransition, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { BookOpen, Code2, Heart, Info, Languages, LayoutGrid, LifeBuoy, Loader2, LogOut, Menu, Search, Star, X } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { fontVariables } from "@/components/concept/fusion-kit/fonts";
import SponsorLink from "@/components/sponsors/SponsorLink";
import { SIDEBAR_SPONSOR_SLOTS, sidebarSponsors } from "@/lib/sponsors";
import { signOut } from "@/lib/actions/auth.actions";
import { setLocale } from "@/lib/actions/locale.actions";
import { LOCALES, LOCALE_NAMES, isLocale } from "@/i18n/config";
import SearchPalette, { openSearch } from "@/components/concept/redesign-app/search";
import { ReleaseStrip, SponsorPopup } from "@/components/concept/redesign-app/popups";
import { cx, paths, words } from "@/components/concept/redesign-app/lib";

type Props = {
  user: { name: string; email: string };
  watchlist: { symbol: string; company: string }[];
  initialStocks: StockWithWatchlistStatus[];
  children: ReactNode;
};

const RESOURCES = [
  { href: "/help", label: "help", icon: LifeBuoy },
  { href: "/api-docs", label: "apiDocs", icon: Code2 },
  { href: "/about", label: "about", icon: Info },
  { href: "/terms", label: "terms", icon: BookOpen },
] as const;

// The signed-in app's frame (components/shell/*): a dark header with the two pages and search, and the sidebar
// (your watchlist, sponsors, resources, language, account) beside the page, or in a drawer below 1024px.
export default function Frame({ user, watchlist, initialStocks, children }: Props) {
  const t = useTranslations("Sidebar");
  const tb = useTranslations("TabBar");
  const tu = useTranslations("UpdateBanner");
  const tc = useTranslations("Common");
  const w = words(useLocale());
  const pathname = usePathname();
  const [drawer, setDrawer] = useState(false);
  const initial = user.name?.[0]?.toUpperCase() ?? "?";

  useEffect(() => setDrawer(false), [pathname]);
  useEffect(() => {
    if (!drawer) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDrawer(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawer]);

  const nav = [
    { href: paths.dashboard, label: t("overview"), icon: LayoutGrid },
    { href: paths.watchlist, label: t("watchlist"), icon: Star, count: watchlist.length },
  ];

  return (
    <div className="fa-app">
      <header className="fa-head">
        <div className="fa-wrap flex h-full items-center gap-3 md:gap-6">
          <button type="button" onClick={() => setDrawer(true)} className="-ms-2 grid size-11 place-items-center lg:hidden" aria-label={tb("openMenu")} aria-expanded={drawer} aria-controls="fa-drawer">
            <Menu className="size-5" />
          </button>
          <Link href={paths.dashboard} className="flex min-h-11 shrink-0 items-center" aria-label={t("homeAria")}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/images/logo.png" alt="OpenStock" width={150} height={36} className="h-6 w-auto max-w-[120px] object-contain object-left md:h-7 md:max-w-[140px]" />
          </Link>
          <nav aria-label={w.menu} className="hidden items-center gap-5 md:flex">
            {nav.map((item) => (
              <Link key={item.href} href={item.href} aria-current={pathname === item.href ? "page" : undefined} className="fa-nav">
                {item.label}
                {item.count !== undefined && <span className="ok-num text-[12px] opacity-70">{item.count}</span>}
              </Link>
            ))}
          </nav>
          <div className="ms-auto flex items-center gap-2.5">
            <button type="button" onClick={openSearch} className="fa-search max-sm:!size-9 max-sm:!p-0 max-sm:justify-center sm:w-56 lg:w-72" aria-label={t("searchStocks")}>
              <Search className="size-4 shrink-0" />
              <span className="flex-1 text-start max-sm:hidden">{t("searchStocks")}</span>
              <kbd className="max-sm:hidden">⌘K</kbd>
            </button>
            <Link href={paths.profile} aria-current={pathname === paths.profile ? "page" : undefined} title={user.name} aria-label={tb("pages.profile")} className="fa-avatar transition-opacity hover:opacity-85 aria-[current=page]:outline aria-[current=page]:outline-2 aria-[current=page]:outline-offset-2 aria-[current=page]:outline-[var(--dark-accent)]">
              {initial}
            </Link>
          </div>
        </div>
      </header>

      <div className="fa-wrap pb-16 pt-4 lg:grid lg:grid-cols-[208px_minmax(0,1fr)] lg:gap-6">
        <aside className="sticky top-[72px] hidden max-h-[calc(100dvh-88px)] self-start overflow-y-auto [scrollbar-width:thin] lg:block" aria-label={w.menu}>
          <Side user={user} watchlist={watchlist} />
        </aside>
        <div id="content" className="min-w-0">
          <ReleaseStrip labels={{ new: tu("new"), seeWhatsNew: tu("seeWhatsNew"), fullChangelog: tu("fullChangelog"), close: tc("close") }} />
          <div className="mt-4">{children}</div>
        </div>
      </div>

      {/* Phones and tablets: the sidebar slides in from the reading side */}
      <div className={cx("fixed inset-0 z-[60] lg:hidden", !drawer && "pointer-events-none")} aria-hidden={!drawer}>
        <div className={cx("absolute inset-0 bg-[color-mix(in_srgb,var(--dark)_55%,transparent)] transition-opacity duration-200 motion-reduce:transition-none", drawer ? "opacity-100" : "opacity-0")} onClick={() => setDrawer(false)} />
        <div
          id="fa-drawer"
          role="dialog"
          aria-modal="true"
          aria-label={w.menu}
          inert={!drawer}
          className={cx(
            "absolute inset-y-0 start-0 flex w-[296px] max-w-[86vw] flex-col overflow-y-auto bg-[var(--surface)] transition-transform duration-200 motion-reduce:transition-none",
            drawer ? "translate-x-0" : "-translate-x-full rtl:translate-x-full",
          )}
        >
          <div className="flex h-14 shrink-0 items-center justify-between bg-[var(--dark)] px-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/images/logo.png" alt="" width={150} height={36} className="h-6 w-auto" />
            <button type="button" onClick={() => setDrawer(false)} className="-me-2 grid size-11 place-items-center text-[var(--dark-ink)]" aria-label={w.closeMenu}>
              <X className="size-5" />
            </button>
          </div>
          <div className="p-3">
            <nav aria-label={w.menu} className="mb-3 flex flex-col gap-0.5">
              {nav.map(({ href, label, icon: Icon, count }) => (
                <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} className="fa-side-item !min-h-11 !text-[15px]">
                  <Icon /> <span className="flex-1">{label}</span>
                  {count !== undefined && <span className="ok-num text-[12px] text-[var(--subtle)]">{count}</span>}
                </Link>
              ))}
            </nav>
            <Side user={user} watchlist={watchlist} />
          </div>
        </div>
      </div>

      <SearchPalette initialStocks={initialStocks} />
      <SponsorPopup />
    </div>
  );
}

function Side({ user, watchlist }: { user: Props["user"]; watchlist: Props["watchlist"] }) {
  const t = useTranslations("Sidebar");
  const w = words(useLocale());
  const pathname = usePathname();
  const router = useRouter();
  const partners = sidebarSponsors();
  const openSlots = SIDEBAR_SPONSOR_SLOTS - partners.length;

  const out = async () => {
    await signOut();
    router.push("/sign-in");
  };

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="fa-side-label flex items-center justify-between">
          <span>{t("watching")}</span>
          <span className="ok-num">{watchlist.length}</span>
        </p>
        {watchlist.length === 0 ? (
          <p className="fa-card-sub px-2.5">{t("watchingEmpty")}</p>
        ) : (
          <ul>
            {watchlist.map(({ symbol, company }) => (
              <li key={symbol}>
                <Link href={paths.stock(symbol)} title={company} className="fa-side-item !min-h-8 !py-1">
                  <Star className="!size-3 !text-[var(--rose)]" fill="currentColor" />
                  <span className="ok-num w-14 shrink-0 truncate text-[12.5px] font-semibold text-[var(--ink)]">{symbol.replace("BINANCE:", "")}</span>
                  {company !== symbol && <span dir="auto" className="min-w-0 truncate text-[12.5px] text-[var(--subtle)]">{company}</span>}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <p className="fa-side-label">{w.sponsors}</p>
        <ul className="flex flex-col gap-1.5">
          {partners.map((sponsor) => (
            <li key={sponsor.slug}>
              <SponsorLink sponsor={sponsor} placement="sidebar" title={sponsor.name} className="flex h-11 items-center gap-2.5 rounded-[8px] bg-[var(--dark)] px-3 text-[var(--dark-ink)] transition-opacity hover:opacity-90">
                {sponsor.logo && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={sponsor.logo} alt={sponsor.iconOnly ? "" : sponsor.name} className="h-5 w-auto max-w-[104px] object-contain" />
                )}
                {(!sponsor.logo || sponsor.iconOnly) && <span className="truncate text-[14px] font-semibold">{sponsor.name}</span>}
                <span className="ms-auto text-[10px] uppercase tracking-[0.06em] text-[var(--dark-muted)]">{t("sponsor")}</span>
              </SponsorLink>
            </li>
          ))}
          {openSlots > 0 && (
            <li>
              <Link href="/sponsor#tiers" className="flex flex-col gap-0.5 rounded-[8px] px-3 py-2 shadow-[inset_0_0_0_1px_var(--line)] transition-colors hover:bg-[var(--accent-soft)]">
                <span className="text-[12px] font-semibold text-[var(--accent)]">
                  {openSlots === SIDEBAR_SPONSOR_SLOTS ? t("sponsorSlotsOpen") : t("sponsorSlotsLeft", { count: openSlots })}
                </span>
                <span className="text-[12px] leading-[17px] text-[var(--subtle)]">{t("sponsorPitch")}</span>
              </Link>
            </li>
          )}
        </ul>
      </div>

      <div className="flex flex-col">
        {RESOURCES.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} className="fa-side-item">
            <Icon /> {t(`resources.${label}`)}
          </Link>
        ))}
        <button type="button" onClick={() => window.dispatchEvent(new CustomEvent("open-donate-popup"))} className="fa-side-item w-full">
          <Heart /> {t("support")}
        </button>
        <LanguageMenu />
      </div>

      <div className="flex items-center gap-1 rounded-[10px] p-1 shadow-[inset_0_0_0_1px_var(--line)]">
        <Link href={paths.profile} aria-current={pathname === paths.profile ? "page" : undefined} className="fa-side-item min-w-0 flex-1 !px-1.5">
          <span className="fa-avatar !size-7 !text-[12px]" aria-hidden="true">{user.name?.[0]?.toUpperCase() ?? "?"}</span>
          <span className="min-w-0 flex-1">
            <span dir="auto" className="block truncate text-[13px] font-medium text-[var(--ink)] rtl:text-right">{user.name}</span>
            <span dir="auto" className="block truncate text-[11.5px] text-[var(--subtle)] rtl:text-right">{user.email}</span>
          </span>
        </Link>
        <button type="button" onClick={out} className="fa-icon" title={t("signOut")} aria-label={t("signOut")}>
          <LogOut />
        </button>
      </div>
    </div>
  );
}

function LanguageMenu() {
  const t = useTranslations("Language");
  const locale = useLocale();
  const router = useRouter();
  const [pending, start] = useTransition();
  const change = (next: string) => {
    if (next === locale || !isLocale(next)) return;
    start(async () => {
      await setLocale(next);
      router.refresh();
    });
  };
  return (
    <DropdownMenu>
      <DropdownMenuTrigger disabled={pending} className="fa-side-item w-full outline-none">
        {pending ? <Loader2 className="animate-spin motion-reduce:animate-none" /> : <Languages />}
        <span className="flex-1">{t("label")}</span>
        <span className="text-[12px] text-[var(--subtle)]" lang={locale}>{LOCALE_NAMES[locale as keyof typeof LOCALE_NAMES]}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="start" className={cx("fusion fa-app z-[70] w-(--radix-dropdown-menu-trigger-width) rounded-[10px] border-0 bg-[var(--surface)] p-1 text-[var(--ink)] shadow-[0_0_0_1px_var(--line),0_12px_32px_color-mix(in_srgb,var(--dark)_18%,transparent)]", fontVariables)}>
        <DropdownMenuRadioGroup value={locale} onValueChange={change}>
          {LOCALES.map((code) => (
            <DropdownMenuRadioItem key={code} value={code} lang={code} className="rounded-[6px] text-[13.5px] focus:bg-[var(--accent-soft)] focus:text-[var(--ink)]">
              {LOCALE_NAMES[code]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
