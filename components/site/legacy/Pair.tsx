import type { CSSProperties, ReactNode } from "react";

/* Two cards side by side from 1024px, stacked on phones. `split` is their width ratio; `fill` gives one the
   off-black ground. `lean` and `tone` are retired (ignored): remove them from pages. */
export default function Pair({
  left,
  right,
  split = [646, 553],
  fill,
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
        <div className="sp-body">{body}</div>
      </div>
    </div>
  );
  return (
    <div className={`sp ${className}`} style={style}>
      {panel("left", left)}
      {panel("right", right)}
    </div>
  );
}
