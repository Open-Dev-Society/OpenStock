import type { HTMLAttributes, ReactNode } from "react";
import DotStreams from "@/components/site/DotStreams";

/** The hairline across a section boundary, with a node on each rail. It takes no height. */
export function RailRow() {
  return (
    <div className="os-rail-row" aria-hidden="true">
      <span className="os-rail-line" />
      <span className="os-rail-node" />
      <span className="os-rail-node os-rail-node-r" />
    </div>
  );
}

/**
 * One top-level block of a page: the rails' hairline along its top edge (`line`, default on) and, for a hero, the dot
 * streams in the margins outside the rails (`streams`). Use one per section, straight inside the page, so the
 * hairlines land on the boundaries.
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
      <Tag className={`relative ${className}`.trim()} {...rest}>
        {streams && <DotStreams />}
        {children}
      </Tag>
    </>
  );
}
