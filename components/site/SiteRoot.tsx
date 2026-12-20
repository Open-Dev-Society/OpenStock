import type { ReactNode } from "react";
import { siteFonts } from "./fonts";
import "./site.css";

/** The wrapper every public page sits in: the design's faces, tokens and stylesheet apply inside it, and the two rails. */
export default function SiteRoot({ children }: { children: ReactNode }) {
  return <div className={`os-site os-page ${siteFonts}`}>{children}</div>;
}
