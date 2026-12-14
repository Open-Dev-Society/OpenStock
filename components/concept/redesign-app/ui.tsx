import type { ReactNode } from "react";
import { cx } from "@/components/concept/redesign-app/lib";

/** A card: a head row (title, a quiet line, an action at the end), then what the app shows. `yours` marks it rose. */
export function Card({ title, sub, action, id, yours, className, children }: {
  title: ReactNode;
  sub?: ReactNode;
  action?: ReactNode;
  id?: string;
  yours?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const headId = id ? `${id}-h` : undefined;
  return (
    <section id={id} aria-labelledby={headId} className={cx("fa-card flex flex-col", className)}>
      <div className="fa-card-head">
        <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3 gap-y-0.5">
          <h2 id={headId} className={cx("fa-card-title", yours && "fa-yours")}>{title}</h2>
          {sub && <p className="fa-card-sub min-w-0">{sub}</p>}
        </div>
        {action}
      </div>
      <div className="min-w-0 flex-1">{children}</div>
    </section>
  );
}

/** Day change. Direction never rides on colour alone: an arrow and the sign carry it too. */
export function Change({ value, className }: { value?: number | null; className?: string }) {
  if (value == null || !Number.isFinite(value)) return <span className={cx("fa-chg is-flat", className)}>—</span>;
  if (value === 0) return <span className={cx("fa-chg is-flat", className)}>0.00%</span>;
  const up = value > 0;
  return (
    <span className={cx("fa-chg", !up && "is-down", className)}>
      <span aria-hidden="true" className="text-[9px]">{up ? "▲" : "▼"}</span>
      {up ? "+" : "−"}
      {Math.abs(value).toFixed(2)}%
    </span>
  );
}

export function Empty({ title, body, children }: { title: ReactNode; body?: ReactNode; children?: ReactNode }) {
  return (
    <div className="fa-empty">
      <h3>{title}</h3>
      {body && <p>{body}</p>}
      {children && <div className="mt-1 flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

/** Rows standing in while a list streams in. */
export function RowsSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <ul className="fa-rows" aria-busy="true">
      {Array.from({ length: rows }, (_, i) => (
        <li key={i} className="flex h-11 items-center gap-3 px-3.5">
          <span className="fa-skel size-7" />
          <span className="fa-skel h-3 flex-1" />
          <span className="fa-skel h-3 w-16" />
        </li>
      ))}
    </ul>
  );
}

/** A company logo in a small well, or its first letter. */
export function Logo({ src, symbol, className }: { src?: string | null; symbol: string; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <span className={cx("fa-logo", className)} aria-hidden="true">{src ? <img src={src} alt="" /> : symbol.replace(/^[^A-Z0-9]+/i, "")[0]}</span>
  );
}
