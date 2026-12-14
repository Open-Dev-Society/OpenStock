import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { AnchorHTMLAttributes, CSSProperties, HTMLAttributes, ReactNode } from "react";

// The kit's small pieces. Each is its site.css class with a name; className adds to it, as on any element.

type Box = HTMLAttributes<HTMLElement> & { className?: string; children?: ReactNode };
export const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

/** A heading in the site face, sentence case. size "h1" (hero), "h2" (section), "title" (panel). */
export function Heading({ as: Tag = "h2", size = "h2", className, ...rest }: Box & { as?: "h1" | "h2" | "h3" | "p"; size?: "h1" | "h2" | "title" }) {
  const cls = { h1: "ok-h1", h2: "ok-h2", title: "ok-title" }[size];
  return <Tag className={cx(cls, className)} {...rest} />;
}

/** The emerald words in a heading. */
export function Accent({ children }: { children: ReactNode }) {
  return <span className="ok-accent">{children}</span>;
}

/** The small label over a heading. `live` turns it emerald with a status dot. */
export function Kicker({ live, className, children }: { live?: boolean; className?: string; children: ReactNode }) {
  return (
    <p className={cx("ok-chip flex items-center gap-2", live ? "!text-[var(--accent)]" : "!text-[var(--muted)]", className)}>
      {live && <span className="ok-live" aria-hidden="true" />}
      {children}
    </p>
  );
}

/** The lede under a heading. */
export function Lede({ className, ...rest }: Box) {
  return <p className={cx("ok-lead", className)} {...rest} />;
}

/** The arrow after a link: up-right for one that leaves the site, right for one that stays. An icon, never a text glyph. */
export function LinkArrow({ external, className }: { external?: boolean; className?: string }) {
  const Icon = external ? ArrowUpRight : ArrowRight;
  return <Icon aria-hidden strokeWidth={2} className={cx("size-[1em] shrink-0", className)} />;
}

/**
 * A page button. "accent" is the filled emerald call to action; "outline" (and the old names "light" and "dark") is
 * the quiet outline. `size` "sm" for headers and gutters. `icon` goes before the label (a lucide icon). Internal paths
 * render a next/link, http links open in a new tab, mailto links stay plain. `arrow` (default on) ends it with LinkArrow.
 */
export function Button({ variant = "outline", size, icon, arrow = true, className, href, children, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; variant?: "accent" | "outline" | "light" | "dark"; size?: "sm"; icon?: ReactNode; arrow?: boolean }) {
  const cls = cx("ok-btn", `ok-btn-${variant}`, className);
  const external = href.startsWith("http");
  const body = <>{icon}{children}{arrow && <LinkArrow external={external} />}</>;
  if (external) return <a href={href} target="_blank" rel="noreferrer" className={cls} data-size={size} {...rest}>{body}</a>;
  if (href.startsWith("mailto:")) return <a href={href} className={cls} data-size={size} {...rest}>{body}</a>;
  return <Link href={href} className={cls} data-size={size} {...rest}>{body}</Link>;
}

/** A card: a hairline and the site radius. `fill`: the off-black ground. */
export function Panel({ fill, className, children, ...rest }: Box & { fill?: boolean }) {
  return (
    <div className={cx("ok-panel", fill && "ok-panel-fill", className)} {...rest}>
      {children}
    </div>
  );
}

/**
 * Cells in one card, split by hairlines: one column on phones, `cols` (2, 3 or 4) from 1024px (2 from 640px).
 * Children are the cells; give a cell className "fill" for the off-black ground.
 */
export function Board({ cols = 3, className, children, ...rest }: Box & { cols?: 2 | 3 | 4 }) {
  return (
    <div className={cx("ok-board", className)} data-cols={cols} {...rest}>
      {children}
    </div>
  );
}

/** A card with an inner padded box (the old slanted panel, no longer cut). Prefer Panel in new code; `cut` is ignored. */
export function Slant({ fill, className, innerClassName, children }: { cut?: "bottom" | "top" | "top-rev"; fill?: boolean; className?: string; innerClassName?: string; children: ReactNode }) {
  return (
    <div className={cx("ok-slant", className)}>
      <div className={cx("ok-slant-in", fill && "fill", innerClassName)}>{children}</div>
    </div>
  );
}

/** Product UI: a dark rounded card on the emerald mat. Everything the app itself would show goes in one. */
export function ProductCard({ className, cardClassName, children, ...rest }: Box & { cardClassName?: string }) {
  return (
    <div className={cx("po-mat", className)} {...rest}>
      <div className={cx("po-card", cardClassName)}>{children}</div>
    </div>
  );
}

/** A big figure ($0, 15%, 13,000+): the site face, semibold, tabular. */
export function DotFigure({ className, ...rest }: Box) {
  return <p className={cx("ok-figure", className)} {...rest} />;
}

/** @deprecated Retired with the comic look; renders nothing. Remove it from pages. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- retired prop, kept so old call sites compile
export function Sfx(_: { className?: string; style?: CSSProperties; children?: ReactNode }) {
  return null;
}

/** @deprecated Retired with the comic look; renders nothing. Remove it from pages. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- retired prop, kept so old call sites compile
export function Halftone(_: { corner?: "bl" | "tr" }) {
  return null;
}
