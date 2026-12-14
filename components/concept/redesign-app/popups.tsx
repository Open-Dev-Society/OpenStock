"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Copy, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { fontVariables } from "@/components/concept/fusion-kit/fonts";
import { ACTIVE_SPONSORS, sponsorHref, type Sponsor } from "@/lib/sponsors";
import { nextSponsorIndex } from "@/lib/sponsor-rotation";
import { LATEST_RELEASE } from "@/lib/changelog";
import { cx } from "@/components/concept/redesign-app/lib";

// The sponsor popup from components/DonatePopup.tsx, as a card: same keys, same turn order, same
// 24-hour cooldown, the same "open-donate-popup" event and the same one view beacon per showing.
const DISMISSED = "opendevsociety-donate-popup-dismissed";
const TURN = "opendevsociety-sponsor-popup-turn";
const DELAY = 3000;
const COOLDOWN = 24 * 60 * 60 * 1000;

const read = (key: string) => {
  try { return localStorage.getItem(key); } catch { return null; }
};
const write = (key: string, value: string) => {
  try { localStorage.setItem(key, value); } catch { /* nothing to remember it with */ }
};

const panel = cx("fusion fa-dialog sm:max-w-[460px]", fontVariables);

function PanelClose({ label, dark }: { label: string; dark?: boolean }) {
  return (
    <DialogClose className={cx("absolute end-3 top-3 z-10 grid size-9 place-items-center transition-opacity hover:opacity-70", dark ? "text-[var(--dark-ink)]" : "text-[var(--subtle)]")} aria-label={label}>
      <X className="size-5" />
    </DialogClose>
  );
}

