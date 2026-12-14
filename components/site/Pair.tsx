import type { CSSProperties, ReactNode } from "react";

/* Two comic panels on a slanted 24px gutter (stacked on phones). `split` is the two widths in the source's
   1199-wide pair (they overlap along the slant). `fill` gives one panel the off-black ground; `tone` puts halftone
   dots in an empty corner of one panel. */
export default function Pair({
  left,
  right,
  split = [646, 553],
  lean = "fwd",
  fill,
  tone,
  className = "",
}: {
  left: ReactNode;
  right: ReactNode;
  split?: [number, number];
  lean?: "fwd" | "back";
  fill?: "left" | "right";
  tone?: { side: "left" | "right"; corner: "bl" | "tr" };
  className?: string;
}) {
  const total = split[0] + split[1];
  const style = { ["--a" as string]: split[0] / total, ["--b" as string]: split[1] / total } as CSSProperties;
  const panel = (side: "left" | "right", body: ReactNode) => (
    <div className={side === "left" ? "sp-l" : "sp-r"}>
      <div className={`sp-in ${fill === side ? "fill" : ""}`}>
        {tone?.side === side && <div className={`ok-halftone ok-halftone-${tone.corner}`} aria-hidden="true" />}
        <div className="sp-body">{body}</div>
      </div>
    </div>
  );
  return (
    <div className={`sp ${className}`} data-lean={lean} style={style}>
      {panel("left", left)}
      {panel("right", right)}
    </div>
  );
}
