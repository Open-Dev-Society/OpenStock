"use client";

// A sponsor's offer, over the page: whose it is, what you get, the code, and the way there. DonatePopup shows it once a
// day; SponsorLink opens it for a sponsor with a code.
// Plain <img>: sponsor logos at one fixed height.
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import * as Dialog from "@radix-ui/react-dialog";
import { ExternalLink } from "lucide-react";

import "@/components/site/site.css";
import { SITE_PORTAL } from "@/components/site/fonts";
import { Mark } from "@/components/site/frame";
import { CheckIcon, CloseIcon, CopyIcon } from "@/components/site/icons";
import { TierTag } from "@/components/site/sponsor-bits";
import { sponsorHref, type Sponsor, type SponsorPlacement } from "@/lib/sponsors";
import { englishOffer, type OfferText } from "./offer-labels";
import styles from "./SponsorOffer.module.css";

// Where a rule meets the sheet's sides
const Marks = () => (
  <>
    <Mark className={`${styles.mark} left-[-7px] top-[-7px]`} />
    <Mark className={`${styles.mark} right-[-7px] top-[-7px]`} />
  </>
);

function Logo({ sponsor }: { readonly sponsor: Sponsor }) {
  const badge = !!sponsor.logo && sponsor.logo === sponsor.banner; // its own white plate
  return (
    <span className="flex min-h-[40px] items-center gap-[12px]">
      {sponsor.logo && <img src={sponsor.logo} alt={sponsor.iconOnly ? "" : sponsor.name} className={`w-auto max-w-full object-contain ${badge ? "h-[48px]" : "h-[40px]"}`} />}
      {(sponsor.iconOnly || !sponsor.logo) && <span className="text-[26px] font-medium leading-[32px] tracking-[-0.022em]">{sponsor.name}</span>}
    </span>
  );
}

export default function SponsorOffer({ sponsor, placement, open, onClose, text = englishOffer }: {
  readonly sponsor: Sponsor;
  readonly placement: SponsorPlacement;
  readonly open: boolean;
  readonly onClose: () => void;
  readonly text?: OfferText;
}) {
  const { perk, offer, name } = sponsor;
  const [copied, setCopied] = useState(false);
  const sheet = useRef<HTMLDivElement>(null);
  const before = useRef<Element | null>(null);
  useEffect(() => {
    if (!open) setCopied(false);
  }, [open]);

  // ⌘K opens the app's search: the offer makes way instead of sitting under it
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const copy = async () => {
    if (!perk) return;
    try {
      await navigator.clipboard.writeText(perk.code);
      setCopied(true);
    } catch {
      setCopied(false); // the code is there to read
    }
  };
  const visit = () => {
    void copy();
    onClose();
  };

  const percent = perk && /^(\d+)% off$/.exec(perk.discount)?.[1];
  const [first, second] = perk
    ? [percent ? text("off", { percent }) : perk.discount, text("withCode", { code: perk.code })]
    : (offer?.headline ?? [name, ""]);
  // Headlines we translate follow the page; a sponsor's own English words keep their direction
  const own = perk ? {} : ({ dir: "ltr", lang: "en" } as const);

  return (
    <Dialog.Root open={open} onOpenChange={(next) => next || onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className={styles.dim} />
        <Dialog.Content
          ref={sheet}
          className={`${SITE_PORTAL} ${styles.sheet}`}
          {...(offer?.line ? {} : { "aria-describedby": undefined })}
          onOpenAutoFocus={(event) => {
            // The sheet itself: a ring around the close button would be the first thing anyone saw
            event.preventDefault();
            before.current = document.activeElement;
            sheet.current?.focus();
          }}
          onCloseAutoFocus={(event) => {
            // Back to where they were. Radix does this only for a Dialog.Trigger, and nothing here is one.
            event.preventDefault();
            if (before.current instanceof HTMLElement) before.current.focus({ preventScroll: true });
          }}
        >
          <div className={styles.head}>
            <p className="os-mono flex flex-1 items-center ps-[20px] text-[var(--muted)]">{text("sponsored")}</p>
            {sponsor.tier && (
              <TierTag tier={sponsor.tier} className="me-[12px] self-center">
                {text(sponsor.tier)}
              </TierTag>
            )}
            <Dialog.Close aria-label={text("close")} className={styles.close}>
              <CloseIcon className="size-[16px]" />
            </Dialog.Close>
          </div>

          <div className={`relative ${styles.main}`}>
            <Marks />
            <Logo sponsor={sponsor} />
            <Dialog.Title className={styles.headline} {...own}>
              {/* who it is from, for anyone who can't see the logo */}
              <span className="sr-only">{name}: </span>
              {first} <span className="os-accent inline-block">{second}</span>
            </Dialog.Title>
            {offer?.line && (
              <Dialog.Description dir="ltr" lang="en" className="pt-[12px] text-[16px] leading-[24px] text-[var(--muted)] [text-wrap:pretty]">
                {offer.line}
              </Dialog.Description>
            )}
          </div>

          {perk && (
            <div className="relative">
              <Marks />
              <button type="button" onClick={() => void copy()} aria-label={text("copyCode", { code: perk.code })} className={`-outline-offset-2! ${styles.code}`}>
                <span>
                  <bdi dir="ltr">{perk.code}</bdi>
                </span>
                <span className={`os-label ${copied ? "text-[var(--accent)]" : ""}`}>
                  {copied ? <CheckIcon className="size-[16px]" /> : <CopyIcon className="size-[16px]" />}
                  {copied ? text("copied") : text("copy")}
                </span>
              </button>
              <p role="status" className="sr-only">
                {copied ? text("copied") : ""}
              </p>
            </div>
          )}

          <div className={`relative ${styles.act}`}>
            <Marks />
            <a href={sponsorHref(sponsor, placement)} target="_blank" rel="sponsored noopener" onClick={visit} className={`os-btn os-btn--primary ${styles.go}`}>
              {perk ? text("copyAndVisit", { name }) : text("visit", { name })}
              <ExternalLink aria-hidden="true" strokeWidth={1.75} className="size-[16px] shrink-0" />
            </a>
          </div>

          <div className={`relative ${styles.foot}`}>
            <Marks />
            <p className="os-label text-[var(--muted)]">{text("sponsorLine")}</p>
            <Link href="/sponsor" onClick={onClose} className="os-btn os-btn--secondary os-btn--small shrink-0">
              {text("becomeSponsor")}
            </Link>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
