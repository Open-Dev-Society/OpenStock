import type { AnchorHTMLAttributes, CSSProperties, HTMLAttributes, ReactNode } from "react";

// The kit's small pieces. Each is its fusion.css class with a name; className adds to it, as on any element.

type Box = HTMLAttributes<HTMLElement> & { className?: string; children?: ReactNode };
const cx = (...c: Array<string | false | undefined>) => c.filter(Boolean).join(" ");

/** Bebas display type, uppercase and black. size "h1" (hero), "h2" (section), "close" (closing call), "title" (panel). */
export function Heading({ as: Tag = "h2", size = "h2", className, ...rest }: Box & { as?: "h1" | "h2" | "h3" | "p"; size?: "h1" | "h2" | "close" | "title" }) {
  const cls = { h1: "ok-h1", h2: "ok-h2", close: "ok-h2-close", title: "ok-title" }[size];
  return <Tag className={cx(cls, className)} {...rest} />;
}

/** The cobalt word in a heading. */
export function Accent({ children }: { children: ReactNode }) {
  return <span className="ok-accent">{children}</span>;
}

/** The mono lede under a heading (JetBrains-style mono, black). */
export function Lede({ className, ...rest }: Box) {
  return <p className={cx("ok-lead", className)} {...rest} />;
}

/** A page button: square-ish, black rule, hard shadow down-left. dark, light, or cobalt (the accent). Renders an <a>. */
export function Button({ variant = "light", className, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { variant?: "dark" | "light" | "cobalt" }) {
  return <a className={cx("ok-btn", `ok-btn-${variant}`, className)} {...rest} />;
}

/** A square black comic panel (2px rule, no radius). fill: the grey panel ground. Page chrome, never product UI. */
export function Panel({ fill, className, children, ...rest }: Box & { fill?: boolean }) {
  return (
    <div className={cx("ok-panel", fill && "ok-panel-fill", className)} {...rest}>
      {children}
    </div>
  );
}

/** Product UI: a white rounded card on a pale cobalt mat. Everything the app itself would show goes in one. */
export function ProductCard({ className, cardClassName, children, ...rest }: Box & { cardClassName?: string }) {
  return (
    <div className={cx("po-mat", className)} {...rest}>
      <div className={cx("po-card", cardClassName)}>{children}</div>
    </div>
  );
}

/** A Doto dot-matrix figure in cobalt ($0, 15%, 320). */
export function DotFigure({ className, ...rest }: Box) {
  return <p className={cx("ok-figure", className)} {...rest} />;
}

/** A Doto sound effect set on a panel at the moment of action ("DING!"), tilted. Place it with absolute offsets. */
export function Sfx({ className, style, children }: { className?: string; style?: CSSProperties; children: ReactNode }) {
  return (
    <span className={cx("ok-sfx ok-sfx-tag", className)} style={style} aria-hidden="true">
      {children}
    </span>
  );
}

/** Halftone dots fading out of a panel corner: bl (bottom left) or tr (top right). Put it first in a relative panel. */
export function Halftone({ corner }: { corner: "bl" | "tr" }) {
  return <div className={`ok-halftone ok-halftone-${corner}`} aria-hidden="true" />;
}
