// The ticker tape: a dark band of symbols, prices and moves that runs right to left (still under reduced motion,
// paused on hover). The list is drawn twice so the loop has no seam. Callers pass illustrative values and say so.

export type Tick = { sym: string; price: string; move: string };

export default function Ticker({ items, label = "Illustrative", className = "" }: { items: Tick[]; label?: string; className?: string }) {
  const row = (copy: number) =>
    items.map((t) => {
      const up = !t.move.trim().startsWith("−") && !t.move.trim().startsWith("-");
      return (
        <li key={`${copy}-${t.sym}`} className="ok-ticker-item" aria-hidden={copy > 0 || undefined}>
          <b>{t.sym}</b>
          <span className="px">{t.price}</span>
          <span className={up ? "up" : "dn"}>
            {up ? "▲" : "▼"} {t.move.replace(/^[+−-]/, "")}
          </span>
        </li>
      );
    });
  return (
    <div className={`ok-ticker ${className}`} role="region" aria-label={`Ticker tape, ${label.toLowerCase()} prices`}>
      <p className="ok-ticker-label">
        <span className="ok-live" aria-hidden="true" />
        {label}
      </p>
      <ul className="ok-ticker-track">
        {row(0)}
        {row(1)}
      </ul>
    </div>
  );
}
