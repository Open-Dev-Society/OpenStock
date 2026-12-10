"use client";

import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { BookOpen, Code2, Heart, Info, Languages, LifeBuoy, Loader2, LogOut, Menu, Plus, Search, X } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { fontVariables } from "@/components/concept/fusion-kit/fonts";
import RailSection from "@/components/concept/fusion-kit/RailSection";
import SponsorLink from "@/components/sponsors/SponsorLink";
import { SIDEBAR_SPONSOR_SLOTS, sidebarSponsors } from "@/lib/sponsors";
import { signOut } from "@/lib/actions/auth.actions";
import { setLocale } from "@/lib/actions/locale.actions";
import { LOCALES, LOCALE_NAMES, isLocale } from "@/i18n/config";
import SearchPalette, { openSearch } from "@/components/concept/redesign-app/search";
import { ReleaseStrip, SponsorPopup } from "@/components/concept/redesign-app/popups";
import { BASE, cx, paths, words } from "@/components/concept/redesign-app/lib";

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

// The signed-in app's frame (components/shell/*) in the fusion system: the black header, the open tabs, and the
// sidebar as a square rail beside the page (a drawer on phones). Everything the sidebar held is here.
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
    { href: paths.dashboard, label: t("overview") },
    { href: paths.watchlist, label: t("watchlist"), count: watchlist.length },
  ];

  return (
    <>
      <header className="sticky top-0 z-50 h-16 border-b border-[var(--nav-rule)] bg-[var(--dark)]">
        <div className="ok-wrap flex h-full items-center gap-3 sm:gap-6">
          <button type="button" onClick={() => setDrawer(true)} className="-ms-2 grid size-11 place-items-center text-white lg:hidden" aria-label={tb("openMenu")} aria-expanded={drawer} aria-controls="fa-drawer">
            <Menu className="size-6" />
          </button>
          <Link href={paths.dashboard} className="flex min-h-11 shrink-0 items-center" aria-label={t("homeAria")}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/images/logo.png" alt="OpenStock" width={150} height={36} className="h-7 w-auto max-w-[140px] object-contain object-left sm:h-8 sm:max-w-[160px]" />
          </Link>
          <nav aria-label={w.menu} className="hidden items-center gap-6 md:flex">
            {nav.map((item) => (
              <Link key={item.href} href={item.href} aria-current={pathname === item.href ? "page" : undefined} className="fa-nav">
                {item.label}
                {item.count !== undefined && <span className="font-[family-name:var(--font-mono)] text-[12px] text-white/60">{item.count}</span>}
              </Link>
            ))}
          </nav>
          <div className="ms-auto flex items-center gap-3">
            <button type="button" onClick={openSearch} className="ok-btn ok-btn-light !min-h-10 max-sm:!px-3" aria-label={t("searchStocks")}>
              <Search className="size-4" />
              <span className="max-sm:hidden">{t("searchStocks")}</span>
              <kbd className="hidden rounded-[4px] bg-[var(--tab-track)] px-1.5 font-[family-name:var(--font-mono)] text-[11px] text-[var(--muted)] lg:inline">⌘K</kbd>
            </button>
            <Link href={paths.profile} aria-current={pathname === paths.profile ? "page" : undefined} title={user.name} aria-label={tb("pages.profile")} className="hidden size-10 place-items-center border-2 border-white bg-[var(--accent)] font-[family-name:var(--font-display)] text-[22px] leading-none text-white transition-opacity hover:opacity-80 aria-[current=page]:outline aria-[current=page]:outline-2 aria-[current=page]:outline-offset-2 aria-[current=page]:outline-[var(--accent)] sm:grid">
              {initial}
            </Link>
          </div>
        </div>
      </header>

      <Tabs labels={{ overview: tb("pages.overview"), watchlist: tb("pages.watchlist"), profile: tb("pages.profile"), open: w.openTabs, openStock: tb("openStock"), openStockHint: tb("openStockHint"), close: (label) => tb("closeTab", { label }) }} />

      <RailSection as="div" className="ok-wrap pb-16 pt-6">
        <div className="lg:grid lg:grid-cols-[224px_minmax(0,1fr)] lg:gap-6">
          <aside className="sticky top-[88px] hidden max-h-[calc(100dvh-104px)] self-start overflow-y-auto [scrollbar-width:thin] lg:block" aria-label={w.menu}>
            <Rail user={user} watchlist={watchlist} />
          </aside>
          <div id="content" className="min-w-0">
            <ReleaseStrip labels={{ new: tu("new"), seeWhatsNew: tu("seeWhatsNew"), fullChangelog: tu("fullChangelog"), close: tc("close") }} />
            <div className="mt-6">{children}</div>
          </div>
        </div>
      </RailSection>

      {/* Phones and tablets: the rail slides in from the reading side */}
      <div className={cx("fixed inset-0 z-[60] lg:hidden", !drawer && "pointer-events-none")} aria-hidden={!drawer}>
        <div className={cx("absolute inset-0 bg-black/50 transition-opacity duration-200 motion-reduce:transition-none", drawer ? "opacity-100" : "opacity-0")} onClick={() => setDrawer(false)} />
        <div
          id="fa-drawer"
          role="dialog"
          aria-modal="true"
          aria-label={w.menu}
          inert={!drawer}
          className={cx(
            "absolute inset-y-0 start-0 flex w-[300px] max-w-[88vw] flex-col overflow-y-auto bg-white transition-transform duration-200 motion-reduce:transition-none",
            drawer ? "translate-x-0" : "-translate-x-full rtl:translate-x-full",
          )}
        >
          <div className="flex h-16 shrink-0 items-center justify-between bg-black px-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/assets/images/logo.png" alt="" width={150} height={36} className="h-7 w-auto" />
            <button type="button" onClick={() => setDrawer(false)} className="grid size-11 place-items-center text-white" aria-label={w.closeMenu}>
              <X className="size-6" />
            </button>
          </div>
          <div className="p-3">
            <nav aria-label={w.menu} className="fa-rule mb-3 flex flex-col">
              {nav.map((item, i) => (
                <Link key={item.href} href={item.href} aria-current={pathname === item.href ? "page" : undefined} className={cx("fa-rail-item !min-h-12 font-[family-name:var(--font-display)] !text-[24px]", i > 0 && "border-t-2 border-black")}>
                  <span className="flex-1">{item.label}</span>
                  {item.count !== undefined && <span className="font-[family-name:var(--font-mono)] text-[12px] opacity-60">{item.count}</span>}
                </Link>
              ))}
            </nav>
            <Rail user={user} watchlist={watchlist} />
          </div>
        </div>
      </div>

      <SearchPalette initialStocks={initialStocks} />
      <SponsorPopup />
    </>
  );
}

