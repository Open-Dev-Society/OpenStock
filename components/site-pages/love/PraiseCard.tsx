// One card for everything people say: their words, then who and where. The whole card opens the original.
// Plain <img>: small pictures from other hosts at fixed sizes, nothing next/image may fetch.
/* eslint-disable @next/next/no-img-element */
import type { CSSProperties } from "react";

import type { Dealt, PraiseCardData } from "@/lib/praise-cards";
import styles from "./love.module.css";

export const XMark = ({ className = "size-4" }: { readonly className?: string }) => (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const PlayMark = () => (
  <span aria-hidden="true" className="relative grid size-12 place-items-center rounded-[var(--radius-pill)] bg-[var(--paper)] text-[var(--accent)]">
    <svg viewBox="0 0 16 16" fill="currentColor" className="size-5">
      <path d="M5 3.2v9.6L13 8 5 3.2Z" />
    </svg>
  </span>
);

export const Thumbnail = ({ card, className }: { readonly card: PraiseCardData; readonly className: string }) => (
  <span className={`relative grid aspect-video place-items-center overflow-hidden bg-[var(--surface)] ${className}`}>
    {card.thumbnail && <img src={card.thumbnail} alt="" width={480} height={360} loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />}
    <PlayMark />
  </span>
);

const languages = new Intl.DisplayNames("en", { type: "language" });

/**
 * What was said, in English first: our translation, what it was translated from, then the original. `lines` cuts a card
 * to that many lines (two for the original); without it all of it shows.
 */
export function Words({ card, lines }: { readonly card: PraiseCardData; readonly lines?: number }) {
  const cut = (most: number) => (lines === undefined ? {} : { className: styles.clamp, style: { "--lines": most } as CSSProperties });
  // A cut card closes up the blank lines, which would otherwise use up its few
  const tidy = (text = "") => (lines === undefined ? text : text.replace(/\n{2,}/g, "\n"));
  const original = (
    <span dir="auto" lang={card.lang} {...cut(card.translation ? 2 : (lines ?? 0))}>
      {card.title ?? tidy(card.text)}
    </span>
  );
  const weight = card.title ? "font-medium" : "";
  if (!card.translation) return <span className={`${styles.words} ${weight}`}>{original}</span>;
  return (
    <>
      <span dir="ltr" lang="en" className={`${styles.words} ${weight}`}>
        <span {...cut(lines ?? 0)}>{tidy(card.translation)}</span>
      </span>
      <span dir="ltr" className="block">
        <span className="os-mono block pb-1 text-[var(--accent)]">Translated from {languages.of(card.lang ?? "") ?? "the original"}</span>
        <span className={`${styles.words} ${styles.original}`}>{original}</span>
      </span>
    </>
  );
}

export function Who({ card }: { readonly card: PraiseCardData }) {
  return (
    <span className="flex min-w-0 items-center gap-3">
      {card.avatar ? (
        <img src={card.avatar} alt="" width={32} height={32} loading="lazy" decoding="async" className="size-8 shrink-0 rounded-[var(--radius-pill)] bg-[var(--surface)]" />
      ) : (
        <span aria-hidden="true" className="os-mono grid size-8 shrink-0 place-items-center rounded-[var(--radius-pill)] bg-[var(--control)] uppercase text-[var(--muted)]">
          {Array.from(card.name)[0]}
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="os-label block truncate">
          <bdi>{card.name}</bdi>
        </span>
        <span className="os-mono flex flex-wrap gap-x-3 text-[var(--muted)]">
          {card.meta.map((part) => (
            <span key={part} className="max-w-full truncate">
              <bdi dir="ltr">{part}</bdi>
            </span>
          ))}
        </span>
      </span>
      {card.onX && <XMark className="size-4 shrink-0 self-start text-[var(--muted)]" />}
    </span>
  );
}

function PraiseCard({ card, hidden, lines }: { readonly card: PraiseCardData; readonly hidden: boolean; readonly lines: number }) {
  return (
    <a href={card.href} rel="noopener" tabIndex={hidden ? -1 : undefined} className={styles.card}>
      {card.group === "video" && <Thumbnail card={card} className="-mx-4 -mt-4 border-b border-[var(--line)]" />}
      <Words card={card} lines={lines} />
      <span className="mt-auto block">
        <Who card={card} />
      </span>
    </a>
  );
}

/** One drifting column or row: its cards, then the same again for the loop, which only eyes and the pointer can find. */
export function Track({ cards, axis, reverse, seconds, start, lines }: {
  readonly cards: Dealt[];
  readonly axis: "x" | "y";
  readonly reverse: boolean;
  /** for each card to pass */ readonly seconds: number;
  /** how far into its loop it begins, 0 to 1 */ readonly start: number;
  readonly lines: number;
}) {
  const total = cards.length * seconds;
  return (
    <div data-track={axis} data-reverse={reverse ? "" : undefined} className={styles.track} style={{ "--dur": `${total}s`, "--start": `${-(total * start).toFixed(1)}s` } as CSSProperties}>
      {[false, true].map((copy) => (
        <ul key={String(copy)} aria-hidden={copy || undefined} className={`${styles.set} ${copy ? styles.copy : ""}`}>
          {cards.map(({ card, extra }) => (
            <li key={card.key} aria-hidden={extra || undefined} className={`${styles.item} ${extra ? styles.extra : ""}`}>
              <PraiseCard card={card} hidden={copy || extra} lines={lines} />
            </li>
          ))}
        </ul>
      ))}
    </div>
  );
}
