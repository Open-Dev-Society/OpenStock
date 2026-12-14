import type { ReactNode } from "react";
import "@/components/site/site.css";

/**
 * The wrapper every public page sits in (the marketing layout puts it there): the kit's tokens and stylesheet apply
 * inside it and nowhere else. It draws the two full-height rails; RailSection draws each section boundary.
 */
export default function SiteRoot({ children }: { children: ReactNode }) {
  return (
    <div className="os-site min-h-dvh font-[family-name:var(--font-text)] antialiased">
      <div className="os-rails" aria-hidden="true" />
      {children}
    </div>
  );
}
