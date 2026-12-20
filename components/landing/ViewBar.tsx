import type { ReactNode } from "react";

/** The strip along the top of every view: where you are, and one thing on the right. */
export function ViewBar({ left, children }: { readonly left: string; readonly children?: ReactNode }) {
  return (
    <div className="os-mono flex h-12 shrink-0 items-center justify-between gap-4 border-b border-[var(--line)] px-[var(--cell)] text-[var(--muted)]">
      <p className="truncate">{left}</p>
      {children}
    </div>
  );
}
