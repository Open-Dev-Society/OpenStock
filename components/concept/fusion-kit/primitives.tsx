import type { AnchorHTMLAttributes, CSSProperties, HTMLAttributes, ReactNode } from "react";
import { Rosette } from "@/components/concept/fusion-kit/Guilloche";

// The kit's small pieces. Each is its fusion.css class with a name; className adds to it, as on any element.

type Box = HTMLAttributes<HTMLElement> & { className?: string; children?: ReactNode };
const cx = (...c: Array<string | false | undefined>) => c.filter(Boolean).join(" ");

/** Display type in Mona Sans, widened. size "h1" (hero), "h2" (section), "close" (closing call), "title" (panel). */
export function Heading({ as: Tag = "h2", size = "h2", className, ...rest }: Box & { as?: "h1" | "h2" | "h3" | "p"; size?: "h1" | "h2" | "close" | "title" }) {
  const cls = { h1: "ok-h1", h2: "ok-h2", close: "ok-h2-close", title: "ok-title" }[size];
  return <Tag className={cx(cls, className)} {...rest} />;
}

/** The signed clause of a heading: Newsreader italic in teal, as opendevsociety.org signs its headlines. */
export function Accent({ children }: { children: ReactNode }) {
  return <span className="ok-accent">{children}</span>;
}

/** The small mono label over a heading. `live` adds a slow blinking teal square (still under reduced motion). */
export function Kicker({ live, className, children }: { live?: boolean; className?: string; children: ReactNode }) {
  return (
    <p className={cx("ok-chip flex items-center gap-2", live ? "text-[var(--accent)]" : "text-[var(--muted)]", className)}>
      {live && <span className="ok-live" aria-hidden="true" />}
      {children}
    </p>
  );
}

/** The lede under a heading. */
export function Lede({ className, ...rest }: Box) {
  return <p className={cx("ok-lead", className)} {...rest} />;
}

/** A certificate serial ("No. OS 000 001"): tiny tracked mono. */
export function Serial({ className, children }: { className?: string; children: ReactNode }) {
  return <span className={cx("ok-serial", className)}>{children}</span>;
}

/** A price or count in tabular mono. `move` colours it as a market move (up green, down vermilion; keep the sign). */
export function Num({ move, className, children }: { move?: "up" | "down"; className?: string; children: ReactNode }) {
  return <span className={cx("ok-num", move === "up" && "ok-up", move === "down" && "ok-down", className)}>{children}</span>;
}

/**
 * A page button, softly rounded. "cobalt" (or "accent") is the teal call to action, "dark" the ink one, "light" the
 * paper one; on a dark band, "bright" (light teal) and "ghost" (outline). Renders an <a>; internal links (/sign-up, /love, /sponsor…) are plain paths.
 */
export function Button({ variant = "light", className, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { variant?: "dark" | "light" | "cobalt" | "accent" | "bright" | "ghost" }) {
  return <a className={cx("ok-btn", `ok-btn-${variant}`, className)} {...rest} />;
}

/** A sheet of certificate paper: square, a fine double rule in the frame ink. `fill`: the recessed ground. Page chrome. */
export function Panel({ fill, className, children, ...rest }: Box & { fill?: boolean }) {
  return (
    <div className={cx("ok-panel", fill && "ok-panel-fill", className)} {...rest}>
      {children}
    </div>
  );
}

/** The hero certificate: a guilloche border band around a double-ruled sheet. */
export function Certificate({ className, innerClassName, children }: { className?: string; innerClassName?: string; children: ReactNode }) {
  return (
    <div className={cx("ok-cert", className)}>
      <div className={cx("ok-cert-in", innerClassName)}>{children}</div>
    </div>
  );
}

/** Product UI: a paper card, softly rounded, with a hairline ring and a soft drop. What the app itself would show. */
export function ProductCard({ className, cardClassName, children, ...rest }: Box & { cardClassName?: string }) {
  return (
    <div className={cx("po-mat", className)} {...rest}>
      <div className={cx("po-card", cardClassName)}>{children}</div>
    </div>
  );
}

/** A large tabular figure in teal mono ($0, 15%, 320). */
export function DotFigure({ className, ...rest }: Box) {
  return <p className={cx("ok-figure", className)} {...rest} />;
}
/** The same figure under its new name. */
export const Figure = DotFigure;

/**
 * A rubber stamp in rose ink, set on something of yours at the moment it happens ("Sent", "Starred"). Place it with
 * absolute offsets on a relative parent; `note` is a small second line (a time). Decorative: say it in text too.
 */
export function Stamp({ className, style, note, children }: { className?: string; style?: CSSProperties; note?: ReactNode; children: ReactNode }) {
  return (
    <span className={cx("ok-stamp", className)} style={style} aria-hidden="true">
      {children}
      {note && <small>{note}</small>}
    </span>
  );
}
/** @deprecated the comic sound effect is gone; Sfx renders a Stamp. */
export const Sfx = Stamp;

/** A faint guilloche rosette breaking out of a sheet's corner: bl (bottom left) or tr (top right). First child of a relative box. */
export function Halftone({ corner }: { corner: "bl" | "tr" }) {
  return (
    <div className={`ok-ornament ok-ornament-${corner}`} aria-hidden="true">
      <Rosette rings={2} />
    </div>
  );
}
/** The same ornament under its new name. */
export const Ornament = Halftone;
