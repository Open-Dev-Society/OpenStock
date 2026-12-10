import type { CSSProperties, ReactNode } from "react";

/* Two comic panels on a slanted 24px gutter (stacked on phones). `split` is the two
   widths in the system's 1199-wide pair (they overlap along the slant). */
export default function Pair({
  left,
  right,
  split = [646, 553],
  lean = "fwd",
  fill,
  dark,
  tone,
  className = "",
}: {
  left: ReactNode;
  right: ReactNode;
  split?: [number, number];
  lean?: "fwd" | "back";
  fill?: "left" | "right";
  dark?: "left" | "right";
  /** a halftone in an empty corner of one panel */
  tone?: { side: "left" | "right"; corner: "bl" | "tr" };
  className?: string;
}) {
  const total = split[0] + split[1];
  const dots = (side: "left" | "right") =>
    tone?.side === side ? <div className={`ok-halftone ok-halftone-${tone.corner}`} aria-hidden="true" /> : null;
  const style = { ["--a" as string]: split[0] / total, ["--b" as string]: split[1] / total } as CSSProperties;
  return (
    <div className={`sp ${className}`} data-lean={lean} style={style}>
      <div className="sp-l">
        <div className={`sp-in ${fill === "left" ? "fill" : ""} ${dark === "left" ? "!bg-black" : ""}`}>
          {dots("left")}
          <div className="sp-body">{left}</div>
        </div>
      </div>
      <div className="sp-r">
        <div className={`sp-in ${fill === "right" ? "fill" : ""} ${dark === "right" ? "!bg-black" : ""}`}>
          {dots("right")}
          <div className="sp-body">{right}</div>
        </div>
      </div>
    </div>
  );
}
