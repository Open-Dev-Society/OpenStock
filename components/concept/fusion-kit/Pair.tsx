import type { CSSProperties, ReactNode } from "react";
import { Halftone } from "@/components/concept/fusion-kit/primitives";

/* Two sheets of one certificate, joined by a perforated seam like a cheque and its counterfoil (stacked on phones,
   the seam across). `split` is the two widths' ratio. `fill` gives one sheet the recessed ground, `dark` the dark
   band; `tone` puts a faint rosette in a corner of one sheet. `lean` is accepted and ignored (there is no slant). */
export default function Pair({
  left,
  right,
  split = [646, 553],
  fill,
  dark,
  tone,
  className = "",
}: {
  left: ReactNode;
  right: ReactNode;
  split?: [number, number];
  /** @deprecated no effect: the comic slant is gone */
  lean?: "fwd" | "back";
  fill?: "left" | "right";
  dark?: "left" | "right";
  tone?: { side: "left" | "right"; corner: "bl" | "tr" };
  className?: string;
}) {
  const style = { ["--a" as string]: `${split[0]}fr`, ["--b" as string]: `${split[1]}fr` } as CSSProperties;
  const sheet = (side: "left" | "right", body: ReactNode) => (
    <div className={side === "left" ? "sp-l" : "sp-r"}>
      <div className={`sp-in ${fill === side ? "fill" : ""} ${dark === side ? "dark ok-on-dark" : ""}`}>
        {tone?.side === side && <Halftone corner={tone.corner} />}
        <div className="sp-body">{body}</div>
      </div>
    </div>
  );
  return (
    <div className={`sp ${className}`} style={style}>
      {sheet("left", left)}
      {sheet("right", right)}
    </div>
  );
}
