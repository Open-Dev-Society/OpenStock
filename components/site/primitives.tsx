import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { AnchorHTMLAttributes, CSSProperties, HTMLAttributes, ReactNode } from "react";

// The kit's small pieces. Each is its site.css class with a name; className adds to it, as on any element.

type Box = HTMLAttributes<HTMLElement> & { className?: string; children?: ReactNode };
export const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");

/** Bebas display type, uppercase. size "h1" (hero), "h2" (section), "title" (panel). */
export function Heading({ as: Tag = "h2", size = "h2", className, ...rest }: Box & { as?: "h1" | "h2" | "h3" | "p"; size?: "h1" | "h2" | "title" }) {
  const cls = { h1: "ok-h1", h2: "ok-h2", title: "ok-title" }[size];
  return <Tag className={cx(cls, className)} {...rest} />;
}

/** The emerald words in a heading. */
export function Accent({ children }: { children: ReactNode }) {
  return <span className="ok-accent">{children}</span>;
}

/** The small mono label over a heading. `live` turns it emerald with a blinking square light. */
export function Kicker({ live, className, children }: { live?: boolean; className?: string; children: ReactNode }) {
  return (
    <p className={cx("ok-chip flex items-center gap-2", live ? "!text-[var(--accent)]" : "!text-[var(--muted)]", className)}>
      {live && <span className="ok-live" aria-hidden="true" />}
      {children}
    </p>
  );
}

/** The mono lede under a heading. */
export function Lede({ className, ...rest }: Box) {
  return <p className={cx("ok-lead", className)} {...rest} />;
}

/** The arrow after a link: up-right for one that leaves the site, right for one that stays. An icon, never a text glyph. */
export function LinkArrow({ external, className }: { external?: boolean; className?: string }) {
  const Icon = external ? ArrowUpRight : ArrowRight;
  return <Icon aria-hidden strokeWidth={2} className={cx("size-[1em] shrink-0", className)} />;
}

/**
 * A page button: a 1px rule and a hard shadow down-left. "accent" (emerald, the one call to action), "light" (white)
 * or "dark" (black). Internal paths render a next/link; http links open in a new tab. `arrow` (default on) ends it
 * with LinkArrow.
 */
export function Button({ variant = "light", arrow = true, className, href, children, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; variant?: "accent" | "light" | "dark"; arrow?: boolean }) {
  const cls = cx("ok-btn", `ok-btn-${variant}`, className);
  const external = href.startsWith("http");
  const body = <>{children}{arrow && <LinkArrow external={external} />}</>;
  if (external) return <a href={href} target="_blank" rel="noreferrer" className={cls} {...rest}>{body}</a>;
  return <Link href={href} className={cls} {...rest}>{body}</Link>;
}

/** A square comic panel (2px rule, no radius). `fill`: the off-black ground. Page chrome, never product UI. */
export function Panel({ fill, className, children, ...rest }: Box & { fill?: boolean }) {
  return (
    <div className={cx("ok-panel", fill && "ok-panel-fill", className)} {...rest}>
      {children}
    </div>
  );
}

/**
 * Square cells sharing 2px rules, like the source's listing board: one column on phones, `cols` (2, 3 or 4) from
 * 1024px (2 from 640px). Children are the cells; give a cell className "fill" for the off-black ground.
 */
export function Board({ cols = 3, className, children, ...rest }: Box & { cols?: 2 | 3 | 4 }) {
  return (
    <div className={cx("ok-board", className)} data-cols={cols} {...rest}>
      {children}
    </div>
  );
}

/**
 * The hero's slanted comic panel: square, ruled, one edge cut on a slant. `cut` "bottom" slants the foot (a panel
 * above another), "top" and "top-rev" slant the head (a panel below one).
 */
export function Slant({ cut = "bottom", fill, className, innerClassName, children }: { cut?: "bottom" | "top" | "top-rev"; fill?: boolean; className?: string; innerClassName?: string; children: ReactNode }) {
  return (
    <div className={cx("ok-slant", className)} data-cut={cut}>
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

/** A Doto dot-matrix figure in emerald ($0, 15%, 13,000+). */
export function DotFigure({ className, ...rest }: Box) {
  return <p className={cx("ok-figure", className)} {...rest} />;
}

/** A Doto sound effect set on a panel at the moment of action ("SENT!"), tilted. Place it with absolute offsets. Decorative. */
export function Sfx({ className, style, children }: { className?: string; style?: CSSProperties; children: ReactNode }) {
  return (
    <span className={cx("ok-sfx", className)} style={style} aria-hidden="true">
      {children}
    </span>
  );
}

/** Halftone dots fading out of a panel corner: bl (bottom left) or tr (top right). Put it first in a relative panel. */
export function Halftone({ corner }: { corner: "bl" | "tr" }) {
  return <div className={`ok-halftone ok-halftone-${corner}`} aria-hidden="true" />;
}
