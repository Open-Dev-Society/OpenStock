import type { ReactNode } from "react";
import { fontVariables } from "@/components/concept/fusion-kit/fonts";
import "@/components/concept/fusion-kit/fusion.css";

/** The page wrapper every fusion page sits in: the kit's tokens, its four fonts and its stylesheet apply inside it. */
export default function FusionRoot({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <main className={`fusion min-h-screen ${fontVariables} ${className}`}>{children}</main>;
}
