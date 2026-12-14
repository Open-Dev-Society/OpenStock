import type { HTMLAttributes, ReactNode } from "react";
import DotStreams from "@/components/concept/fusion-kit/DotStreams";

/** A section boundary: a hairline across the content column with a short engraved band at its middle. No height of its own. */
export function RailRow() {
  return (
    <div className="ok-wrap h-0" aria-hidden="true">
      <div className="ok-rule -translate-y-1/2">
        <span className="ok-guilloche-band" />
      </div>
    </div>
  );
}

/**
 * One top-level block of a page. `line` (default on) draws the engraved boundary on its top edge; `streams` lays the
 * guilloche field behind a hero. The name is kept from the earlier rails so page code merges unchanged.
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
      <Tag className={`${streams ? "relative isolate" : ""} ${className}`.trim() || undefined} {...rest}>
        {streams && <DotStreams />}
        {children}
      </Tag>
    </>
  );
}
