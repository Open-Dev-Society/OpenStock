import Link from "next/link";
import type { ReactNode } from "react";

/** A grid cell that is one link. Its focus ring sits inside, so the neighbouring cells don't cover it. */
export function CellLink({ href, title, className = "", children }: { href: string; title?: string; className?: string; children: ReactNode }) {
  const look = `os-row-hover group flex h-full flex-col gap-2 p-[var(--cell)] !-outline-offset-2 active:bg-[var(--tint-strong)] ${className}`;
  return href.startsWith("http") ? (
    <a href={href} title={title} rel="noopener" className={look}>{children}</a>
  ) : (
    <Link href={href} title={title} className={look}>{children}</Link>
  );
}

/**
 * A ruled grid of <li> cells. Each cell draws its right and bottom line and the outermost ones are clipped, so the
 * page's rails show through and a short last row stays empty. `flush`: no top line, for a grid under something ruled.
 */
export function CellGrid({ label, flush = false, columns, className = "", children }: { label?: string; flush?: boolean; columns: string; className?: string; children: ReactNode }) {
  return (
    <div className={`os-container os-rule-b overflow-hidden ${flush ? "" : "os-rule-t"} ${className}`}>
      <ul aria-label={label} className={`-mb-px -mr-px grid [&>li]:min-w-0 [&>li]:border-b [&>li]:border-r [&>li]:border-[var(--line)] ${columns}`}>{children}</ul>
    </div>
  );
}
