import { useId, type ReactNode } from "react";

// Engraved banknote line-work, generated. A ring is one closed curve r(θ) = R + A·sin(Nθ), drawn K times, each copy
// turned a fraction of one wave, so the copies weave into a lattice. One <path> per ring plus <use> copies keeps the
// markup small. Strokes are currentColor: colour a rosette with a text token (text-[var(--accent)]).

type Ring = { r: number; a: number; n: number; k: number; w?: number };

// The medallion, from the rim in: a fine rope rim, a wide open lattice, a narrow inner rope. viewBox -100..100. The
// centre (inside r 46) is left clear for a figure.
const MEDALLION: Ring[] = [
  { r: 91, a: 4.5, n: 44, k: 4, w: 0.6 },
  { r: 70, a: 13, n: 16, k: 7, w: 0.6 },
  { r: 51, a: 3.5, n: 36, k: 3, w: 0.6 },
];
const RULES = [98, 84, 56, 47];

const ringPath = ({ r, a, n }: Ring) => {
  const steps = n * 10;
  let d = "";
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const rr = r + a * Math.sin(n * t);
    d += `${i ? "L" : "M"}${(rr * Math.cos(t)).toFixed(2)} ${(rr * Math.sin(t)).toFixed(2)}`;
  }
  return `${d}Z`;
};
const PATHS = MEDALLION.map(ringPath);

/**
 * A guilloche rosette: the engraved medallion of a share certificate. `children` sit in its centre (a figure, "$0").
 * Size it with className (w-*, h-*); it is square. `rings` keeps only the outer n rings (a lighter corner ornament).
 */
export function Rosette({ className = "", rings = MEDALLION.length, label, children }: { className?: string; rings?: number; label?: string; children?: ReactNode }) {
  const keep = MEDALLION.slice(0, rings);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <div className={`relative aspect-square ${className}`}>
      <svg viewBox="-100 -100 200 200" className="absolute inset-0 h-full w-full" fill="none" stroke="currentColor" aria-hidden={label ? undefined : true} role={label ? "img" : undefined} aria-label={label}>
        {RULES.filter((r) => r >= keep[keep.length - 1].r - keep[keep.length - 1].a - 6).map((r) => (
          <circle key={r} r={r} strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
        ))}
        {keep.map((ring, i) => {
          const id = `ok-ring-${uid}-${i}`;
          const turn = 360 / ring.n / ring.k;
          return (
            <g key={id} strokeWidth={ring.w} vectorEffect="non-scaling-stroke">
              <path id={id} d={PATHS[i]} vectorEffect="non-scaling-stroke" />
              {Array.from({ length: ring.k - 1 }, (_, c) => (
                <use key={c} href={`#${id}`} transform={`rotate(${((c + 1) * turn).toFixed(3)})`} />
              ))}
            </g>
          );
        })}
      </svg>
      {children && <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{children}</div>}
    </div>
  );
}