function Rail({ user, watchlist }: { user: Props["user"]; watchlist: Props["watchlist"] }) {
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
    <div className="fa-rule flex flex-col bg-white">
      <div className="p-3 pb-2">
        <p className="ok-chip flex items-center justify-between px-1">
          <span>{t("watching")}</span>
          <span className="po-num text-[var(--muted)]">{watchlist.length}</span>
        </p>
      </div>
      {watchlist.length === 0 ? (
        <p className="ok-meta px-4 pb-4">{t("watchingEmpty")}</p>
      ) : (
        <ul className="pb-2">
          {watchlist.map(({ symbol, company }) => (
            <li key={symbol}>
              <Link href={paths.stock(symbol)} title={company} aria-current={pathname === paths.stock(symbol) ? "page" : undefined} className="fa-rail-item !min-h-9 !py-1.5">
                <span className="w-16 shrink-0 truncate font-[family-name:var(--font-mono)] text-[12.5px]">{symbol}</span>
                {company !== symbol && <span dir="auto" className="min-w-0 truncate text-[13px] opacity-70">{company}</span>}
              </Link>
            </li>
          ))}
        </ul>
      )}

      <div className="border-t-2 border-black">
        <p className="ok-chip px-4 pb-1 pt-3">{w.sponsors}</p>
        <ul className="flex flex-col gap-2 p-3 pt-2">
          {partners.map((sponsor) => (
            <li key={sponsor.slug}>
              <SponsorLink sponsor={sponsor} placement="sidebar" title={sponsor.name} className="flex h-12 items-center gap-2.5 bg-black px-3 text-white transition-opacity hover:opacity-85">
                {sponsor.logo && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={sponsor.logo} alt={sponsor.iconOnly ? "" : sponsor.name} className="h-6 w-auto max-w-[110px] object-contain" />
                )}
                {(!sponsor.logo || sponsor.iconOnly) && <span className="truncate font-[family-name:var(--font-display)] text-[20px] leading-none">{sponsor.name}</span>}
                <span className="ms-auto font-[family-name:var(--font-mono)] text-[9.5px] uppercase tracking-[0.08em] text-white/60">{t("sponsor")}</span>
              </SponsorLink>
            </li>
          ))}
          {openSlots > 0 && (
            <li>
              <Link href="/sponsor#tiers" className="group flex flex-col gap-1 border-2 border-dashed border-black px-3 py-2.5 transition-colors hover:bg-[var(--tint-1)]">
                <span className="ok-chip flex items-center gap-1.5 !text-[var(--accent)]">
                  <span className="fa-live size-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
                  {openSlots === SIDEBAR_SPONSOR_SLOTS ? t("sponsorSlotsOpen") : t("sponsorSlotsLeft", { count: openSlots })}
                </span>
                <span className="ok-meta !text-[12.5px]">{t("sponsorPitch")}</span>
              </Link>
            </li>
          )}
        </ul>
      </div>

      <div className="border-t-2 border-black py-2">
        {RESOURCES.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} className="fa-rail-item">
            <Icon /> {t(`resources.${label}`)}
          </Link>
        ))}
        <button type="button" onClick={() => window.dispatchEvent(new CustomEvent("open-donate-popup"))} className="fa-rail-item w-full">
          <Heart /> {t("support")}
        </button>
        <LanguageMenu />
      </div>

      <div className="flex items-center gap-2 border-t-2 border-black p-2">
        <Link href={paths.profile} aria-current={pathname === paths.profile ? "page" : undefined} className="fa-rail-item min-w-0 flex-1 !px-2">
          <span className="grid size-8 flex-none place-items-center bg-[var(--accent)] font-[family-name:var(--font-display)] text-[18px] leading-none text-white" aria-hidden="true">
            {user.name?.[0]?.toUpperCase() ?? "?"}
          </span>
          <span className="min-w-0 flex-1">
            <span dir="auto" className="block truncate text-[13px] font-medium rtl:text-right">{user.name}</span>
            <span dir="auto" className="block truncate text-[12px] opacity-60 rtl:text-right">{user.email}</span>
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
      <DropdownMenuTrigger disabled={pending} className="fa-rail-item w-full outline-none">
        {pending ? <Loader2 className="animate-spin motion-reduce:animate-none" /> : <Languages />}
        <span className="flex-1">{t("label")}</span>
        <span className="text-[12px] opacity-60" lang={locale}>{LOCALE_NAMES[locale as keyof typeof LOCALE_NAMES]}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="start" className={cx("fusion z-[70] w-(--radix-dropdown-menu-trigger-width) rounded-none border-2 border-black bg-white p-1 text-black shadow-[-4px_4px_0_0_#000]", fontVariables)}>
        <DropdownMenuRadioGroup value={locale} onValueChange={change}>
          {LOCALES.map((code) => (
            <DropdownMenuRadioItem key={code} value={code} lang={code} className="rounded-none font-[family-name:var(--font-text)] text-[14px] focus:bg-[var(--tint-1)] focus:text-black">
              {LOCALE_NAMES[code]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// ---------- open tabs ----------

const PINNED = [paths.dashboard, paths.watchlist];
const STORAGE_KEY = "openstock-concept-tabs";
const MAX_TABS = 12;
const stockOf = (path: string) => {
  const m = path.match(new RegExp(`^${BASE}/stocks/([^/]+)$`));
  return m ? decodeURIComponent(m[1]).toUpperCase() : null;
};
const PAGE: Record<string, "overview" | "watchlist" | "profile"> = { [paths.dashboard]: "overview", [paths.watchlist]: "watchlist", [paths.profile]: "profile" };
const withTab = (tabs: string[], path: string) => {
  if (!(stockOf(path) || PAGE[path]) || tabs.includes(path)) return tabs;
  const next = [...tabs, path];
  const extra = next.length - MAX_TABS;
  return extra > 0 ? next.filter((p, i) => PINNED.includes(p) || i >= extra + PINNED.length) : next;
};

type TabLabels = { overview: string; watchlist: string; profile: string; open: string; openStock: string; openStockHint: string; close: (label: string) => string };

// Pages open as tabs, as in the app's tab bar (remembered per browser, under the concept's own key).
function Tabs({ labels }: { labels: TabLabels }) {
  const pathname = usePathname();
  const router = useRouter();
  const [tabs, setTabs] = useState(() => withTab(PINNED, pathname));
  const strip = useRef<HTMLUListElement>(null);

  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
      if (Array.isArray(saved)) setTabs((cur) => saved.filter((p): p is string => typeof p === "string").reduce(withTab, cur));
    } catch { /* storage unavailable */ }
  }, []);
  useEffect(() => setTabs((cur) => withTab(cur, pathname)), [pathname]);
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(tabs)); } catch { /* storage unavailable */ }
  }, [tabs]);
  useEffect(() => {
    strip.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [pathname, tabs]);

  const label = (p: string) => stockOf(p) ?? (PAGE[p] ? labels[PAGE[p]] : p);
  const close = (p: string) => {
    const i = tabs.indexOf(p);
    const next = tabs.filter((x) => x !== p);
    setTabs(next);
    if (p === pathname) router.push(next[Math.max(0, i - 1)] ?? paths.dashboard);
  };

  return (
    <RailSection as="div" line={false}>
      <div className="ok-wrap flex items-center gap-3 pb-2 pt-3">
        <p className="ok-chip hidden shrink-0 text-[var(--muted)] lg:block">{labels.open}</p>
        <ul ref={strip} className="ok-track min-w-0 flex-1 overflow-x-auto [scrollbar-width:none] lg:flex-none" aria-label={labels.open}>
          {tabs.map((p) => {
            const active = p === pathname;
            const pinned = PINNED.includes(p);
            const isStock = !!stockOf(p);
            return (
              <li key={p} className="ok-tab relative shrink-0 !h-8 !gap-1.5" data-active={active}>
                <Link href={p} aria-current={active ? "page" : undefined} className={cx("flex items-center gap-2 before:absolute before:inset-0 before:content-['']", isStock && "font-[family-name:var(--font-mono)] text-[13px]")}>
                  <span className={cx("size-1.5 rounded-full", active ? "bg-[var(--accent)]" : "bg-[var(--tint-4)]")} aria-hidden="true" />
                  {label(p)}
                </Link>
                {!pinned && (
                  <button type="button" onClick={() => close(p)} aria-label={labels.close(label(p))} className="relative z-10 -me-1 grid size-6 place-items-center rounded-[5px] text-[var(--muted)] hover:bg-black/5 hover:text-black">
                    <X className="size-3.5" />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
        <button type="button" onClick={openSearch} className="grid size-9 shrink-0 place-items-center rounded-[8px] text-[var(--muted)] transition-colors hover:bg-black/5 hover:text-black" aria-label={labels.openStock} title={labels.openStockHint}>
          <Plus className="size-4" />
        </button>
      </div>
    </RailSection>
  );
}
