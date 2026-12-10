import type { ReactNode } from "react";
import { Halftone } from "@/components/concept/fusion-kit/primitives";
import { cx } from "@/components/concept/redesign-app/lib";

/** A section's head on the page: Bebas title, a quiet line under it, an action at the end. */
export function SectionHead({ title, sub, action, id, as: Tag = "h2" }: { title: ReactNode; sub?: ReactNode; action?: ReactNode; id?: string; as?: "h2" | "h3" }) {
  return (
    <div className="fa-sec">
      <div className="min-w-0">
        <Tag id={id} className="fa-title">{title}</Tag>
        {sub && <p className="ok-meta mt-1.5">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

/** A section: its head, then the product card holding what the app shows. */
export function Block({ title, sub, action, id, className, cardClassName, children }: {
  title: ReactNode;
  sub?: ReactNode;
  action?: ReactNode;
  id?: string;
  className?: string;
  cardClassName?: string;
  children: ReactNode;
}) {
  const headId = id ? `${id}-h` : undefined;
  return (
    <section id={id} aria-labelledby={headId} className={cx("min-w-0 scroll-mt-28", className)}>
      <SectionHead id={headId} title={title} sub={sub} action={action} />
      <div className="po-mat">
        <div className={cx("po-card overflow-hidden", cardClassName)}>{children}</div>
      </div>
    </section>
  );
}

/** Day change as a pill. Direction never rides on colour alone: an arrow and the sign carry it too. */
export function Change({ value, className }: { value?: number | null; className?: string }) {
  if (value == null || !Number.isFinite(value)) return <span className={cx("fa-chg is-flat", className)}>—</span>;
  if (value === 0) return <span className={cx("fa-chg is-flat", className)}>0.00%</span>;
  const up = value > 0;
  return (
    <span className={cx("fa-chg", !up && "is-down", className)}>
      <span aria-hidden="true">{up ? "▲" : "▼"}</span>
      {up ? "+" : "−"}
      {Math.abs(value).toFixed(2)}%
    </span>
  );
}

/** Page-layer empty state: a square black panel, halftone in a corner, Bebas line, and what to do next. */
export function EmptyPanel({ title, body, children, className }: { title: ReactNode; body?: ReactNode; children?: ReactNode; className?: string }) {
  return (
    <div className={cx("ok-panel ok-panel-fill flex flex-col items-start gap-3 !p-6", className)}>
      <Halftone corner="tr" />
      <h3 className="ok-title relative">{title}</h3>
      {body && <p className="ok-body relative max-w-[460px]">{body}</p>}
      {children && <div className="relative mt-1 flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

/** Rows standing in while a list streams in. */
export function RowsSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div aria-busy="true">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="po-row flex items-center gap-3 px-4 py-3.5">
          <span className="fa-skel size-9 !rounded-[10px]" />
          <span className="fa-skel h-3.5 flex-1" />
          <span className="fa-skel h-3.5 w-20" />
        </div>
      ))}
    </div>
  );
}

/** A company logo in a soft well, or its first letter in Doto. */
export function Logo({ src, symbol, className }: { src?: string | null; symbol: string; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <span className={cx("fa-logo", className)} aria-hidden="true">{src ? <img src={src} alt="" /> : symbol.replace(/^[^A-Z0-9]+/i, "")[0]}</span>
  );
}
