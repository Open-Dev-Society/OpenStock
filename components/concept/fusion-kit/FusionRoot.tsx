import type { ReactNode } from "react";
import { fontVariables } from "@/components/concept/fusion-kit/fonts";
import "@/components/concept/fusion-kit/fusion.css";

/**
 * The page wrapper every fusion page sits in: the kit's tokens, its four fonts and its stylesheet apply inside it.
 * It draws the two full-height rails (fusion.css .fx-rails); RailSection draws the hairline at each section boundary.
 */
export default function FusionRoot({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <main className={`fusion min-h-screen ${fontVariables} ${className}`}>
      <div className="fx-rails" aria-hidden="true" />
      {children}
    </main>
  );
}
