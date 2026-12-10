import type { Metadata } from "next";
import Fusion from "@/components/concept/landing-fusion/Fusion";

// A design concept: not linked from the site and kept out of search
export const metadata: Metadata = {
  title: "OpenStock · Fusion landing concept",
  robots: { index: false, follow: false },
};

export default function FusionLandingConceptPage() {
  return <Fusion />;
}
