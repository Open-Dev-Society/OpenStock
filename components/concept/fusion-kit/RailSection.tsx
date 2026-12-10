import type { HTMLAttributes, ReactNode } from "react";
import DotStreams from "@/components/concept/fusion-kit/DotStreams";

/** The hairline across a section boundary, with a node on each rail. It takes no height. */
export function RailRow() {
  return (
    <div className="fx-rail-row" aria-hidden="true">
      <span className="fx-rail-line" />
      <span className="fx-rail-node" />
      <span className="fx-rail-node fx-rail-node-r" />
    </div>
  );
}

/**
 * One top-level block of a fusion page. It draws the rails' hairline along its top edge (line, default on) and, for
 * a hero, the diagonal dot streams in the margins outside the rails (streams). Use one per section, straight inside
 * FusionRoot, so the hairlines land on the boundaries.
 */
export default function RailSection({
  as: Tag = "section",
  line = true,
  streams = false,
  className = "",
  children,
  ...rest
}: HTMLAttributes<HTMLElement> & { as?: "section" | "div" | "header" | "footer"; line?: boolean; streams?: boolean; children: ReactNode }) {
  return (
    <>
      {line && <RailRow />}
      <Tag className={`${streams ? "relative" : ""} ${className}`.trim() || undefined} {...rest}>
        {streams && <DotStreams />}
        {children}
      </Tag>
    </>
  );
}