export function SponsorPopup() {
  const t = useTranslations("DonatePopup");
  const tc = useTranslations("Common");
  const [open, setOpen] = useState(false);
  const [sponsor, setSponsor] = useState<Sponsor | null>(null);
  const [copied, setCopied] = useState(false);
  const isOpen = useRef(false);

  const show = useCallback(() => {
    if (isOpen.current || ACTIVE_SPONSORS.length === 0) return;
    isOpen.current = true;
    const index = nextSponsorIndex(read(TURN), ACTIVE_SPONSORS.length);
    const next = ACTIVE_SPONSORS[index];
    write(TURN, String(index));
    write(DISMISSED, Date.now().toString());
    setCopied(false);
    setSponsor(next);
    setOpen(true);
    try {
      navigator.sendBeacon?.("/api/sponsor-view", JSON.stringify({ slug: next.slug, placement: "popup" }));
    } catch { /* views are best effort */ }
  }, []);

  useEffect(() => {
    let dismissed: string | null;
    try { dismissed = localStorage.getItem(DISMISSED); } catch { return; }
    if (dismissed && Date.now() - parseInt(dismissed, 10) < COOLDOWN) return;
    const timer = setTimeout(show, DELAY);
    return () => clearTimeout(timer);
  }, [show]);

  useEffect(() => {
    window.addEventListener("open-donate-popup", show);
    return () => window.removeEventListener("open-donate-popup", show);
  }, [show]);

  const close = () => {
    isOpen.current = false;
    setOpen(false);
  };

  const copy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => (next ? setOpen(true) : close())}>
      <DialogContent showCloseButton={false} className={panel}>
        {sponsor && (
          <div className="fa-app">
            <div className="fa-card relative">
              <div className="relative flex min-h-[96px] items-end bg-[var(--dark)] p-5 pe-14">
                <p className="fa-side-label absolute start-5 top-4 !p-0 !text-[var(--dark-muted)]">{t("sponsored")}</p>
                <PanelClose label={tc("close")} dark />
                <DialogTitle className="flex min-w-0 items-center gap-3 text-[var(--dark-ink)]">
                  {sponsor.logo && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={sponsor.logo} alt={sponsor.iconOnly ? "" : sponsor.name} className="h-9 w-auto max-w-[180px] object-contain" />
                  )}
                  {(!sponsor.logo || sponsor.iconOnly) && <span className="text-[24px] font-semibold">{sponsor.name}</span>}
                </DialogTitle>
              </div>
              <div className="flex flex-col gap-4 p-5">
                {sponsor.blurb ? (
                  <DialogDescription dir="auto" className="text-[14px] leading-[21px] text-[var(--body)]">{sponsor.blurb}</DialogDescription>
                ) : (
                  <DialogDescription className="sr-only">{t("sponsorLine")}</DialogDescription>
                )}
                {sponsor.perk && (
                  <div className="flex items-center gap-3 rounded-[10px] bg-[var(--accent-soft)] p-3">
                    <span className="min-w-0 flex-1">
                      <span className="ok-num block text-[20px] font-semibold tracking-[0.04em] text-[var(--accent)]" dir="ltr">{sponsor.perk.code}</span>
                      <span className="fa-card-sub block" dir="auto">{sponsor.perk.discount}</span>
                    </span>
                    <button type="button" className="fa-btn fa-btn-quiet" onClick={() => void copy(sponsor.perk!.code)} aria-label={t("copyCode", { code: sponsor.perk.code })}>
                      {copied ? <Check /> : <Copy />} {copied ? t("copied") : t("copy")}
                    </button>
                  </div>
                )}
                <a href={sponsorHref(sponsor, "popup")} target="_blank" rel="sponsored noopener" onClick={close} className="fa-btn !min-h-10">
                  {t("visit", { name: sponsor.name })} <span aria-hidden="true">↗</span>
                </a>
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                  <span className="fa-card-sub">{t("sponsorLine")}</span>
                  <a href="/sponsor" onClick={close} className="fa-link">{t("becomeSponsor")} →</a>
                </div>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

/** The latest release, as a strip that opens its notes (components/UpdateBanner.tsx). The notes stay English. */
export function ReleaseStrip({ labels }: { labels: { new: string; seeWhatsNew: string; fullChangelog: string; close: string } }) {
  return (
    <Dialog>
      <DialogTrigger className="group flex w-full items-center gap-2.5 rounded-[10px] bg-[var(--accent-soft)] px-3 py-2 text-start transition-colors hover:bg-[color-mix(in_srgb,var(--accent-soft)_70%,var(--accent))]">
        <span className="fa-pill shrink-0 !bg-[var(--accent)] !text-[var(--accent-ink)]">{labels.new}</span>
        <span dir="auto" className="min-w-0 flex-1 truncate text-[13px] rtl:text-right">
          <span className="font-semibold text-[var(--ink)]">{LATEST_RELEASE.title}:</span> <span className="text-[var(--body)]">{LATEST_RELEASE.summary}</span>
        </span>
        <span className="fa-link shrink-0">
          <span className="max-sm:hidden">{labels.seeWhatsNew}</span>
          <ArrowRight className="transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100" />
        </span>
      </DialogTrigger>
      <DialogContent showCloseButton={false} className={panel}>
        <div className="fa-app">
          <div className="fa-card relative p-5">
            <PanelClose label={labels.close} />
            <p className="fa-side-label !p-0 !text-[var(--accent)]">{LATEST_RELEASE.date}</p>
            <DialogTitle className="mt-1.5 pe-8 text-[20px] font-semibold text-[var(--ink)]">{LATEST_RELEASE.title}</DialogTitle>
            <DialogDescription className="mt-1.5 text-[14px] leading-[21px] text-[var(--body)]">{LATEST_RELEASE.summary}.</DialogDescription>
            <ul className="mt-4 flex flex-col gap-2">
              {(LATEST_RELEASE.highlights ?? []).map((item) => (
                <li key={item} className="flex gap-2.5 text-[13.5px] leading-[20px] text-[var(--body)]">
                  <Check className="mt-0.5 size-4 flex-none text-[var(--accent)]" /> <span>{item}</span>
                </li>
              ))}
            </ul>
            <DialogClose asChild>
              <a href="/changelog" className="fa-btn mt-5">{labels.fullChangelog} →</a>
            </DialogClose>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
