// The drawing board: the numbered divider, the headings, the marks where lines cross and the ASCII texture.

import type { ReactNode } from "react";

import { Reveal } from "./reveal";

const two = (value: number) => String(value).padStart(2, "0");

/** A small "+" where two lines cross. Place it with left/right/top/bottom classes; its centre sits on that corner. */
export function Mark({ className = "" }: { readonly className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 13 13" className={`pointer-events-none absolute z-[1] size-[13px] text-[var(--ink)] ${className}`}>
      <path d="M6.5 1v11M1 6.5h11" stroke="currentColor" />
    </svg>
  );
}

/** The first thing in every numbered section: a ruled row with "[ 02 / 07 ] · Features" and the accent tick on the left rail. */
export function SectionDivider({ index, label, total }: { readonly index: number; readonly label: string; /** how many numbered sections this page has */ readonly total: number }) {
  return (
    <div className="os-container os-rule-t os-rule-b flex h-12 items-center pl-[var(--cell)] min-[996px]:h-16">
      <Reveal as="span" kind="draw-y" className="absolute left-0 top-1/2 -mt-2 h-4 w-0.5 bg-[var(--accent)]" />
      <Mark className="-left-1.5 -top-[7px]" />
      <Mark className="-right-1.5 -top-[7px]" />
      <Mark className="-bottom-[7px] -left-1.5" />
      <Mark className="-bottom-[7px] -right-1.5" />
      <p className="os-mono text-[var(--muted)]">
        [ <span className="text-[var(--accent)]">{two(index)}</span> / {two(total)} ] · {label}
      </p>
    </div>
  );
}

/** A section's h2: ink, with its last words in the accent. */
export function SectionHeading({ children, accent, className = "" }: { readonly children: ReactNode; readonly accent: string; readonly className?: string }) {
  return (
    <Reveal as="h2" className={`os-h2 ${className}`}>
      {children} <span className="os-accent">{accent}</span>
    </Reveal>
  );
}

const GLYPHS = [" ", ".", ":", "-", "=", "+"] as const;
/** A field of characters in the accent, thinning toward one side. Decorative; its parent is relative and clips it. */
export function AsciiField({ columns = 48, rows = 16, fade = "right", className = "" }: { readonly columns?: number; readonly rows?: number; readonly fade?: "left" | "right" | "up" | "down"; readonly className?: string }) {
  const lines = Array.from({ length: rows }, (_, y) =>
    Array.from({ length: columns }, (_, x) => {
      const along = { right: 1 - x / columns, left: x / columns, up: y / rows, down: 1 - y / rows }[fade];
      const wave = (Math.sin(x * 0.42 + y * 0.9) + Math.sin(x * 0.17 - y * 0.6) + 2) / 4;
      return GLYPHS[Math.max(0, Math.min(5, Math.floor(wave * along * 7.5)))];
    }).join(""),
  );
  return (
    <pre aria-hidden="true" className={`pointer-events-none select-none overflow-hidden font-[family-name:var(--font-mono)] text-[length:var(--text-small)] leading-4 text-[var(--accent)] opacity-40 ${className}`}>
      {lines.join("\n")}
    </pre>
  );
}
